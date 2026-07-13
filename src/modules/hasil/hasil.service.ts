import { db } from "../../config/db";

export async function getRiwayatByUser(userId: string) {
  return db.hasilSesi.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      sesi: {
        include: {
          kuis: { select: { id: true, judul: true, durasiDetik: true } },
        },
      },
    },
  });
}

export async function getDetailHasil(sesiId: string, userId: string) {
  const hasil = await db.hasilSesi.findUnique({
    where: { sesiId_userId: { sesiId, userId } },
    include: {
      sesi: {
        include: {
          kuis: { select: { judul: true } },
        },
      },
      jawabanSoal: {
        include: {
          soal: {
            select: {
              pertanyaan: true,
              pilihan: true,
              jawabanBenar: true,
              penjelasan: true,
              poin: true,
            },
          },
        },
      },
    },
  });

  if (!hasil) throw new Error("Hasil tidak ditemukan");
  return hasil;
}

export async function getLeaderboardGlobal() {
  // total skor semua mahasiswa lintas semua sesi
  const hasil = await db.hasilSesi.groupBy({
    by: ["userId"],
    _sum: { skorTotal: true },
    _count: { sesiId: true },
    orderBy: { _sum: { skorTotal: "desc" } },
    take: 20, // top 20
  });

  const userIds = hasil.map((h) => h.userId);
  const users = await db.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, nama: true, avatarUrl: true },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return hasil.map((h, index) => ({
    rank: index + 1,
    user: userMap.get(h.userId),
    totalSkor: h._sum.skorTotal ?? 0,
    totalSesi: h._count.sesiId,
  }));
}

// Hasil per sesi (aslab review grade)
export async function getHasilBySesi(sesiId: string) {
  const sesi = await db.sesiKuis.findUnique({
    where: { id: sesiId },
    include: { kuis: { select: { judul: true } } },
  });
  if (!sesi) throw new Error("Sesi tidak ditemukan");

  const hasil = await db.hasilSesi.findMany({
    where: { sesiId },
    orderBy: { rank: "asc" },
    include: {
      user: { select: { id: true, nama: true } },
      jawabanSoal: {
        select: {
          benar: true,
          poinDapat: true,
          jawaban: true,
          soal: { select: { pertanyaan: true, jawabanBenar: true } },
        },
      },
    },
  });

  return { sesi, hasil };
}

// Detail jawaban mahasiswa di satu sesi (aslab)
export async function getDetailHasilMahasiswa(sesiId: string, userId: string) {
  const hasil = await db.hasilSesi.findUnique({
    where: { sesiId_userId: { sesiId, userId } },
    include: {
      user: { select: { id: true, nama: true } },
      jawabanSoal: {
        include: {
          soal: {
            select: {
              pertanyaan: true,
              pilihan: true,
              jawabanBenar: true,
              penjelasan: true,
              poin: true,
            },
          },
        },
      },
    },
  });

  if (!hasil) throw new Error("Hasil tidak ditemukan");
  return hasil;
}

export async function getDashboardStats(userId: string, role: string) {
  if (role === "ASLAB") {
    const [totalMateri, totalKuis, totalSesi, recentActivity] = await Promise.all([
      db.materi.count(),
      db.kuis.count(),
      db.sesiKuis.count(),
      Promise.all([
        db.materi.findMany({
          take: 3,
          orderBy: { createdAt: "desc" },
          select: { id: true, judul: true, createdAt: true },
        }),
        db.kuis.findMany({
          take: 3,
          orderBy: { createdAt: "desc" },
          select: { id: true, judul: true, status: true, createdAt: true },
        }),
        db.sesiKuis.findMany({
          take: 3,
          orderBy: { createdAt: "desc" },
          include: { kuis: { select: { judul: true } } },
        }),
      ]),
    ]);

    const [materiRecent, kuisRecent, sesiRecent] = recentActivity;

    const activity = [
      ...materiRecent.map((m) => ({ type: "materi", ...m })),
      ...kuisRecent.map((k) => ({ type: "kuis", ...k })),
      ...sesiRecent.map((s) => ({ type: "sesi", id: s.id, judul: s.kuis.judul, createdAt: s.createdAt })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
     .slice(0, 5);

    return { totalMateri, totalKuis, totalSesi, recentActivity: activity };
  }

  // mahasiswa
  const [totalIkut, rataRata, rankTerakhir] = await Promise.all([
    db.hasilSesi.count({ where: { userId } }),
    db.hasilSesi.aggregate({
      where: { userId },
      _avg: { skorTotal: true },
    }),
    db.hasilSesi.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { rank: true, skorTotal: true, sesi: { select: { kuis: { select: { judul: true } } } } },
    }),
  ]);

  return {
    totalIkut,
    rataRata: Math.round(rataRata._avg.skorTotal ?? 0),
    rankTerakhir,
  };
}