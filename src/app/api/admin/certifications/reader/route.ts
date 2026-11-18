import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { ExtractedCertificateData } from "@/lib/certificate-reader/types";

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

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const clientApiKey = (formData.get("apiKey") as string) || "";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Berkas tidak ditemukan." },
        { status: 400 }
      );
    }

    // Check for Gemini API key
    const apiKey =
      clientApiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      // Signal to client to run local OCR engine
      return NextResponse.json({
        success: false,
        fallbackToLocal: true,
        message: "Gemini API Key tidak terkonfigurasi. Menggunakan OCR lokal.",
      });
    }

    // 2. Prepare base64 buffer for Gemini Vision
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = buffer.toString("base64");
    const mimeType = file.type || "application/pdf";

    // 3. System prompt for certificate extraction
    const prompt = `You are an expert Document AI assistant specialized in analyzing professional credentials, certifications, diplomas, and licenses (supporting Indonesian and English).
Analyze this certificate document (image or PDF scan) with extreme precision and extract the following structured JSON:
{
  "type": "One of: 'CERTIFICATION' (official industry/vendor certification/exam e.g. AWS, Cisco, BNSP), 'COURSE' (online course e.g. Coursera, Udemy, Dicoding completion), 'BOOTCAMP' (intensive bootcamp program), 'WORKSHOP' (hands-on seminar/workshop)",
  "name": "Full title/course name/competency certified (exclude student/person name)",
  "issuer": "Official issuing organization/company/institution (e.g. AWS, Dicoding Indonesia, Google Cloud, Microsoft, Coursera, BNSP, etc.)",
  "category": "One of: 'Web Development', 'Cloud & DevOps', 'Software Architecture', 'Cybersecurity', 'Data Science & AI', 'Mobile Development', 'Database Engineering', 'Professional Accreditation', 'Language Proficiency', 'Academic & Honors', 'UI/UX Design'",
  "issueDate": "Date issued in ISO YYYY-MM-DD (e.g. 2024-05-12)",
  "expiryDate": "Expiry date in ISO YYYY-MM-DD. For language tests like TOEFL/IELTS, calculate exactly 2 years after issueDate if not explicitly printed.",
  "doesNotExpire": "false for TOEFL/IELTS/timed credentials, true if lifetime validity or course",
  "credentialId": "Credential ID, registration number, appointment number, or verification code if present, or null",
  "credentialUrl": "Verification link, credential URL, or QR destination link if present, or null",
  "skills": "Comma-separated list of relevant technologies, skills, and tools covered (e.g. 'English Proficiency, Listening Comprehension, Structure & Written Expression, Reading Comprehension')",
  "description": "Professional 1-3 sentence summary. For TOEFL/IELTS, include the total score and section breakdown (e.g. Total Score: 580, Listening: 58, Structure: 56, Reading: 60)."
}
Return ONLY valid JSON matching this schema.`;

    const requestBody = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    };

    // Try Gemini 2.5 Flash, fallback to Gemini 1.5 Flash
    let geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    let geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    if (!geminiRes.ok) {
      // Fallback model
      geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      geminiRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.warn("Gemini Vision API error, falling back to local OCR:", errText);
      return NextResponse.json({
        success: false,
        fallbackToLocal: true,
        message: "Gemini API error, beralih ke OCR lokal.",
      });
    }

    const geminiData = await geminiRes.json();
    const candidateText =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!candidateText) {
      return NextResponse.json({
        success: false,
        fallbackToLocal: true,
        message: "Respons AI kosong, beralih ke OCR lokal.",
      });
    }

    // Clean JSON markdown blocks if any
    const cleanJson = candidateText
      .replace(/^```json\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsedAi = JSON.parse(cleanJson);

    const detectedFields: string[] = [];
    if (parsedAi.name) detectedFields.push("name");
    if (parsedAi.issuer) detectedFields.push("issuer");
    if (parsedAi.category) detectedFields.push("category");
    if (parsedAi.issueDate) detectedFields.push("issueDate");
    if (parsedAi.expiryDate) detectedFields.push("expiryDate");
    if (parsedAi.credentialId) detectedFields.push("credentialId");
    if (parsedAi.credentialUrl) detectedFields.push("credentialUrl");
    if (parsedAi.skills) detectedFields.push("skills");
    if (parsedAi.description) detectedFields.push("description");

    const result: ExtractedCertificateData = {
      name: parsedAi.name || "Sertifikat Kompetensi",
      issuer: parsedAi.issuer || "Institusi / Lembaga Penerbit",
      category: parsedAi.category || "Web Development",
      issueDate: parsedAi.issueDate || new Date().toISOString().split("T")[0],
      expiryDate: parsedAi.expiryDate || null,
      doesNotExpire: parsedAi.doesNotExpire ?? (parsedAi.expiryDate ? false : true),
      credentialId: parsedAi.credentialId || null,
      credentialUrl: parsedAi.credentialUrl || null,
      skills: parsedAi.skills || "",
      description: parsedAi.description || "",
      confidence: 96,
      sourceEngine: "gemini",
      detectedFields,
    };

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Certificate Reader API error:", error);
    return NextResponse.json({
      success: false,
      fallbackToLocal: true,
      message: error?.message || "Terjadi kesalahan pada Reader AI.",
    });
  }
}
