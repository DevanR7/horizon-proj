import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { translateText, batchTranslate, TranslateOptions } from "@/lib/translation/engine";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate admin session
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Akses ditolak: Hanya admin yang diizinkan." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const clientApiKey = req.headers.get("x-gemini-api-key") || body.apiKey || "";

    const {
      mode, // "single" | "batch"
      text,
      items,
      sourceLang = "en",
      targetLang = "id",
      fieldType = "general",
    } = body;

    if (mode === "batch" && Array.isArray(items)) {
      const result = await batchTranslate({
        items,
        sourceLang,
        targetLang,
        apiKey: clientApiKey,
      });

      return NextResponse.json({
        success: true,
        translations: result.translations,
        sourceEngine: result.sourceEngine,
      });
    }

    // Default to single text translation
    if (!text && text !== "") {
      return NextResponse.json(
        { success: false, error: "Parameter 'text' atau 'items' wajib disertakan." },
        { status: 400 }
      );
    }

    const result = await translateText({
      text: text || "",
      sourceLang,
      targetLang,
      fieldType,
      apiKey: clientApiKey,
    });

    return NextResponse.json({
      success: true,
      translatedText: result.translatedText,
      sourceEngine: result.sourceEngine,
    });
  } catch (error: any) {
    console.error("Translation API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses terjemahan." },
      { status: 500 }
    );
  }
}
