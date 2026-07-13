import { z } from "zod";

export const createMateriSchema = z.object({
  judul: z.string().min(3, "Judul minimal 3 karakter"),
  deskripsi: z.string().optional(),
});

export const updateMateriSchema = z.object({
  judul: z.string().min(3, "Judul minimal 3 karakter").optional(),
  deskripsi: z.string().optional(),
});

export type CreateMateriInput = z.infer<typeof createMateriSchema>;
export type UpdateMateriInput = z.infer<typeof updateMateriSchema>;