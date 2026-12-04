import assert from "node:assert/strict";
import test from "node:test";
import { SignJWT } from "jose";
import {
  sanitizeHtml,
  sanitizeUrl,
  serializeSafeJsonLd,
  validateAndSanitizeSvg,
  verifyUploadedFileMagicBytes,
} from "@/lib/sanitize";
import {
  consumeRateLimit,
  getClientIp,
  isDuplicatePayload,
  resetRateLimit,
} from "@/lib/rate-limit";
import { getSecretKey, verifySessionToken } from "@/lib/session-token";
import {
  getStorageStatus,
  resolveSafeUploadFolder,
  sanitizeStoredFileName,
} from "@/lib/storage";
import {
  getNotificationChannelsStatus,
  notifyNewContactMessage,
} from "@/lib/notifications";
import { getSafeRedirectUrl, getSiteHostname, stripHtml } from "@/lib/utils";
import { isStaleResumeSchemaError } from "@/lib/resumes-db";

test("sanitizeUrl blocks dangerous schemes and protocol-relative bypasses", () => {
  assert.equal(sanitizeUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeUrl("&#106;avascript:alert(1)"), null);
  assert.equal(sanitizeUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeUrl("//evil.example.com/phish"), null);
  assert.equal(sanitizeUrl("/\\evil.example.com"), null);
  assert.equal(sanitizeUrl("/projects/horizon-erp"), "/projects/horizon-erp");
  assert.equal(sanitizeUrl("https://github.com/DevanR7"), "https://github.com/DevanR7");
  assert.equal(
    sanitizeUrl("mailto:devan@example.com", { allowMailto: true }),
    "mailto:devan@example.com"
  );
});

test("sanitizeHtml strips executable tags and event handlers while preserving safe formatting", () => {
  const dirty =
    '<p onclick="alert(1)">Hello <strong>World</strong><script>evil()</script><a href="javascript:xss()">Bad</a><a href="https://horizon.dev">Good</a></p>';
  const cleaned = sanitizeHtml(dirty);

  assert.equal(cleaned.includes("<script"), false);
  assert.equal(cleaned.includes("onclick"), false);
  assert.equal(cleaned.includes("javascript:"), false);
  assert.equal(cleaned.includes("<strong>World</strong>"), true);
  assert.equal(cleaned.includes('href="https://horizon.dev"'), true);
  assert.equal(cleaned.includes('rel="noopener noreferrer"'), true);
});

test("validateAndSanitizeSvg blocks XXE and inline scripts while allowing clean vector graphics", () => {
  const xxeSvg = `<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><svg><text>&xxe;</text></svg>`;
  assert.equal(validateAndSanitizeSvg(xxeSvg).isValid, false);

  const xssSvg = `<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" onload="alert(1)"/></svg>`;
  assert.equal(validateAndSanitizeSvg(xssSvg).isValid, false);

  const cleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#38bdf8"/></linearGradient></defs><path d="M0 0h24v24H0z" fill="url(#g)"/></svg>`;
  const res = validateAndSanitizeSvg(cleanSvg);
  assert.equal(res.isValid, true);
  assert.equal(res.sanitized.includes("<path"), true);
  assert.equal(res.sanitized.includes('viewBox="0 0 32 32"'), true);
  assert.equal(res.sanitized.includes('preserveAspectRatio="xMidYMid meet"'), true);
  assert.equal(res.sanitized.includes('gradientUnits="userSpaceOnUse"'), true);

  const lowerViewBoxSvg = `<svg viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M0 0h24v24H0z"/></svg>`;
  const repairedRes = validateAndSanitizeSvg(lowerViewBoxSvg);
  assert.equal(repairedRes.isValid, true);
  assert.equal(repairedRes.sanitized.includes('viewBox="0 0 24 24"'), true);
});

test("verifyUploadedFileMagicBytes checks real binary headers", () => {
  const pdfBuf = Buffer.from("%PDF-1.7 sample content", "utf8");
  assert.equal(verifyUploadedFileMagicBytes(pdfBuf, "application/pdf"), true);
  assert.equal(verifyUploadedFileMagicBytes(pdfBuf, "image/png"), false);

  const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.equal(verifyUploadedFileMagicBytes(pngBuf, "image/png"), true);
});

test("serializeSafeJsonLd escapes script-breakout characters", () => {
  const raw = { title: "</script><script>alert(1)</script>" };
  const serialized = serializeSafeJsonLd(raw);
  assert.equal(serialized.includes("</script>"), false);
  assert.equal(serialized.includes("\\u003c/script\\u003e"), true);
});

test("rate-limit enforces atomic quota, deduplication, and proxy IP trust flags", () => {
  const key = "unit_test_quota_key";
  resetRateLimit(key);

  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  const blocked = consumeRateLimit(key, 2, 60_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remainingAttempts, 0);
  resetRateLimit(key);

  const fp = `dedupe_${Date.now()}`;
  assert.equal(isDuplicatePayload(fp, 10_000), false);
  assert.equal(isDuplicatePayload(fp, 10_000), true);

  const spoofedHeaders = new Headers({ "x-forwarded-for": "203.0.113.42" });
  const prevTrust = process.env.TRUST_PROXY_HEADERS;
  process.env.TRUST_PROXY_HEADERS = "false";
  assert.equal(getClientIp(spoofedHeaders), "127.0.0.1");

  process.env.TRUST_PROXY_HEADERS = "true";
  assert.equal(getClientIp(spoofedHeaders), "203.0.113.42");
  process.env.TRUST_PROXY_HEADERS = prevTrust;
});

test("session-token signs and verifies admin JWT payloads and rejects tampered tokens", async () => {
  process.env.SESSION_SECRET = "unit-test-session-secret-minimum-32-characters-long!";
  const token = await new SignJWT({
    userId: 1,
    email: "admin@horizon.dev",
    role: "ADMIN",
    tokenVersion: 3,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(getSecretKey());

  const verified = await verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.email, "admin@horizon.dev");
  assert.equal(verified.role, "ADMIN");
  assert.equal(await verifySessionToken(`${token}tampered`), null);
});

test("storage and notification helpers enforce safe defaults without external credentials", async () => {
  assert.equal(resolveSafeUploadFolder("projects"), "projects");
  assert.equal(resolveSafeUploadFolder("resumes"), "resumes");
  assert.equal(resolveSafeUploadFolder("../../etc"), "avatars");
  assert.equal(sanitizeStoredFileName("../resume final.pdf"), "resume_final.pdf");

  const storageStatus = getStorageStatus();
  assert.ok(storageStatus.provider === "local" || storageStatus.provider === "s3");

  const prevResend = process.env.RESEND_API_KEY;
  const prevDiscord = process.env.DISCORD_WEBHOOK_URL;
  const prevTelegram = process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.RESEND_API_KEY;
  delete process.env.DISCORD_WEBHOOK_URL;
  delete process.env.TELEGRAM_BOT_TOKEN;

  assert.equal(getNotificationChannelsStatus().configured, false);
  const dispatchRes = await notifyNewContactMessage({
    name: "Test Recruiter",
    email: "recruiter@example.com",
    subject: "Engineering Role",
    message: "Hello, we would love to discuss an engineering opportunity.",
  });
  assert.deepEqual(dispatchRes, { dispatched: [], failed: [] });

  process.env.RESEND_API_KEY = prevResend;
  process.env.DISCORD_WEBHOOK_URL = prevDiscord;
  process.env.TELEGRAM_BOT_TOKEN = prevTelegram;
});

test("utils helpers strip HTML and guard open redirects", () => {
  assert.equal(stripHtml("<p>Hello <b>Horizon</b>&nbsp;Arc</p>"), "Hello Horizon Arc");
  assert.equal(getSafeRedirectUrl("/admin/projects"), "/admin/projects");
  assert.equal(getSafeRedirectUrl("//evil.com"), "/admin");
  assert.equal(getSafeRedirectUrl("https://evil.com"), "/admin");
  assert.ok(getSiteHostname("horizon.dev").length > 0);
});

test("isStaleResumeSchemaError detects cached PrismaClient validation errors for isActive", () => {
  const staleErr = new Error(
    'Invalid `prisma.resume.findMany()` invocation: { orderBy: [ { isActive: "desc" }, { isPrimary: "desc" }, { createdAt: "desc" } ] } Unknown argument `isActive`. Available options are marked with ?.'
  );
  assert.equal(isStaleResumeSchemaError(staleErr), true);
  assert.equal(isStaleResumeSchemaError(new Error("Connection refused")), false);
});
