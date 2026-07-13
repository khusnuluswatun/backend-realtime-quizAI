import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("3000"),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  CLOUDINARY_FOLDER: z.string().default("lablearn"),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY wajib diisi"),
  AI_JUMLAH_SOAL: z.string().default("10"),
  MAX_FILE_SIZE_MB: z.string().default("20"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("\nENV tidak valid:\n");
  parsed.error.issues.forEach((i) => {
    console.error(`   • ${i.path.join(".")}: ${i.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;