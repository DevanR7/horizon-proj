/**
 * Indonesian & English Syllable Hyphenation Utility (EYD / PUEBI Compliant)
 *
 * Mengikuti aturan resmi Pedoman Umum Ejaan Bahasa Indonesia (PUEBI / EYD):
 * 1. Dua vokal berurutan yang bukan diftong dipenggal di antara kedua vokal:
 *    Contoh: ba-u (2 suku kata), ma-in, da-un, bu-ah, ni-at, sa-at, do-a, su-a-ra.
 * 2. Diftong (ai, au, ei, oi) tidak dipenggal (kecuali vokal hiatus seperti bau, daun, laut, haus, main, kain).
 * 3. Konsonan tunggal di antara dua vokal dipenggal sebelum konsonan:
 *    Contoh: ba-pak, la-wan, de-ngan, ke-nyang, re-ka-ya-sa, stra-te-gi.
 * 4. Dua konsonan berurutan dipenggal di antara kedua konsonan:
 *    Contoh: am-bil, som-bong, swas-ta, ar-si-tek-tur.
 *    (Gabungan konsonan fonem tunggal seperti ng, ny, sy, kh tidak dipisah).
 * 5. Tiga konsonan atau lebih dipenggal setelah konsonan pertama:
 *    Contoh: in-stru-men, in-fra, ul-tra, bang-krut, skrip-si.
 */

const VOWELS = new Set([
  "a", "e", "i", "o", "u", "é", "è", "A", "E", "I", "O", "U", "É", "È", "y", "Y"
]);

// Konsonan gabungan (fonem tunggal) yang tidak boleh dipisahkan
const DIGRAPHS = ["ng", "ny", "sy", "kh", "th", "ch", "sh", "ph"];

// Daftar kata vokal hiatus bahasa Indonesia yang wajib dipenggal di antara dua vokal (misal: ba-u, da-un, ma-in)
const INDONESIAN_HIATUS_WORDS = new Set([
  "bau", "mau", "daun", "laut", "haus", "kaum", "paut", "taut", "raut", "gaun", "lauk", "baut", "kaul",
  "main", "kain", "kail", "lain", "baik", "raih", "cair", "pahit", "saat", "taat", "maaf",
  "buah", "suara", "dua", "tua", "luas", "kuat", "muat", "kue", "duit", "puisi",
  "niat", "liar", "diam", "siap", "tiap", "biasa", "kios", "tiup", "cium",
  "real", "ideal", "kreasi", "teori", "reaksi", "klien", "fluid"
]);

function isVowel(char: string): boolean {
  return VOWELS.has(char);
}

/**
 * Memenggal sebuah kata menjadi daftar suku kata sesuai aturan PUEBI / EYD.
 * Contoh: "bau" -> ["ba", "u"]
 *         "arsitektur" -> ["ar", "si", "tek", "tur"]
 */
export function syllabifyWord(word: string): string[] {
  if (!word || word.length <= 2) return [word];

  const clean = word.replace(/[^a-zA-ZáéíóúÁÉÍÓÚèÈ]/g, "");
  if (clean.length <= 2) return [word];

  const lower = clean.toLowerCase();
  const syllables: string[] = [];
  let i = 0;
  const n = word.length;

  while (i < n) {
    const start = i;

    // Lewati konsonan di awal suku kata
    while (i < n && !isVowel(word[i])) {
      i++;
    }

    if (i >= n) {
      if (syllables.length > 0) {
        syllables[syllables.length - 1] += word.slice(start);
      } else {
        syllables.push(word.slice(start));
      }
      break;
    }

    // Lewati huruf vokal
    i++;

    // Periksa jika ada dua vokal berurutan (vowel hiatus vs diftong)
    if (i < n && isVowel(word[i])) {
      const vPrev = word[i - 1].toLowerCase();
      const vNext = word[i].toLowerCase();
      const pair = vPrev + vNext;

      // Aturan 1: Dua vokal sama (aa, ii, uu, ee, oo) selalu dipisah (sa-at, ta-at, ma-af)
      // Aturan 2: Kata hiatus yang diketahui (ba-u, da-un, ma-in, bu-ah) selalu dipisah
      // Aturan 3: Pasangan vokal seperti ia, io, iu, ua, ui, ue, ea, eo selalu dipisah (ni-at, bu-ah, re-al)
      const isHiatus =
        vPrev === vNext ||
        INDONESIAN_HIATUS_WORDS.has(lower) ||
        (pair === "au" && ["bau", "mau", "daun", "laut", "haus", "kaum"].some((w) => lower.includes(w))) ||
        (pair === "ai" && ["main", "kain", "lain", "baik", "cair", "raih"].some((w) => lower.includes(w))) ||
        ["ia", "io", "iu", "ua", "ui", "ue", "ea", "eo"].includes(pair);

      if (!isHiatus && ["ai", "au", "ei", "oi", "ou", "ee", "oo"].includes(pair)) {
        // Diftong sejati, gabung dalam 1 suku kata
        i++;
      }
      // Jika hiatus, biarkan i tetap pada vokal kedua sehingga vokal kedua menjadi suku kata berikutnya!
    }

    // Hitung konsonan di antara vokal saat ini dan vokal berikutnya
    let cCount = 0;
    let j = i;
    while (j < n && !isVowel(word[j])) {
      j++;
      cCount++;
    }

    if (j >= n) {
      // Sampai akhir kata, ambil sisa karakter
      syllables.push(word.slice(start, n));
      break;
    }

    // Pemisahan berdasarkan jumlah konsonan di antara dua vokal:
    if (cCount === 0) {
      // V-V: Dua vokal hiatus dipisah di tengah (contoh: ba-u, da-un, sa-at)
      syllables.push(word.slice(start, i));
    } else if (cCount === 1) {
      // V-CV: Satu konsonan di antara dua vokal dipisah sebelum konsonan (contoh: ba-pak, la-wan)
      syllables.push(word.slice(start, i));
    } else if (cCount === 2) {
      const cPair = word.slice(i, i + 2).toLowerCase();
      if (DIGRAPHS.includes(cPair)) {
        // Digraph (ng, ny, sy, kh) dihitung 1 konsonan, dipisah sebelum digraph (contoh: de-ngan)
        syllables.push(word.slice(start, i));
      } else {
        // V C1 - C2 V: Dua konsonan dipisah di antara kedua konsonan (contoh: am-bil, som-bong, swas-ta)
        syllables.push(word.slice(start, i + 1));
        i += 1;
      }
    } else if (cCount >= 3) {
      // V C1 - C2 C3 V: Tiga konsonan dipisah setelah konsonan pertama (contoh: in-stru-men, in-fra, ul-tra)
      syllables.push(word.slice(start, i + 1));
      i += 1;
    }
  }

  return syllables.length > 0 ? syllables : [word];
}

/**
 * Menyisipkan soft hyphen (\u00AD) ke dalam sebuah kata.
 * Soft hyphen tidak terlihat di layar saat muat dalam 1 baris,
 * namun otomatis memunculkan tanda hubung (-) jika kata terpenggal di ujung baris.
 */
export function hyphenateWord(word: string, separator = "\u00AD"): string {
  const syllables = syllabifyWord(word);
  return syllables.join(separator);
}

/**
 * Memproses teks/kalimat lengkap, menyisipkan pemenggalan suku kata pada tiap kata
 * tanpa merusak spasi, tanda baca, atau simbol.
 */
export function hyphenateText(text: string, separator = "\u00AD"): string {
  if (!text) return "";

  // Pisahkan berdasarkan token kata (alphanumeric) dan non-kata (spasi, simbol &)
  return text.replace(/[a-zA-ZáéíóúÁÉÍÓÚèÈ]+/g, (match) => {
    return hyphenateWord(match, separator);
  });
}

/**
 * Mengembalikan pemenggalan kata dengan tanda strip eksplisit "-" (berguna untuk demonstrasi / debugging)
 * Contoh: "bau" -> "ba-u"
 */
export function syllabifyWithDash(text: string): string {
  return hyphenateText(text, "-");
}
