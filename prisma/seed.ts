import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("Seeding...\n");

  const aslab = await db.user.upsert({
    where: { email: "aslab@mail.com" },
    update: {},
    create: {
      nama: "Aslab Praktikum",
      email: "aslab@mail.com",
      passwordHash: await bcrypt.hash("aslab123", 10),
      role: Role.ASLAB,
    },
  });

  const mhs1 = await db.user.upsert({
    where: { email: "khusnul@mail.com" },
    update: {},
    create: {
      nama: "Khusnul Uswatun",
      email: "khusnul@mail.com",
      passwordHash: await bcrypt.hash("khusnul123", 10),
      role: Role.MAHASISWA,
    },
  });

  console.log("Seed selesai:");
  console.log("aslab@mail.com / aslab123  (ASLAB)");
  console.log("khusnul@mail.com  / mhs123    (MAHASISWA)");
}

main()
  .catch((e) => {
    console.error("Seed gagal:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());