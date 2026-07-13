-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ASLAB', 'MAHASISWA');

-- CreateEnum
CREATE TYPE "StatusKuis" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "StatusSesi" AS ENUM ('LOBBY', 'BERLANGSUNG', 'SELESAI');

-- CreateEnum
CREATE TYPE "TipeFile" AS ENUM ('PDF', 'PPT');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'MAHASISWA',
    "avatar_url" TEXT,
    "avatar_cld_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi" (
    "id" TEXT NOT NULL,
    "uploader_id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_cld_id" TEXT NOT NULL,
    "tipe_file" "TipeFile" NOT NULL,
    "ai_processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kuis" (
    "id" TEXT NOT NULL,
    "materi_id" TEXT NOT NULL,
    "creator_id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "durasi_detik" INTEGER NOT NULL DEFAULT 20,
    "status" "StatusKuis" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kuis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soal" (
    "id" TEXT NOT NULL,
    "kuis_id" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "pilihan" JSONB NOT NULL,
    "jawaban_benar" TEXT NOT NULL,
    "penjelasan" TEXT,
    "poin" INTEGER NOT NULL DEFAULT 100,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "soal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesi_kuis" (
    "id" TEXT NOT NULL,
    "kuis_id" TEXT NOT NULL,
    "kode_room" TEXT NOT NULL,
    "status" "StatusSesi" NOT NULL DEFAULT 'LOBBY',
    "soal_ke" INTEGER NOT NULL DEFAULT 0,
    "mulai_at" TIMESTAMP(3),
    "selesai_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesi_kuis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hasil_sesi" (
    "id" TEXT NOT NULL,
    "sesi_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "skor_total" INTEGER NOT NULL DEFAULT 0,
    "rank" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hasil_sesi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jawaban_soal" (
    "id" TEXT NOT NULL,
    "hasil_sesi_id" TEXT NOT NULL,
    "soal_id" TEXT NOT NULL,
    "jawaban" TEXT NOT NULL,
    "benar" BOOLEAN NOT NULL,
    "poin_dapat" INTEGER NOT NULL,
    "waktu_jawab" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jawaban_soal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "refresh_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "sesi_kuis_kode_room_key" ON "sesi_kuis"("kode_room");

-- CreateIndex
CREATE UNIQUE INDEX "hasil_sesi_sesi_id_user_id_key" ON "hasil_sesi"("sesi_id", "user_id");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_uploader_id_fkey" FOREIGN KEY ("uploader_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis" ADD CONSTRAINT "kuis_materi_id_fkey" FOREIGN KEY ("materi_id") REFERENCES "materi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis" ADD CONSTRAINT "kuis_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soal" ADD CONSTRAINT "soal_kuis_id_fkey" FOREIGN KEY ("kuis_id") REFERENCES "kuis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_kuis" ADD CONSTRAINT "sesi_kuis_kuis_id_fkey" FOREIGN KEY ("kuis_id") REFERENCES "kuis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hasil_sesi" ADD CONSTRAINT "hasil_sesi_sesi_id_fkey" FOREIGN KEY ("sesi_id") REFERENCES "sesi_kuis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hasil_sesi" ADD CONSTRAINT "hasil_sesi_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jawaban_soal" ADD CONSTRAINT "jawaban_soal_hasil_sesi_id_fkey" FOREIGN KEY ("hasil_sesi_id") REFERENCES "hasil_sesi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jawaban_soal" ADD CONSTRAINT "jawaban_soal_soal_id_fkey" FOREIGN KEY ("soal_id") REFERENCES "soal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
