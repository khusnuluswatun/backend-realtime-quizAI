import { db } from "../../config/db";
import { CreateKuisInput, UpdateKuisInput, UpdateSoalInput } from "./kuis.schema";

export async function getAllKuis() {
  return db.kuis.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      judul: true,
      status: true,
      durasiDetik: true,
      createdAt: true,
      materi: { select: { id: true, judul: true } },
      creator: { select: { id: true, nama: true } },
      _count: { select: { soal: true, sesi: true } },
    },
  });
}

export async function getKuisById(id: string) {
  const kuis = await db.kuis.findUnique({
    where: { id },
    include: {
      materi: { select: { id: true, judul: true } },
      creator: { select: { id: true, nama: true } },
      soal: {
        orderBy: { urutan: "asc" },
      },
    },
  });

  if (!kuis) throw new Error("Kuis tidak ditemukan");
  return kuis;
}

export async function createKuis(
  input: CreateKuisInput,
  creatorId: string
) {
  const materi = await db.materi.findUnique({ where: { id: input.materiId } });
  if (!materi) throw new Error("Materi tidak ditemukan");

  // create kuis
  const kuis = await db.kuis.create({
    data: {
      judul: input.judul,
      materiId: input.materiId,
      creatorId,
      durasiDetik: input.durasiDetik,
      status: "DRAFT",
    },
  });

  return kuis;
}

export async function updateKuis(id: string, input: UpdateKuisInput) {
  const kuis = await db.kuis.findUnique({ where: { id } });
  if (!kuis) throw new Error("Kuis tidak ditemukan");

  return db.kuis.update({
    where: { id },
    data: input,
  });
}

export async function deleteKuis(id: string) {
  const kuis = await db.kuis.findUnique({ where: { id } });
  if (!kuis) throw new Error("Kuis tidak ditemukan");

  await db.kuis.delete({ where: { id } });
}

export async function updateSoal(soalId: string, input: UpdateSoalInput) {
  const soal = await db.soal.findUnique({ where: { id: soalId } });
  if (!soal) throw new Error("Soal tidak ditemukan");

  return db.soal.update({
    where: { id: soalId },
    data: input,
  });
}

export async function deleteSoal(soalId: string) {
  const soal = await db.soal.findUnique({ where: { id: soalId } });
  if (!soal) throw new Error("Soal tidak ditemukan");

  await db.soal.delete({ where: { id: soalId } });
}

export async function publishKuis(id: string) {
  const kuis = await db.kuis.findUnique({
    where: { id },
    include: { _count: { select: { soal: true } } },
  });

  if (!kuis) throw new Error("Kuis tidak ditemukan");
  if (kuis._count.soal === 0) throw new Error("Kuis harus punya minimal 1 soal sebelum dipublish");

  return db.kuis.update({
    where: { id },
    data: { status: "PUBLISHED" },
  });
}