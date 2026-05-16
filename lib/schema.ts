import { z } from "zod";

export const itemSchema = z.object({
  name: z.string().min(1, "Name is required"),
  quantity: z.number().min(1).default(1),
  category: z.string().min(1).default("General"),
  notes: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  status: z.enum(["already_have", "need_to_buy", "packed", "optional", "missing_essentials"]).default("need_to_buy"),
  weight: z.number().optional(),
});

export type ItemFormData = z.infer<typeof itemSchema>;
