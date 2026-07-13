/*
  Warnings:

  - You are about to drop the column `file_cld_id` on the `materi` table. All the data in the column will be lost.
  - You are about to drop the column `file_url` on the `materi` table. All the data in the column will be lost.
  - You are about to drop the column `tipe_file` on the `materi` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "materi" DROP COLUMN "file_cld_id",
DROP COLUMN "file_url",
DROP COLUMN "tipe_file",
ADD COLUMN     "deskripsi" TEXT;

-- DropEnum
DROP TYPE "TipeFile";
