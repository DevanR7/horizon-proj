import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  parseUserAgent,
  parseReferrer,
  getCountryInfo,
  hashIp,
} from "@/lib/analytics";
import { consumeRateLimit, isDuplicatePayload, getClientIp } from "@/lib/rate-limit";

function safeDecodeCity(rawCity: string | null): string | null {
  if (!rawCity) return null;
  try {
    const decoded = decodeURIComponent(rawCity)
      .replace(/[\u0000-\u001f<>]/g, "")
      .trim()
      .slice(0, 100);
    return decoded || null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body.path === "string" ? body.path.trim() : "/";
    const cleanRawPath = rawPath.split(/[?#]/)[0].replace(/[\u0000-\u001f<>]/g, "");
    const path = cleanRawPath.startsWith("/")
      ? cleanRawPath.slice(0, 255)
      : `/${cleanRawPath.slice(0, 254)}`;
    const rawReferrer = typeof body.referrer === "string" ? body.referrer.slice(0, 512) : "";

    // Ignore admin paths or automated API calls from polluting public visitor stats
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // IP detection & HMAC hashing
    const rawIp = getClientIp(req.headers);
    const ipHash = hashIp(rawIp);

    // 1. Bot & Scraper Filter: Abaikan request dari scraper/script
    const uaString = req.headers.get("user-agent") || "";
    if (/bot|crawl|spider|slurp|curl|wget|python|headless|postman/i.test(uaString)) {
      return NextResponse.json({ ok: true, ignoredBot: true });
    }

    // 2. Rate Limiting: Maksimal 30 tracking hits per menit per IP
    const rateLimitKey = `analytics_${rawIp}`;
    const limit = consumeRateLimit(rateLimitKey, 30, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: true, rateLimited: true });
    }

    // 3. Deduplikasi Kunjungan: Abaikan jika pengunjung/IP yang sama merefresh path yang sama dalam 10 detik
    const dedupeKey = `view_${ipHash}_${path}`;
    if (isDuplicatePayload(dedupeKey, 10 * 1000)) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    // 4. Country & City detection hanya dari reverse proxy tepercaya (validasi ketat ISO 2 huruf)
    const isVercel = process.env.VERCEL === "1";
    const trustCloudflare = process.env.TRUST_CLOUDFLARE_HEADERS === "true";

    const candidateCountry = (
      (isVercel ? req.headers.get("x-vercel-ip-country") : null) ||
      (trustCloudflare ? req.headers.get("cf-ipcountry") : null) ||
      "ID"
    )
      .trim()
      .toUpperCase();

    const countryCode =
      /^[A-Z]{2}$/.test(candidateCountry) &&
      candidateCountry !== "XX" &&
      candidateCountry !== "T1"
        ? candidateCountry
        : "ID";

    const city = isVercel ? safeDecodeCity(req.headers.get("x-vercel-ip-city")) : null;
    const countryInfo = getCountryInfo(countryCode);

    // User-Agent detection
    const { browser, os, device } = parseUserAgent(uaString);
    const referrer = parseReferrer(rawReferrer);

    await prisma.pageView.create({
      data: {
        path,
        ipHash,
        country: countryCode,
        countryName: countryInfo.name,
        city,
        browser,
        os,
        device,
        referrer,
        userAgent: uaString.slice(0, 500),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Analytics Track Error]:", error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
