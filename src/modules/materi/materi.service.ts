import { db } from "@/config/db";
import { CreateMateriInput, UpdateMateriInput } from "./materi.schema";

export async function getAllMateri() {
  return db.materi.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      judul: true,
      deskripsi: true,
      aiProcessed: true,
      createdAt: true,
      uploader: {
        select: { id: true, nama: true },
      },
      _count: {
        select: { kuis: true },
      },
    },
  });
}

export async function getMateriById(id: string) {
  const materi = await db.materi.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, nama: true } },
      kuis: {
        select: {
          id: true,
          judul: true,
          status: true,
          durasiDetik: true,
        },
      },
    },
  });

  if (!materi) throw new Error("Materi tidak ditemukan");
  return materi;
}

export async function createMateri(
  input: CreateMateriInput,
  uploaderId: string
) {
  return db.materi.create({
    data: {
      judul: input.judul,
      deskripsi: input.deskripsi,
      uploaderId,
    },
  });
}

export async function updateMateri(id: string, input: UpdateMateriInput) {
  const materi = await db.materi.findUnique({ where: { id } });
  if (!materi) throw new Error("Materi tidak ditemukan");

  return db.materi.update({
    where: { id },
    data: {
      judul: input.judul,
      deskripsi: input.deskripsi,
    },
  });
}

export async function deleteMateri(id: string) {
  const materi = await db.materi.findUnique({ where: { id } });
  if (!materi) throw new Error("Materi tidak ditemukan");

  await db.materi.delete({ where: { id } });
}