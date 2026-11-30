import crypto from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const VALID_UPLOAD_FOLDERS = [
  "avatars",
  "projects",
  "skills",
  "documents",
  "media",
  "certificates",
  "activities",
  "videos",
  "clients",
  "resumes",
] as const;

export type UploadFolder = (typeof VALID_UPLOAD_FOLDERS)[number];

export interface S3StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
}

export interface StoredFileResult {
  url: string;
  key: string;
  fileName: string;
  provider: "s3" | "local";
}

export function resolveSafeUploadFolder(
  folder: string | null | undefined,
  fallback: UploadFolder = "avatars"
): UploadFolder {
  const candidate = (folder || "").trim().toLowerCase();
  return (VALID_UPLOAD_FOLDERS as readonly string[]).includes(candidate)
    ? (candidate as UploadFolder)
    : fallback;
}

export function sanitizeStoredFileName(fileName: string): string {
  const base = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
  if (!base || base.startsWith(".")) {
    throw new Error("Nama berkas penyimpanan tidak valid.");
  }
  return base;
}

export function getS3StorageConfig(): S3StorageConfig | null {
  const bucket = process.env.S3_BUCKET?.trim();
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();

  if (!bucket || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const region = process.env.S3_REGION?.trim() || "auto";
  const customEndpoint = process.env.S3_ENDPOINT?.trim().replace(/\/+$/, "");
  const endpoint =
    customEndpoint || `https://s3.${region === "auto" ? "us-east-1" : region}.amazonaws.com`;
  const publicBaseUrl = (
    process.env.S3_PUBLIC_URL?.trim() || `${endpoint}/${bucket}`
  ).replace(/\/+$/, "");

  return {
    endpoint,
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
  };
}

export function getStorageStatus() {
  const s3 = getS3StorageConfig();
  return {
    provider: s3 ? ("s3" as const) : ("local" as const),
    configuredExternal: Boolean(s3),
    bucket: s3?.bucket || null,
    label: s3 ? `S3 / R2 Object Storage (${s3.bucket})` : "Local Disk (public/uploads)",
  };
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeS3UriPath(uriPath: string): string {
  return uriPath
    .split("/")
    .map((segment) =>
      encodeURIComponent(segment).replace(
        /[!'()*]/g,
        (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
      )
    )
    .join("/");
}

function buildSigV4Headers(params: {
  method: "PUT" | "DELETE";
  url: URL;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  payloadHash: string;
  contentType?: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);

  const canonicalUri = encodeS3UriPath(params.url.pathname);
  const headerEntries: Array<[string, string]> = [
    ["host", params.url.host],
    ["x-amz-content-sha256", params.payloadHash],
    ["x-amz-date", amzDate],
  ];

  if (params.contentType) {
    headerEntries.push(["content-type", params.contentType]);
  }

  headerEntries.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = headerEntries.map(([k, v]) => `${k}:${v.trim()}\n`).join("");
  const signedHeaders = headerEntries.map(([k]) => k).join(";");

  const canonicalRequest = [
    params.method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    params.payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${params.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const headers: Record<string, string> = {
    Authorization: `AWS4-HMAC-SHA256 Credential=${params.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    "x-amz-content-sha256": params.payloadHash,
    "x-amz-date": amzDate,
  };

  if (params.contentType) {
    headers["Content-Type"] = params.contentType;
  }

  return headers;
}

/**
 * Stores a validated file buffer into S3/R2 Object Storage when configured,
 * or falls back cleanly to local `public/uploads/<folder>/<fileName>`.
 */
export async function storeUploadedFile(options: {
  folder: string;
  fileName: string;
  buffer: Buffer;
  contentType: string;
}): Promise<StoredFileResult> {
  const safeFolder = resolveSafeUploadFolder(options.folder);
  const safeFileName = sanitizeStoredFileName(options.fileName);
  const objectKey = `uploads/${safeFolder}/${safeFileName}`;
  const s3 = getS3StorageConfig();

  if (s3) {
    const targetUrl = new URL(`${s3.endpoint}/${s3.bucket}/${objectKey}`);
    const payloadHash = sha256Hex(options.buffer);
    const sigHeaders = buildSigV4Headers({
      method: "PUT",
      url: targetUrl,
      region: s3.region,
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
      payloadHash,
      contentType: options.contentType,
    });

    const response = await fetch(targetUrl.toString(), {
      method: "PUT",
      headers: {
        ...sigHeaders,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
      body: new Uint8Array(options.buffer),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`Object storage upload failed (HTTP ${response.status}): ${errText.slice(0, 180)}`);
    }

    return {
      url: `${s3.publicBaseUrl}/${objectKey}`,
      key: objectKey,
      fileName: safeFileName,
      provider: "s3",
    };
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const targetDir = path.resolve(uploadsRoot, safeFolder);
  if (!targetDir.startsWith(uploadsRoot + path.sep)) {
    throw new Error("Folder penyimpanan lokal di luar batas yang diizinkan.");
  }

  await mkdir(targetDir, { recursive: true });
  const targetFilePath = path.resolve(targetDir, safeFileName);
  if (!targetFilePath.startsWith(targetDir + path.sep)) {
    throw new Error("Path berkas lokal tidak valid.");
  }

  await writeFile(targetFilePath, options.buffer);

  return {
    url: `/${objectKey}`,
    key: objectKey,
    fileName: safeFileName,
    provider: "local",
  };
}

/**
 * Deletes a previously stored file from either local `public/uploads/` or S3/R2 Object Storage.
 */
export async function deleteStoredFile(fileUrl: string | null | undefined): Promise<void> {
  if (!fileUrl) return;
  const trimmed = fileUrl.trim();

  if (trimmed.startsWith("/uploads/")) {
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads") + path.sep;
    const resolvedPath = path.resolve(process.cwd(), "public", trimmed.replace(/^\/+/, ""));
    if (resolvedPath.startsWith(uploadsRoot)) {
      await unlink(resolvedPath).catch(() => null);
    }
    return;
  }

  const s3 = getS3StorageConfig();
  if (!s3 || !trimmed.startsWith(`${s3.publicBaseUrl}/uploads/`)) {
    return;
  }

  const objectKey = trimmed.slice(s3.publicBaseUrl.length + 1);
  if (!objectKey.startsWith("uploads/") || objectKey.includes("..")) {
    return;
  }

  const targetUrl = new URL(`${s3.endpoint}/${s3.bucket}/${objectKey}`);
  const emptyHash = sha256Hex("");
  const sigHeaders = buildSigV4Headers({
    method: "DELETE",
    url: targetUrl,
    region: s3.region,
    accessKeyId: s3.accessKeyId,
    secretAccessKey: s3.secretAccessKey,
    payloadHash: emptyHash,
  });

  await fetch(targetUrl.toString(), {
    method: "DELETE",
    headers: sigHeaders,
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
}
