import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  parseUserAgent,
  parseReferrer,
  getCountryInfo,
  hashIp,
} from "@/lib/analytics";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const path = typeof body.path === "string" ? body.path : "/";
    const rawReferrer = typeof body.referrer === "string" ? body.referrer : "";

    // Ignore admin paths or automated bot crawls from polluting public visitor stats
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // IP detection & hashing
    const forwarded = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const rawIp = forwarded ? forwarded.split(",")[0].trim() : realIp || "127.0.0.1";
    const ipHash = hashIp(rawIp);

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
    const uaString = req.headers.get("user-agent") || "";
    const { browser, os, device } = parseUserAgent(uaString);
    const referrer = parseReferrer(rawReferrer);

    // Store in Prisma database
    await prisma.pageView.create({
      data: {
        path: path.slice(0, 255),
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
    // Always return 200 so visitor's client browser is never affected
    return NextResponse.json({ ok: false, error: String(error) }, { status: 200 });
  }
}
