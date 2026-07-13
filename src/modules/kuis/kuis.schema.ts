import { z } from "zod";

export const createKuisSchema = z.object({
  materiId: z.string().uuid("materiId harus UUID valid"),
  judul: z.string().min(3, "Judul minimal 3 karakter"),
  durasiDetik: z.number().min(10).max(60).default(20),
});

export const updateKuisSchema = z.object({
  judul: z.string().min(3).optional(),
  durasiDetik: z.number().min(10).max(60).optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

export const updateSoalSchema = z.object({
  pertanyaan: z.string().min(5).optional(),
  pilihan: z.array(z.object({
    key: z.enum(["A", "B", "C", "D"]),
    teks: z.string().min(1),
  })).length(4).optional(),
  jawabanBenar: z.enum(["A", "B", "C", "D"]).optional(),
  penjelasan: z.string().optional(),
  poin: z.number().min(10).max(1000).optional(),
});

export type CreateKuisInput = z.infer<typeof createKuisSchema>;
export type UpdateKuisInput = z.infer<typeof updateKuisSchema>;
export type UpdateSoalInput = z.infer<typeof updateSoalSchema>;