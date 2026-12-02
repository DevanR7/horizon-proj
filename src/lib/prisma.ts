import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import dotenv from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";

const PRISMA_SCHEMA_SIGNATURE = "resume-isActive-v1";

const MAX_CONCURRENT_DB_OPERATIONS = 4;
const retryGuardStorage = new AsyncLocalStorage<boolean>();

let activeOperations = 0;
const waitQueue: Array<() => void> = [];

/**
 * Mengecek apakah proses saat ini sedang berada pada fase kompilasi statis `next build`.
 */
export function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * Menormalkan URL koneksi PostgreSQL agar endpoint PgBouncer (seperti pooled.db.prisma.io)
 * selalu mengaktifkan `pgbouncer=true` serta batas koneksi dan timeout yang aman.
 */
export function normalizeDatabaseUrl(rawUrl?: string): string | undefined {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const isPooledHost =
      host.includes("pooled.") ||
      host.includes("pooler.") ||
      host.includes("pgbouncer") ||
      parsed.port === "6543";

    if (isPooledHost && !parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.set("pgbouncer", "true");
    }

    if (!parsed.searchParams.has("connection_limit")) {
      parsed.searchParams.set("connection_limit", "10");
    }

    if (!parsed.searchParams.has("connect_timeout")) {
      parsed.searchParams.set("connect_timeout", "10");
    }

    const currentPoolTimeout = Number(parsed.searchParams.get("pool_timeout") || "0");
    if (!parsed.searchParams.has("pool_timeout") || (Number.isFinite(currentPoolTimeout) && currentPoolTimeout < 30)) {
      parsed.searchParams.set("pool_timeout", "30");
    }

    return parsed.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Membatasi jumlah operasi query paralel dalam satu proses Node.js agar lonjakan
 * `Promise.all` saat refresh tidak membuat antrean koneksi PgBouncer kehabisan slot.
 */
export async function runWithDbConcurrency<T>(
  operation: () => Promise<T>
): Promise<T> {
  if (activeOperations >= MAX_CONCURRENT_DB_OPERATIONS) {
    await new Promise<void>((resolve) => {
      waitQueue.push(resolve);
    });
  }

  activeOperations += 1;
  try {
    return await operation();
  } finally {
    activeOperations -= 1;
    const next = waitQueue.shift();
    if (next) next();
  }
}

/**
 * Memeriksa apakah error berasal dari gangguan jaringan transien, penutupan soket idle,
 * atau benturan prepared statement PgBouncer.
 */
export function isTransientPrismaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    code?: string;
    message?: string;
    meta?: { code?: string; message?: string };
  };
  const code = (err.code || err.meta?.code || "").toUpperCase();
  const msg = `${err.message || ""} ${err.meta?.message || ""}`.toLowerCase();

  return (
    code === "P1001" || // Can't reach database server
    code === "P1002" || // Database server reached but timed out
    code === "P1008" || // Operations timed out
    code === "P1011" || // Error opening a TLS connection
    code === "P1017" || // Server closed the connection
    code === "P2024" || // Timed out fetching a new connection from the connection pool
    code === "42P05" || // PgBouncer prepared statement already exists
    code === "26000" || // PgBouncer prepared statement does not exist
    code === "57P01" || // Terminating connection due to administrator command
    code === "57P02" || // Crash shutdown
    code === "57P03" || // Cannot connect now
    code === "53300" || // Too many connections
    code === "08000" || // Connection exception
    code === "08001" || // SQL client unable to establish SQL connection
    code === "08003" || // Connection does not exist
    code === "08006" || // Connection failure
    msg.includes("connection pool") ||
    msg.includes("pool timeout") ||
    msg.includes("timed out fetching a new connection") ||
    msg.includes("can't reach database server") ||
    msg.includes("server has closed the connection") ||
    msg.includes("closed the connection") ||
    msg.includes("connection closed") ||
    msg.includes("connection terminated") ||
    msg.includes("prepared statement") ||
    msg.includes("econnreset") ||
    msg.includes("connectionreset") ||
    msg.includes("econnrefused") ||
    msg.includes("epipe") ||
    msg.includes("socket hang up") ||
    msg.includes("forcibly closed by the remote host") ||
    msg.includes("etimedout") ||
    msg.includes("client was closed")
  );
}

async function executeRetryLoop<T>(
  operation: () => Promise<T>,
  retries: number,
  delayMs: number
): Promise<T> {
  try {
    return await operation();
  } catch (error: unknown) {
    const err = error as { code?: string };
    const effectiveRetries =
      err?.code === "P2024" ? Math.min(retries, 1) : retries;

    if (effectiveRetries > 0 && isTransientPrismaError(error)) {
      console.warn(
        `[PrismaRetry] Gangguan koneksi DB transien (${err?.code || "network"}). Mencoba ulang dalam ${delayMs}ms... (${effectiveRetries} sisa percobaan)`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return executeRetryLoop(operation, effectiveRetries - 1, Math.round(delayMs * 1.5));
    }
    throw error;
  }
}

/**
 * Menjalankan operasi Prisma dengan exponential backoff untuk koneksi transien.
 * Dilengkapi guard AsyncLocalStorage agar pemanggilan bersarang tidak menggandakan retry (maksimal 3 percobaan, bukan 9).
 */
export async function withPrismaRetry<T>(
  operation: () => Promise<T>,
  retries = 2,
  delayMs = 350
): Promise<T> {
  if (retryGuardStorage.getStore()) {
    return operation();
  }

  return retryGuardStorage.run(true, () =>
    executeRetryLoop(operation, retries, delayMs)
  );
}

function hasCurrentResumeFields(prismaNamespace: unknown): boolean {
  if (!prismaNamespace || typeof prismaNamespace !== "object") return false;
  const scalarEnum = (
    prismaNamespace as { ResumeScalarFieldEnum?: Record<string, string> }
  ).ResumeScalarFieldEnum;
  return Boolean(scalarEnum && "isActive" in scalarEnum);
}

function resolvePrismaClientClass(): typeof PrismaClient {
  if (hasCurrentResumeFields(Prisma) || process.env.NODE_ENV === "production") {
    return PrismaClient;
  }

  try {
    const req = createRequire(path.join(process.cwd(), "package.json"));
    const cache = req.cache;
    if (cache) {
      for (const key of Object.keys(cache)) {
        if (
          !key.endsWith(".node") &&
          !key.includes("runtime") &&
          (key.includes(".prisma") ||
            key.includes("@prisma/client") ||
            key.includes("@prisma\\client"))
        ) {
          delete cache[key];
        }
      }
    }

    const freshPkg = req("@prisma/client") as {
      PrismaClient?: typeof PrismaClient;
    };
    if (freshPkg?.PrismaClient) {
      return freshPkg.PrismaClient;
    }
  } catch (error) {
    console.warn("[Prisma] Gagal memuat ulang modul @prisma/client saat dev:", error);
  }

  return PrismaClient;
}

function readLatestEnvDatabaseUrl(): string | undefined {
  if (
    typeof window !== "undefined" ||
    process.env.NODE_ENV === "production" ||
    isBuildPhase()
  ) {
    return process.env.DATABASE_URL?.trim() || undefined;
  }

  const cwd = process.cwd();
  const candidates = [".env", ".env.local"];
  let latestMtimeMs = 0;

  for (const filename of candidates) {
    const filePath = path.join(cwd, filename);
    try {
      if (fs.existsSync(filePath)) {
        const mtimeMs = fs.statSync(filePath).mtimeMs;
        if (mtimeMs > latestMtimeMs) {
          latestMtimeMs = mtimeMs;
        }
      }
    } catch {
      // Ignore unreadable env file metadata
    }
  }

  const currentEnvUrl = process.env.DATABASE_URL?.trim();
  const shouldReloadFromDisk =
    !currentEnvUrl ||
    (latestMtimeMs > 0 && latestMtimeMs !== globalForPrisma.prismaEnvMtimeMs);

  if (shouldReloadFromDisk && latestMtimeMs > 0) {
    let parsedUrl: string | undefined;
    for (const filename of candidates) {
      const filePath = path.join(cwd, filename);
      try {
        if (fs.existsSync(filePath)) {
          const parsed = dotenv.parse(fs.readFileSync(filePath, "utf8"));
          const val = parsed.DATABASE_URL?.trim();
          if (val) {
            parsedUrl = val;
          }
        }
      } catch {
        // Ignore parse failures while user is mid-edit on .env
      }
    }

    globalForPrisma.prismaEnvMtimeMs = latestMtimeMs;
    if (parsedUrl) {
      process.env.DATABASE_URL = parsedUrl;
      return parsedUrl;
    }
  }

  return currentEnvUrl || undefined;
}

function buildExtendedClient(rawDatabaseUrl?: string) {
  const datasourceUrl = normalizeDatabaseUrl(rawDatabaseUrl);
  const ClientClass = resolvePrismaClientClass();

  const baseClient = new ClientClass({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  const extended = baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          return withPrismaRetry(() =>
            runWithDbConcurrency(() => query(args))
          );
        },
      },
    },
  });

  return { baseClient, extended };
}

type ExtendedPrismaClient = ReturnType<typeof buildExtendedClient>["extended"];

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined;
  prismaBase: PrismaClient | undefined;
  prismaSchemaSignature: string | undefined;
  prismaDatabaseUrl: string | undefined;
  prismaEnvMtimeMs: number | undefined;
};

function getActivePrismaClient(): ExtendedPrismaClient {
  if (typeof window !== "undefined") {
    return new Proxy({} as PrismaClient, {
      get() {
        throw new Error(
          "PrismaClient cannot be executed in the browser environment. Move database operations to Server Components, Route Handlers, or Server Actions."
        );
      },
    }) as unknown as ExtendedPrismaClient;
  }

  const resolvedUrl = normalizeDatabaseUrl(readLatestEnvDatabaseUrl());
  const needsRebuild =
    !globalForPrisma.prisma ||
    globalForPrisma.prismaSchemaSignature !== PRISMA_SCHEMA_SIGNATURE ||
    globalForPrisma.prismaDatabaseUrl !== resolvedUrl;

  if (needsRebuild) {
    if (globalForPrisma.prismaBase) {
      globalForPrisma.prismaBase.$disconnect().catch(() => {});
    }
    const { baseClient, extended } = buildExtendedClient(resolvedUrl);
    globalForPrisma.prisma = extended;
    globalForPrisma.prismaBase = baseClient;
    globalForPrisma.prismaSchemaSignature = PRISMA_SCHEMA_SIGNATURE;
    globalForPrisma.prismaDatabaseUrl = resolvedUrl;
  }

  return globalForPrisma.prisma!;
}

export const prisma: ExtendedPrismaClient = new Proxy({} as ExtendedPrismaClient, {
  get(_target, prop) {
    const client = getActivePrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export default prisma;
