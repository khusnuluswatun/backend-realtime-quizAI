import { db } from "../../config/db";
import { CreateSesiInput } from "./sesi.schema";

// generate kode room 5 unik
function generateKodeRoom(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let kode = "";
  for (let i = 0; i < 5; i++) {
    kode += chars[Math.floor(Math.random() * chars.length)];
  }
  return kode;
}

export async function createSesi(input: CreateSesiInput) {
  // cek kuis ada dan sudah published
  const kuis = await db.kuis.findUnique({
    where: { id: input.kuisId },
    include: { _count: { select: { soal: true } } },
  });

  if (!kuis) throw new Error("Kuis tidak ditemukan");
  if (kuis.status !== "PUBLISHED") throw new Error("Kuis belum dipublish");
  if (kuis._count.soal === 0) throw new Error("Kuis tidak punya soal");

  let kodeRoom = generateKodeRoom();
  let attempts = 0;
  while (attempts < 5) {
    const existing = await db.sesiKuis.findUnique({ where: { kodeRoom } });
    if (!existing) break;
    kodeRoom = generateKodeRoom();
    attempts++;
  }

  const sesi = await db.sesiKuis.create({
    data: {
      kuisId: input.kuisId,
      kodeRoom,
      status: "LOBBY",
    },
    include: {
      kuis: {
        select: {
          judul: true,
          durasiDetik: true,
          _count: { select: { soal: true } },
        },
      },
    },
  });

  return sesi;
}

export async function getAllSesi() {
  return db.sesiKuis.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      kuis: { select: { id: true, judul: true } },
      _count: { select: { hasilSesi: true } },
    },
  });
}

export async function getSesiById(id: string) {
  const sesi = await db.sesiKuis.findUnique({
    where: { id },
    include: {
      kuis: {
        select: {
          judul: true,
          durasiDetik: true,
          soal: { orderBy: { urutan: "asc" } },
        },
      },
      hasilSesi: {
        orderBy: { skorTotal: "desc" },
        include: {
          user: { select: { id: true, nama: true } },
        },
      },
    },
  });

  if (!sesi) throw new Error("Sesi tidak ditemukan");
  return sesi;
}