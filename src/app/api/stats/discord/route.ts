import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId")?.trim();

    const profile = await prisma.profile.findFirst().catch(() => null);
    const configuredUserId =
      (profile as { discordUserId?: string | null } | null)?.discordUserId?.trim() ||
      null;

    // Hanya izinkan override ?userId=... yang berbeda dari profil publik apabila pemanggil adalah ADMIN
    let userId = configuredUserId;
    if (requestedUserId && requestedUserId !== configuredUserId) {
      const adminSession = await getSession().catch(() => null);
      if (adminSession?.role === "ADMIN") {
        userId = requestedUserId;
      }
    } else if (requestedUserId) {
      userId = requestedUserId;
    }

    if (!userId) {
      return NextResponse.json({
        success: false,
        connected: false,
        message: "Discord User ID belum diatur di pengaturan admin.",
      });
    }

    // Validasi format Discord Snowflake ID untuk mencegah SSRF & query injection
    if (!/^\d{17,21}$/.test(userId)) {
      return NextResponse.json(
        {
          success: false,
          connected: false,
          message: "Format Discord User ID tidak valid (harus berupa 17-21 digit angka).",
        },
        { status: 400 }
      );
    }

    // Panggil Lanyard API
    const res = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(userId)}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(5000),
    }).catch(() => null);

    if (!res || !res.ok) {
      return NextResponse.json({
        success: false,
        connected: false,
        message:
          "Akun Discord belum terhubung ke Lanyard. Pastikan Anda sudah bergabung di Discord server: discord.gg/lanyard.",
      });
    }

    const json = await res.json();
    if (!json.success || !json.data) {
      return NextResponse.json({
        success: false,
        connected: false,
        message: "Data Discord tidak ditemukan di Lanyard.",
      });
    }

    const data = json.data;

    // Filter aktivitas ngoding (VS Code, Code, Antigravity, Cursor, Neovim)
    const codingActivity = data.activities?.find(
      (act: any) =>
        act.name?.toLowerCase().includes("code") ||
        act.name?.toLowerCase().includes("studio") ||
        act.name?.toLowerCase().includes("cursor") ||
        act.name?.toLowerCase().includes("neovim") ||
        act.name?.toLowerCase().includes("vim") ||
        act.name?.toLowerCase().includes("antigravity") ||
        act.name?.toLowerCase().includes("terminal")
    );

    return NextResponse.json({
      success: true,
      connected: true,
      user: {
        id: data.discord_user?.id,
        username: data.discord_user?.username,
        discriminator: data.discord_user?.discriminator,
        avatar: data.discord_user?.avatar
          ? `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.png`
          : null,
      },
      status: data.discord_status,
      activeOnDiscordWeb: data.active_on_discord_web,
      activeOnDiscordDesktop: data.active_on_discord_desktop,
      activeOnDiscordMobile: data.active_on_discord_mobile,
      isCoding: Boolean(codingActivity),
      codingActivity: codingActivity
        ? {
            name: codingActivity.name,
            details: codingActivity.details || null,
            state: codingActivity.state || null,
            startedAt: codingActivity.timestamps?.start || null,
          }
        : null,
      isListeningSpotify: data.listening_to_spotify,
      spotify: data.spotify
        ? {
            song: data.spotify.song,
            artist: data.spotify.artist,
            album: data.spotify.album,
            albumArtUrl: data.spotify.album_art_url,
          }
        : null,
    });
  } catch (error: any) {
    console.error("Discord stats API error:", error);
    return NextResponse.json(
      { success: false, connected: false, error: "Gagal mengambil data Discord." },
      { status: 500 }
    );
  }
}
