import { z } from "zod";

export type PlanSectionDefinition = {
  key: string;
  heading: string;
  prompt: string;
};

export const planSectionSchema = z.object({
  id: z.string(),
  key: z.string(),
  heading: z.string(),
  content: z.string(),
  order: z.number().int().nonnegative(),
  metadata: z.record(z.any()).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type PlanSection = z.infer<typeof planSectionSchema>;

export const businessPlanSchema = z.object({
  id: z.string(),
  title: z.string(),
  briefing: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  sections: z.array(planSectionSchema),
});

export type BusinessPlan = z.infer<typeof businessPlanSchema>;

export const planListItemSchema = businessPlanSchema.pick({
  id: true,
  title: true,
  createdAt: true,
  updatedAt: true,
});

export type PlanListItem = z.infer<typeof planListItemSchema>;
