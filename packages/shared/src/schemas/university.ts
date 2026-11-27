import { z } from "zod";

export const CreateUniversitySchema = z.object({
  name: z.string().min(3).max(200),
  shortName: z.string().min(1).max(20).optional(),
  city: z.string().min(2).max(100),
  region: z.string().min(2).max(100),
  website: z.string().url().optional(),
  logoUrl: z.string().url().optional(),
});

export type CreateUniversityInput = z.infer<typeof CreateUniversitySchema>;

export const UpdateUniversitySchema = CreateUniversitySchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type UpdateUniversityInput = z.infer<typeof UpdateUniversitySchema>;
