import { Server } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { db } from "../config/db";
import { env } from "../config/env";

interface PlayerState {
  userId: string;
  nama: string;
  socketId: string;
  skor: number;
  sudahJawab: boolean;
}

interface RoomState {
  sesiId: string;
  kuisId: string;
  soalList: any[];
  soalKe: number;
  status: "LOBBY" | "BERLANGSUNG" | "SELESAI";
  players: Map<string, PlayerState>; // key: userId
  timer: NodeJS.Timeout | null;
}

// Map semua room yang aktif
const rooms = new Map<string, RoomState>(); // key: kodeRoom

export function initSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
  cors: {
    origin: "*",
    credentials: false,
  },
});

  // middleware auth socket — verif JWT setiap koneksi
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Token tidak ada"));

    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as {
        userId: string;
        role: string;
      };
      socket.data.userId = payload.userId;
      socket.data.role = payload.role;
      next();
    } catch {
      next(new Error("Token tidak valid"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.id} (${socket.data.role})`);

    socket.on("join_room", async ({ kodeRoom }: { kodeRoom: string }) => {
      try {
        const sesi = await db.sesiKuis.findUnique({
          where: { kodeRoom },
          include: {
            kuis: {
              include: { soal: { orderBy: { urutan: "asc" } } },
            },
          },
        });

        if (!sesi) return socket.emit("error", "Kode room tidak valid");
        if (sesi.status === "SELESAI") return socket.emit("error", "Sesi sudah selesai");

        const user = await db.user.findUnique({
          where: { id: socket.data.userId },
          select: { id: true, nama: true },
        });
        if (!user) return socket.emit("error", "User tidak ditemukan");

        if (!rooms.has(kodeRoom)) {
          rooms.set(kodeRoom, {
            sesiId: sesi.id,
            kuisId: sesi.kuisId,
            soalList: sesi.kuis.soal,
            soalKe: 0,
            status: "LOBBY",
            players: new Map(),
            timer: null,
          });
        }

        const room = rooms.get(kodeRoom)!;

        // add player ke room
        room.players.set(user.id, {
          userId: user.id,
          nama: user.nama,
          socketId: socket.id,
          skor: 0,
          sudahJawab: false,
        });

        socket.join(kodeRoom);
        socket.data.kodeRoom = kodeRoom;

        // konfirm ke player yang join
        socket.emit("joined", {
          sesiId: sesi.id,
          judul: sesi.kuis.judul,
          totalSoal: sesi.kuis.soal.length,
        });

        io.to(kodeRoom).emit("players_update", getLeaderboard(room));
        console.log(`[Socket] ${user.nama} join room ${kodeRoom}`);
      } catch (err) {
        socket.emit("error", "Gagal join room");
      }
    });

    // START GAME (aslab)
    socket.on("start_game", async ({ kodeRoom }: { kodeRoom: string }) => {
      if (socket.data.role !== "ASLAB") {
        return socket.emit("error", "Hanya aslab yang bisa start game");
      }

      const room = rooms.get(kodeRoom);
      if (!room) return socket.emit("error", "Room tidak ditemukan");
      if (room.players.size === 0) return socket.emit("error", "Belum ada peserta");

      await db.sesiKuis.update({
        where: { id: room.sesiId },
        data: { status: "BERLANGSUNG", mulaiAt: new Date() },
      });

      room.status = "BERLANGSUNG";
      tampilSoal(io, kodeRoom, room);
    });

    socket.on("submit_answer", ({ kodeRoom, jawaban, waktuJawab }: {
      kodeRoom: string;
      jawaban: string;
      waktuJawab: number;
    }) => {
      const room = rooms.get(kodeRoom);
      if (!room || room.status !== "BERLANGSUNG") return;

      const player = room.players.get(socket.data.userId);
      if (!player || player.sudahJawab) return;

      const soalAktif = room.soalList[room.soalKe];
      const benar = jawaban === soalAktif.jawabanBenar;

      // hitung poin
      const durasi = 20;
      const poin = benar
        ? Math.round(soalAktif.poin * (1 - waktuJawab / (durasi * 2)))
        : 0;

      player.sudahJawab = true;
      player.skor += poin;

      // simpan jawaban sementara di memory
      if (!socket.data.jawaban) socket.data.jawaban = [];
      socket.data.jawaban.push({
        soalId: soalAktif.id,
        jawaban,
        benar,
        poinDapat: poin,
        waktuJawab,
      });

      // feedback ke player
      socket.emit("answer_result", {
        benar,
        poinDapat: poin,
        jawabanBenar: soalAktif.jawabanBenar,
        penjelasan: soalAktif.penjelasan,
      });

      const semuaSudahJawab = [...room.players.values()].every((p) => p.sudahJawab);
      if (semuaSudahJawab && room.timer) {
        clearTimeout(room.timer);
        nextSoalAtauSelesai(io, kodeRoom, room);
      }
    });

    socket.on("disconnect", () => {
      const kodeRoom = socket.data.kodeRoom;
      if (!kodeRoom) return;

      const room = rooms.get(kodeRoom);
      if (!room) return;

      room.players.delete(socket.data.userId);
      io.to(kodeRoom).emit("players_update", getLeaderboard(room));
      console.log(`[Socket] ${socket.id} disconnect dari ${kodeRoom}`);
    });
  });

  return io;
}

function tampilSoal(io: Server, kodeRoom: string, room: RoomState) {
  const soal = room.soalList[room.soalKe];

  room.players.forEach((p) => (p.sudahJawab = false));

  io.to(kodeRoom).emit("question_start", {
    soalKe: room.soalKe + 1,
    totalSoal: room.soalList.length,
    pertanyaan: soal.pertanyaan,
    pilihan: soal.pilihan,
    durasiDetik: 20,
  });

  room.timer = setTimeout(() => {
    nextSoalAtauSelesai(io, kodeRoom, room);
  }, 20 * 1000);
}

async function nextSoalAtauSelesai(io: Server, kodeRoom: string, room: RoomState) {
  io.to(kodeRoom).emit("question_end", {
    leaderboard: getLeaderboard(room),
  });

  room.soalKe++;

  if (room.soalKe < room.soalList.length) {
    setTimeout(() => tampilSoal(io, kodeRoom, room), 3000);
  } else {
    room.status = "SELESAI";
    const leaderboard = getLeaderboard(room);

    io.to(kodeRoom).emit("game_over", { leaderboard });

    await simpanHasil(room);

    await db.sesiKuis.update({
      where: { id: room.sesiId },
      data: { status: "SELESAI", selesaiAt: new Date() },
    });

    rooms.delete(kodeRoom);
    console.log(`[Socket] Game selesai — room ${kodeRoom} dihapus`);
  }
}

function getLeaderboard(room: RoomState) {
  return [...room.players.values()]
    .sort((a, b) => b.skor - a.skor)
    .map((p, index) => ({
      rank: index + 1,
      userId: p.userId,
      nama: p.nama,
      skor: p.skor,
    }));
}

async function simpanHasil(room: RoomState) {
  const leaderboard = getLeaderboard(room);

  for (const player of leaderboard) {
    await db.hasilSesi.create({
      data: {
        sesiId: room.sesiId,
        userId: player.userId,
        skorTotal: player.skor,
        rank: player.rank,
      },
    });
  }

  console.log(`[Socket] Hasil ${leaderboard.length} player tersimpan`);
}