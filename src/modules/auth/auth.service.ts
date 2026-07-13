import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "@/config/db";
import { env } from "@/config/env";
import { RegisterInput, LoginInput } from "./auth.schema";

export async function register(input: RegisterInput) {
  // cek email sudah dipakai belum
  const existing = await db.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    throw new Error("Email sudah terdaftar");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await db.user.create({
    data: {
      nama: input.nama,
      email: input.email,
      passwordHash,
      role: input.role,
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

export async function login(input: LoginInput) {
  const user = await db.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new Error("Email atau password salah");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new Error("Email atau password salah");
  }

  // generate JWT access token
  const accessToken = jwt.sign(
    { userId: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  // generate refresh token & simpan ke DB
  const refreshToken = jwt.sign(
    { userId: user.id },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );

  // hitung refresh token expired
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await db.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    },
  };
}

export async function refresh(token: string) {
  // verifikasi refresh token
  let payload: { userId: string };
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string };
  } catch {
    throw new Error("Refresh token tidak valid atau sudah expired");
  }

  const stored = await db.refreshToken.findUnique({
    where: { token },
  });
  if (!stored || stored.expiresAt < new Date()) {
    throw new Error("Refresh token tidak valid atau sudah expired");
  }

  // generate access token baru
  const user = await db.user.findUnique({
    where: { id: payload.userId },
  });
  if (!user) throw new Error("User tidak ditemukan");

  const accessToken = jwt.sign(
    { userId: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  return { accessToken };
}

export async function logout(token: string) {
  await db.refreshToken.deleteMany({
    where: { token },
  });
}