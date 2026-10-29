import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  parseUserAgent,
  parseReferrer,
  getCountryInfo,
  hashIp,
} from "@/lib/analytics";
import { consumeRateLimit, isDuplicatePayload, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body.path === "string" ? body.path.trim() : "/";
    const path = rawPath.startsWith("/") ? rawPath.slice(0, 255) : `/${rawPath.slice(0, 254)}`;
    const rawReferrer = typeof body.referrer === "string" ? body.referrer : "";

    // Ignore admin paths or automated bot crawls from polluting public visitor stats
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // IP detection & hashing (prioritizing trusted proxy headers like cf-connecting-ip)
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

    // Country detection
    const countryCode = (
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry") ||
      req.headers.get("x-country-code") ||
      "ID"
    ).toUpperCase();
    const city = req.headers.get("x-vercel-ip-city") || null;
    const countryInfo = getCountryInfo(countryCode);

    // User-Agent detection
    const { browser, os, device } = parseUserAgent(uaString);
    const referrer = parseReferrer(rawReferrer);

    // Store in Prisma database
    await prisma.pageView.create({
      data: {
        path,
        ipHash,
        country: countryCode,
        countryName: countryInfo.name,
        city: city ? decodeURIComponent(city).slice(0, 100) : null,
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
    // Always return 200 so visitor's client browser is never affected; omit raw error string to prevent info leak
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
