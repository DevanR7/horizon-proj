import { ExtractedCertificateData } from "./types";

const KNOWN_ISSUERS: { pattern: RegExp; name: string; category?: string }[] = [
  { pattern: /amazon\s+web\s+services|aws/i, name: "Amazon Web Services (AWS)", category: "Cloud & DevOps" },
  { pattern: /google\s+cloud|gcp/i, name: "Google Cloud Platform (GCP)", category: "Cloud & DevOps" },
  { pattern: /google\s+career|grow\s+with\s+google/i, name: "Google", category: "Web Development" },
  { pattern: /microsoft\s+azure|azure/i, name: "Microsoft Azure", category: "Cloud & DevOps" },
  { pattern: /microsoft/i, name: "Microsoft", category: "Software Architecture" },
  { pattern: /dicoding/i, name: "Dicoding Indonesia", category: "Web Development" },
  { pattern: /badan\s+nasional\s+sertifikasi\s+profesi|bnsp|lsp\s+/i, name: "Badan Nasional Sertifikasi Profesi (BNSP)", category: "Professional Accreditation" },
  { pattern: /coursera/i, name: "Coursera", category: "Web Development" },
  { pattern: /udemy/i, name: "Udemy", category: "Web Development" },
  { pattern: /freecodecamp/i, name: "freeCodeCamp", category: "Web Development" },
  { pattern: /linux\s+foundation/i, name: "Linux Foundation", category: "Cloud & DevOps" },
  { pattern: /oracle/i, name: "Oracle Corporation", category: "Database Engineering" },
  { pattern: /cisco/i, name: "Cisco Networking Academy", category: "Cybersecurity" },
  { pattern: /alibaba\s+cloud/i, name: "Alibaba Cloud", category: "Cloud & DevOps" },
  { pattern: /hackerrank/i, name: "HackerRank", category: "Software Architecture" },
  { pattern: /educational\s+testing\s+service|ets\b|toefl/i, name: "Educational Testing Service (ETS)", category: "Language Proficiency" },
  { pattern: /british\s+council|idp\s+ielts|cambridge\s+assessment|ielts/i, name: "British Council / IDP / Cambridge", category: "Language Proficiency" },
  { pattern: /duolingo\s+english|duolingo/i, name: "Duolingo English Test", category: "Language Proficiency" },
  { pattern: /(?:upt|balai|pusat|lembaga)\s+bahasa|lia\b|ef\s+english/i, name: "Lembaga Bahasa / Institusi Bahasa", category: "Language Proficiency" },
  { pattern: /universitas|institut\s+teknologi|politeknik/i, name: "Universitas / Institusi Pendidikan", category: "Academic & Honors" },
];

const MONTH_MAP: Record<string, string> = {
  januari: "01", jan: "01", january: "01",
  februari: "02", feb: "02", february: "02",
  maret: "03", mar: "03", march: "03",
  april: "04", apr: "04",
  mei: "05", may: "05",
  juni: "06", jun: "06", june: "06",
  juli: "07", jul: "07", july: "07",
  agustus: "08", ags: "08", agu: "08", august: "08", aug: "08",
  september: "09", sep: "09", sept: "09",
  oktober: "10", okt: "10", october: "10", oct: "10",
  november: "11", nov: "11",
  desember: "12", des: "12", december: "12", dec: "12",
};

const COMMON_SKILLS = [
  "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express.js",
  "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot",
  "Kotlin", "Android", "Swift", "iOS", "Flutter", "Dart",
  "PHP", "Laravel", "Go", "Golang", "Rust", "C++", "C#", ".NET",
  "HTML5", "CSS3", "TailwindCSS", "Bootstrap", "Vue.js", "Angular",
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Prisma",
  "Docker", "Kubernetes", "Linux", "Git", "GitHub", "CI/CD",
  "AWS", "GCP", "Azure", "Cloud Computing", "DevOps", "Microservices",
  "Cybersecurity", "Network Security", "Ethical Hacking", "Cryptography",
  "Machine Learning", "Deep Learning", "Artificial Intelligence", "Data Science",
  "Natural Language Processing", "Computer Vision", "TensorFlow", "PyTorch",
  "REST API", "GraphQL", "System Design", "UI/UX Design", "Figma",
  "Agile", "Scrum", "Testing", "Jest", "Quality Assurance",
  "English Proficiency", "Listening Comprehension", "Structure & Written Expression",
  "Reading Comprehension", "Speaking", "Writing", "Academic English", "Business English", "TOEFL", "IELTS", "TOEIC"
];

function parseDateString(dateStr: string): string | null {
  if (!dateStr) return null;
  const clean = dateStr.trim().toLowerCase().replace(/,/g, " ");

  // 1. Matches DD Month YYYY or Month DD YYYY
  const wordMonthRegex = /(\d{1,2})\s+([a-z]+)\s+(\d{4})/i;
  const match1 = clean.match(wordMonthRegex);
  if (match1) {
    const day = match1[1].padStart(2, "0");
    const monthWord = match1[2].toLowerCase();
    const year = match1[3];
    const month = MONTH_MAP[monthWord];
    if (month && parseInt(day, 10) <= 31) {
      return `${year}-${month}-${day}`;
    }
  }

  // 2. Matches Month DD YYYY (e.g. May 15 2024 or May 15th 2024)
  const monthFirstRegex = /([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s+(\d{4})/i;
  const match2 = clean.match(monthFirstRegex);
  if (match2) {
    const monthWord = match2[1].toLowerCase();
    const day = match2[2].padStart(2, "0");
    const year = match2[3];
    const month = MONTH_MAP[monthWord];
    if (month && parseInt(day, 10) <= 31) {
      return `${year}-${month}-${day}`;
    }
  }

  // 3. Matches YYYY-MM-DD
  const isoMatch = clean.match(/\b(20\d{2})[-/](0[1-9]|1[0-2])[-/](0[1-9]|[12]\d|3[01])\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // 4. Matches DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = clean.match(/\b(0[1-9]|[12]\d|3[01])[-/](0[1-9]|1[0-2])[-/](20\d{2})\b/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }

  return null;
}

export function parseCertificateText(rawText: string): ExtractedCertificateData {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const fullText = rawText.replace(/\s+/g, " ");
  const detectedFields: string[] = [];

  // --- 1. DETECT ISSUER ---
  let detectedIssuer = "";
  let matchedCategoryFromIssuer: string | undefined;

  for (const item of KNOWN_ISSUERS) {
    if (item.pattern.test(fullText)) {
      detectedIssuer = item.name;
      matchedCategoryFromIssuer = item.category;
      detectedFields.push("issuer");
      break;
    }
  }

  if (!detectedIssuer) {
    // Try to match lines with "Issued by", "Diberikan oleh", "Diterbitkan oleh"
    for (const line of lines) {
      const issuerPrefixMatch = line.match(/(?:issued\s+by|diberikan\s+oleh|diterbitkan\s+oleh|authorized\s+by)\s*[:\-]?\s*(.+)/i);
      if (issuerPrefixMatch && issuerPrefixMatch[1]) {
        detectedIssuer = issuerPrefixMatch[1].trim().replace(/^[:\-\s]+/, "");
        detectedFields.push("issuer");
        break;
      }
    }
  }

  // Fallback to generic if still empty
  if (!detectedIssuer) {
    detectedIssuer = "Institusi / Lembaga Penerbit";
  }

  // --- 2. DETECT CREDENTIAL ID ---
  let detectedCredentialId: string | null = null;
  const credIdPatterns = [
    /(?:test\s*report\s*form\s*(?:\(trf\)\s*)?number|trf\s*(?:number|no\.?)|verification\s*code|validation\s*(?:number|id))\s*[:\-]?\s*([A-Za-z0-9\-_\/]+)/i,
    /(?:credential\s*id|certificate\s*id|nomor\s*sertifikat|no\.\s*sertifikat|id\s*sertifikat|kode\s*verifikasi|serial\s*number|id\s*kredensial|license\s*number|nomor\s*registrasi|registration\s*(?:number|no\.?)|appointment\s*number|candidate\s*(?:id|number)|reference\s*number)\s*[:\-]?\s*([A-Za-z0-9\-_\/]+)/i,
    /\b([A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}(?:-[A-Z0-9]{4})?)\b/,
    /\b(AWS-[A-Za-z0-9\-]+)\b/i,
    /\b(UC-[A-Za-z0-9\-]+)\b/,
    /\b(DC-[A-Za-z0-9\-]+)\b/,
    /\b(CERT-[A-Za-z0-9\-]+)\b/,
  ];

  for (const regex of credIdPatterns) {
    const m = fullText.match(regex);
    if (m && m[1]) {
      const val = m[1].trim();
      // Ensure it's not a common word
      if (val.length >= 5 && !/^(the|and|for|with|this|from|date|page)$/i.test(val)) {
        detectedCredentialId = val;
        detectedFields.push("credentialId");
        break;
      }
    }
  }

  // --- 3. DETECT CREDENTIAL URL ---
  let detectedCredentialUrl: string | null = null;
  const urlMatch = fullText.match(/\b(https?:\/\/[^\s<>"'{}|\\^`]+)/i);
  if (urlMatch && urlMatch[1]) {
    const rawUrl = urlMatch[1].replace(/[.,;:)]+$/, "");
    if (/verify|cert|badge|credential|coursera|dicoding|aws|credly/i.test(rawUrl)) {
      detectedCredentialUrl = rawUrl;
      detectedFields.push("credentialUrl");
    } else if (rawUrl.startsWith("http")) {
      detectedCredentialUrl = rawUrl;
      detectedFields.push("credentialUrl");
    }
  }

  // --- 4. DETECT DATES ---
  let detectedIssueDate = new Date().toISOString().split("T")[0];
  let detectedExpiryDate: string | null = null;
  let detectedDoesNotExpire = true;

  // Check for expiry date keywords
  const expiryContextMatch = fullText.match(
    /(?:berlaku\s+hingga|valid\s+until|expiration\s+date|expires\s+on|valid\s+through|kedaluwarsa)\s*[:\-]?\s*([A-Za-z0-9\s,\/\-]+?(?:20\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\s+[A-Za-z]+\s+20\d{2}|[A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+20\d{2}|\d{1,2}[-/]\d{1,2}[-/]20\d{2}|20\d{2}))/i
  );
  if (expiryContextMatch && expiryContextMatch[1]) {
    const expParsed = parseDateString(expiryContextMatch[1]);
    if (expParsed) {
      detectedExpiryDate = expParsed;
      detectedDoesNotExpire = false;
      detectedFields.push("expiryDate");
    }
  }

  // Check for issue date keywords
  const issueContextMatch = fullText.match(
    /(?:tanggal\s+terbit|issued\s+on|issue\s+date|date\s+of\s+issue|diberikan\s+pada\s+tanggal|terbit|date)\s*[:\-]?\s*([A-Za-z0-9\s,\/\-]+?(?:20\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\s+[A-Za-z]+\s+20\d{2}|[A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+20\d{2}|\d{1,2}[-/]\d{1,2}[-/]20\d{2}|20\d{2}))/i
  );
  if (issueContextMatch && issueContextMatch[1]) {
    const issParsed = parseDateString(issueContextMatch[1]);
    if (issParsed) {
      detectedIssueDate = issParsed;
      detectedFields.push("issueDate");
    }
  } else {
    // Try to find any date with a 4-digit year (2010 - 2035)
    const anyDateMatch = fullText.match(/(\d{1,2}\s+[A-Za-z]+\s+20\d{2}|\b20\d{2}[-/]\d{1,2}[-/]\d{1,2}\b|\b\d{1,2}[-/]\d{1,2}[-/]20\d{2}\b)/);
    if (anyDateMatch && anyDateMatch[1]) {
      const anyParsed = parseDateString(anyDateMatch[1]);
      if (anyParsed) {
        detectedIssueDate = anyParsed;
        detectedFields.push("issueDate");
      }
    }
  }

  // --- 5. DETECT CERTIFICATE / COURSE NAME ---
  let detectedName = "";

  // Common anchor phrases in certificates
  const completionTriggers = [
    /atas\s+kelulusannya\s+pada\s+(?:kelas|modul|program)\s*[:\-]?\s*(.+?)(?:\.|\n|$)/i,
    /telah\s+menyelesaikan\s+(?:kelas|pelatihan|kursus|program|modul)\s*[:\-]?\s*(.+?)(?:\.|\n|$)/i,
    /has\s+successfully\s+completed\s+(?:the\s+)?(?:course|specialization|program|exam)?\s*[:\-]?\s*(.+?)(?:\.|\n|$)/i,
    /is\s+hereby\s+awarded\s+(?:to\s+.+?\s+for\s+)?(.+?)(?:\.|\n|$)/i,
    /is\s+hereby\s+granted\s+(?:to\s+.+?\s+for\s+)?(.+?)(?:\.|\n|$)/i,
    /for\s+successfully\s+passing\s+(?:the\s+)?(.+?)(?:\.|\n|$)/i,
    /kompeten\s+pada\s+bidang\s*[:\-]?\s*(.+?)(?:\.|\n|$)/i,
  ];

  for (const trigger of completionTriggers) {
    const match = fullText.match(trigger);
    if (match && match[1]) {
      const cand = match[1].trim()
        .replace(/^(the|a|an)\s+/i, "")
        .replace(/^(online\s+course|authorized\s+by|offered\s+by).*/i, "")
        .trim();
      if (cand.length >= 4 && cand.length <= 120) {
        detectedName = cand;
        detectedFields.push("name");
        break;
      }
    }
  }

  // If not found from triggers, search line by line for prominent titles
  if (!detectedName) {
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      // Skip certificate header words
      if (/^(certificate|sertifikat|diploma|penghargaan|completion|achievement|of|to|diberikan\s+kepada)/i.test(l)) {
        continue;
      }
      // Check if line contains "Certified", "Architect", "Developer", "Engineer", "Dasar", "Fundamental", "Expert"
      if (/(certified|associate|professional|specialist|developer|engineer|practitioner|mastery|dasar|pemrograman|pengembangan|arsitektur)/i.test(l) && l.length > 5 && l.length < 100) {
        detectedName = l;
        detectedFields.push("name");
        break;
      }
    }
  }

  // Fallback: pick the first sensible title-like line
  if (!detectedName) {
    for (const l of lines.slice(0, 10)) {
      if (l.length >= 8 && l.length <= 80 && !/^(certificate|sertifikat|date|id|page|number)/i.test(l)) {
        detectedName = l;
        detectedFields.push("name");
        break;
      }
    }
  }

  // Language test identification
  const isToefl = /toefl/i.test(fullText);
  const isIelts = /ielts/i.test(fullText);
  const isToeic = /toeic/i.test(fullText);
  const isDuolingo = /duolingo/i.test(fullText);
  const isLanguageTest =
    isToefl ||
    isIelts ||
    isToeic ||
    isDuolingo ||
    /(?:english\s+proficiency|kemahiran\s+bahasa|toefl|ielts|toeic)/i.test(fullText);

  // If language test is detected, refine title if it was missing or generic or set to issuer/full test name
  if (
    isLanguageTest &&
    (!detectedName ||
      detectedName === "Sertifikat Kompetensi" ||
      /educational\s+testing|ets\b|british\s+council|international\s+english\s+language\s+testing/i.test(detectedName) ||
      (isToefl && !/^toefl/i.test(detectedName)) ||
      (isIelts && !/^ielts/i.test(detectedName)) ||
      (isToeic && !/^toeic/i.test(detectedName)) ||
      (isDuolingo && !/^duolingo/i.test(detectedName)))
  ) {
    if (isToefl) {
      if (/itp/i.test(fullText)) {
        detectedName = "TOEFL ITP® Official Score Report";
      } else if (/ibt/i.test(fullText)) {
        detectedName = "TOEFL iBT® Official Score Report";
      } else if (/prediction|prep/i.test(fullText)) {
        detectedName = "TOEFL Prediction Test Certificate";
      } else {
        detectedName = "TOEFL® Official Score Report";
      }
      if (!detectedFields.includes("name")) detectedFields.push("name");
    } else if (isIelts) {
      detectedName = /general(?:\s+training)?/i.test(fullText)
        ? "IELTS General Training Official Test Report Form"
        : "IELTS Academic Official Test Report Form";
      if (!detectedFields.includes("name")) detectedFields.push("name");
    } else if (isToeic) {
      detectedName = "TOEIC® Official Score Certificate";
      if (!detectedFields.includes("name")) detectedFields.push("name");
    } else if (isDuolingo) {
      detectedName = "Duolingo English Test (DET) Certificate";
      if (!detectedFields.includes("name")) detectedFields.push("name");
    }
  }

  if (!detectedName) {
    detectedName = "Sertifikat Kompetensi";
  }

  // Clean detected name
  detectedName = detectedName.replace(/[.,;:]+$/, "").trim();

  // --- 6. DETECT CATEGORY ---
  let detectedCategory = matchedCategoryFromIssuer || "Web Development";
  const nameAndText = (detectedName + " " + fullText).toLowerCase();

  if (isLanguageTest || /(english|toefl|ielts|toeic|bahasa\s+inggris|language\s+proficiency|kemahiran\s+bahasa)/i.test(nameAndText)) {
    detectedCategory = "Language Proficiency";
  } else if (/(aws|amazon\s+web\s+services|azure|gcp|google\s+cloud|cloud|devops|kubernetes|docker|terraform|ci\/cd|sysops)/i.test(nameAndText)) {
    detectedCategory = "Cloud & DevOps";
  } else if (/(machine\s+learning|deep\s+learning|ai\b|artificial\s+intelligence|data\s+science|data\s+analytics|python\s+for\s+data|tensorflow|pytorch|big\s+data|nlp)/i.test(nameAndText)) {
    detectedCategory = "Data Science & AI";
  } else if (/(security|cyber|cybersecurity|ethical\s+hacking|penetration|soc|ceh|cissp|cryptography|network\s+security)/i.test(nameAndText)) {
    detectedCategory = "Cybersecurity";
  } else if (/(software\s+architecture|system\s+design|microservices|design\s+patterns|enterprise\s+architecture)/i.test(nameAndText)) {
    detectedCategory = "Software Architecture";
  } else if (/(mobile|android|flutter|ios|swift|kotlin|react\s+native)/i.test(nameAndText)) {
    detectedCategory = "Mobile Development";
  } else if (/(database|postgresql|mysql|sql|mongodb|oracle\s+database|dba|redis)/i.test(nameAndText)) {
    detectedCategory = "Database Engineering";
  } else if (/(ui\/ux|ux\s+design|ui\s+design|user\s+experience|user\s+interface|figma|product\s+design)/i.test(nameAndText)) {
    detectedCategory = "UI/UX Design";
  } else if (/(bnsp|skkni|profesi|akreditasi|kompetensi\s+kerja)/i.test(nameAndText)) {
    detectedCategory = "Professional Accreditation";
  } else if (/(academic|universitas|sarjana|diploma|honors|cumlaude)/i.test(nameAndText)) {
    detectedCategory = "Academic & Honors";
  } else if (/(web|frontend|backend|fullstack|javascript|react|next\.js|node\.js|html|css|php|laravel)/i.test(nameAndText)) {
    detectedCategory = "Web Development";
  }
  detectedFields.push("category");

  // --- 6b. DETECT CREDENTIAL TYPE (CERTIFICATION, COURSE, BOOTCAMP, WORKSHOP) ---
  let detectedType: "CERTIFICATION" | "COURSE" | "BOOTCAMP" | "WORKSHOP" = "CERTIFICATION";
  if (/(bootcamp|boot\s*camp|intensive\s+program|kampus\s+merdeka)/i.test(nameAndText)) {
    detectedType = "BOOTCAMP";
    detectedDoesNotExpire = true;
    detectedExpiryDate = null;
  } else if (/(workshop|lokakarya|webinar|hands-on\s+session|seminar|short\s+course)/i.test(nameAndText)) {
    detectedType = "WORKSHOP";
    detectedDoesNotExpire = true;
    detectedExpiryDate = null;
  } else if (
    /(course|kursus|kelas|pelatihan|tutorial|specialization|coursera|udemy|dicoding|freecodecamp|codecademy|sanbercode|buildwithangga)/i.test(nameAndText) &&
    !/(certified\s+solutions\s+architect|ciss[p]|ckad|cka\b|aws\s+certified|gcp\s+professional|azure\s+certified|bnsp|uji\s+kompetensi)/i.test(nameAndText)
  ) {
    detectedType = "COURSE";
    detectedDoesNotExpire = true;
    detectedExpiryDate = null;
  }
  detectedFields.push("type");

  // Language tests like TOEFL & IELTS have an official 2-year validity window
  if (isLanguageTest && !detectedExpiryDate && detectedIssueDate) {
    const dateParts = detectedIssueDate.split("-");
    if (dateParts.length === 3) {
      const expYear = parseInt(dateParts[0], 10) + 2;
      detectedExpiryDate = `${expYear}-${dateParts[1]}-${dateParts[2]}`;
      detectedDoesNotExpire = false;
      if (!detectedFields.includes("expiryDate")) {
        detectedFields.push("expiryDate");
      }
    }
  }

  // --- 7. DETECT SKILLS ---
  const foundSkills: string[] = [];
  if (isIelts) {
    foundSkills.push(
      "IELTS",
      "Academic English",
      "English Proficiency",
      "Listening Comprehension",
      "Reading Comprehension",
      "Writing",
      "Speaking"
    );
  } else if (isToefl) {
    if (/itp/i.test(fullText)) {
      foundSkills.push(
        "TOEFL ITP",
        "English Proficiency",
        "Listening Comprehension",
        "Structure & Written Expression",
        "Reading Comprehension",
        "Academic English"
      );
    } else {
      foundSkills.push(
        "TOEFL",
        "English Proficiency",
        "Listening Comprehension",
        "Reading Comprehension",
        "Speaking",
        "Writing"
      );
    }
  } else {
    for (const sk of COMMON_SKILLS) {
      const escaped = sk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`\\b${escaped}\\b`, "i");
      if (re.test(fullText)) {
        foundSkills.push(sk);
      }
    }
  }

  // If no skills found, infer from category and title
  if (foundSkills.length === 0) {
    if (detectedCategory === "Cloud & DevOps") {
      foundSkills.push("Cloud Computing", "DevOps", "Infrastructure");
    } else if (detectedCategory === "Web Development") {
      foundSkills.push("Web Development", "Frontend", "Backend");
    } else if (detectedCategory === "Data Science & AI") {
      foundSkills.push("Data Science", "Machine Learning", "Python");
    } else if (detectedCategory === "Cybersecurity") {
      foundSkills.push("Cybersecurity", "Network Security");
    } else if (detectedCategory === "Language Proficiency") {
      foundSkills.push("English Proficiency", "Academic English");
    }
  }
  const detectedSkills = foundSkills.slice(0, 8).join(", ");
  if (detectedSkills) {
    detectedFields.push("skills");
  }

  // --- 8. DETECT OR GENERATE DESCRIPTION ---
  let detectedDescription = "";
  // Check if there are syllabus lines or description
  const syllabusMatch = fullText.match(/(?:telah\s+mempelajari|silabus|materi\s+yang\s+dipelajari|curriculum|syllabus|learning\s+objectives)\s*[:\-]?\s*([^.]{30,300}\.)/i);

  // Extract language test scores if present
  let scoreSummary = "";
  if (isLanguageTest) {
    // For IELTS, scores are 1.0 - 9.0 with decimals like 7.5. For TOEFL ITP 310 - 677. For iBT 0 - 120.
    const totalMatch = fullText.match(
      /(?:overall\s*band\s*score|total\s*(?:scaled\s*)?score|overall\s*score|band\s*score|total\s*skor|overall\s*band|skor\s*total|total|score)\s*[:=\-]?\s*([1-9]\.[05]\b|[3-6]\d{2}\b|\d{1,3}\b)/i
    );
    const listeningMatch = fullText.match(
      /listening(?:\s+comprehension)?\s*[:=\-]?\s*([1-9]\.[05]\b|\d{1,3})/i
    );
    const structureMatch = fullText.match(
      /(?:structure(?:\s*(?:and|&)\s*written\s*expression)?|reading\s*&\s*writing)\s*[:=\-]?\s*([1-9]\.[05]\b|\d{1,3})/i
    );
    const readingMatch = fullText.match(
      /reading(?:\s+comprehension)?\s*[:=\-]?\s*([1-9]\.[05]\b|\d{1,3})/i
    );
    const speakingMatch = fullText.match(
      /speaking\s*[:=\-]?\s*([1-9]\.[05]\b|\d{1,3})/i
    );
    const writingMatch = fullText.match(
      /writing\s*[:=\-]?\s*([1-9]\.[05]\b|\d{1,3})/i
    );
    const cefrMatch = fullText.match(
      /\bcefr(?:\s+level)?\s*[:=\-]?\s*([ABC][12])\b/i
    );

    const scoreParts: string[] = [];
    if (totalMatch) {
      const isBand = /band|\./.test(totalMatch[0]) || /\./.test(totalMatch[1]);
      scoreParts.push(isBand ? `Overall Band Score: ${totalMatch[1]}` : `Skor Total: ${totalMatch[1]}`);
    }
    const sections: string[] = [];
    if (listeningMatch) sections.push(`Listening: ${listeningMatch[1]}`);
    if (structureMatch) sections.push(`Structure: ${structureMatch[1]}`);
    if (readingMatch) sections.push(`Reading: ${readingMatch[1]}`);
    if (writingMatch) sections.push(`Writing: ${writingMatch[1]}`);
    if (speakingMatch) sections.push(`Speaking: ${speakingMatch[1]}`);
    if (cefrMatch) sections.push(`CEFR: ${cefrMatch[1].toUpperCase()}`);
    if (sections.length > 0) {
      scoreParts.push(`(${sections.join(", ")})`);
    }
    if (scoreParts.length > 0) {
      scoreSummary = scoreParts.join(" ");
    }
  }

  if (isLanguageTest && scoreSummary) {
    detectedDescription = `Laporan resmi hasil uji kemahiran bahasa Inggris "${detectedName}" yang diterbitkan oleh ${detectedIssuer}. ${scoreSummary}. Mengesahkan tingkat kemahiran bahasa Inggris standar internasional untuk keperluan akademis, beasiswa, dan profesional. Masa berlaku resmi adalah 2 tahun (${detectedIssueDate} s.d. ${detectedExpiryDate || "-"}).`;
    if (!detectedFields.includes("description")) {
      detectedFields.push("description");
    }
  } else if (syllabusMatch && syllabusMatch[1]) {
    detectedDescription = syllabusMatch[1].trim();
    detectedFields.push("description");
  } else {
    // Generate a clean summary
    const expText = detectedDoesNotExpire
      ? "Sertifikasi ini berlaku seumur hidup (tanpa kedaluwarsa)."
      : `Sertifikasi ini berlaku hingga ${detectedExpiryDate || "-"}.`;
    detectedDescription = `Sertifikat kompetensi "${detectedName}" yang diterbitkan secara resmi oleh ${detectedIssuer}. Menunjukkan penguasaan keahlian pada kategori ${detectedCategory}. ${expText}`;
    detectedFields.push("description");
  }

  // Confidence calculation
  const totalWeight = 100;
  let score = 0;
  if (detectedName && detectedName !== "Sertifikat Kompetensi") score += 25;
  if (detectedIssuer && detectedIssuer !== "Institusi / Lembaga Penerbit") score += 20;
  if (detectedCredentialId) score += 20;
  if (detectedCredentialUrl) score += 15;
  if (detectedIssueDate) score += 10;
  if (foundSkills.length > 0) score += 10;

  return {
    type: detectedType,
    name: detectedName,
    issuer: detectedIssuer,
    category: detectedCategory,
    issueDate: detectedIssueDate,
    expiryDate: detectedExpiryDate,
    doesNotExpire: detectedDoesNotExpire,
    credentialId: detectedCredentialId,
    credentialUrl: detectedCredentialUrl,
    skills: detectedSkills,
    description: detectedDescription,
    rawText: fullText.substring(0, 1500),
    confidence: Math.min(100, Math.max(35, score)),
    sourceEngine: "local_ocr",
    detectedFields,
  };
}
