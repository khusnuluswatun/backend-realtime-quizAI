import { z } from "zod";

export const createSesiSchema = z.object({
  kuisId: z.string().uuid("kuisId harus UUID valid"),
});

export type CreateSesiInput = z.infer<typeof createSesiSchema>;