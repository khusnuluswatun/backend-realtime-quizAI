import { geminiModel } from "../../config/gemini";
import { db } from "../../config/db";
import pdfParse from "pdf-parse";

interface SoalAI {
  pertanyaan: string;
  pilihan: { key: string; teks: string }[];
  jawabanBenar: string;
  penjelasan: string;
}

async function ekstrakTeksPDF(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}
// generate soal dari teks pakai Gemini
async function generateSoalDariTeks(
  teks: string,
  jumlahSoal: number
): Promise<SoalAI[]> {
  const prompt = `
Kamu adalah asisten pembuat soal kuis untuk materi kuliah.
Buat ${jumlahSoal} soal pilihan ganda dari materi berikut.

MATERI:
${teks.slice(0, 8000)} 

ATURAN:
- Setiap soal punya 4 pilihan (A, B, C, D)
- Hanya ada 1 jawaban benar
- Buat penjelasan singkat kenapa jawaban itu benar
- Soal harus relevan dengan materi

Jawab HANYA dengan JSON valid, tanpa teks lain, tanpa markdown, tanpa backtick.
Format:
{
  "soal": [
    {
      "pertanyaan": "...",
      "pilihan": [
        { "key": "A", "teks": "..." },
        { "key": "B", "teks": "..." },
        { "key": "C", "teks": "..." },
        { "key": "D", "teks": "..." }
      ],
      "jawabanBenar": "A",
      "penjelasan": "..."
    }
  ]
}`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text();

  const clean = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const parsed = JSON.parse(clean);

  if (!parsed.soal || !Array.isArray(parsed.soal)) {
    throw new Error("Format response AI tidak valid");
  }

  return parsed.soal;
}

export async function generateSoalFromPDF(
  pdfBuffer: Buffer,
  materiId: string,
  kuisId: string,
  jumlahSoal = 10
): Promise<void> {
  try {
    // 1. ekstrak teks dari PDF
    const teks = await ekstrakTeksPDF(pdfBuffer);

    if (!teks || teks.trim().length < 100) {
      throw new Error("Teks PDF terlalu pendek untuk generate soal");
    }

    // 2. generate soal pakai Gemini
    const soalList = await generateSoalDariTeks(teks, jumlahSoal);

    // 3. simpan soal ke DB
    await db.soal.createMany({
      data: soalList.map((soal, index) => ({
        kuisId,
        pertanyaan: soal.pertanyaan,
        pilihan: soal.pilihan,
        jawabanBenar: soal.jawabanBenar,
        penjelasan: soal.penjelasan,
        urutan: index + 1,
        poin: 100,
      })),
    });

    // 4. update status jadi aiProcessed
    await db.materi.update({
      where: { id: materiId },
      data: { aiProcessed: true },
    });

    console.log(`Generate ${soalList.length} soal berhasil untuk kuis ${kuisId}`);
  } catch (err) {
    console.error("Generate soal gagal:", err);
  }
}