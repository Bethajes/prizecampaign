import { z } from "zod";

export const CampaignStatus = z.enum([
  "DRAFT",
  "ACTIVE",
  "PAUSED",
  "ENDED",
  "CANCELLED",
]);
export type CampaignStatus = z.infer<typeof CampaignStatus>;

export const CreateCampaignSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z
    .string()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z.string().min(10).max(5000),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  entryPriceEtb: z.number().positive().optional(),
  maxParticipants: z.number().int().positive().optional(),
  eligibilityNotes: z.string().max(2000).optional(),
  universityIds: z.array(z.string().uuid()).optional(),
});

export type CreateCampaignInput = z.infer<typeof CreateCampaignSchema>;

export const CreatePrizeSchema = z.object({
  campaignId: z.string().uuid(),
  name: z.string().min(2).max(200),
  model: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  estimatedValueEtb: z.number().positive().optional(),
  imageUrls: z.array(z.string().url()).default([]),
  rank: z.number().int().min(1).default(1),
});

export type CreatePrizeInput = z.infer<typeof CreatePrizeSchema>;
