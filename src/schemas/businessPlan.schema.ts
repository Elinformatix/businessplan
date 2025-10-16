import { z } from 'zod';

export const PlanStatusSchema = z.enum(['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED']);

export const CreateBriefingAndPlanInputSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  briefing: z.string().min(10, 'Briefing must be at least 10 characters'),
  generateSections: z.boolean().optional().default(false),
});

export const ListPlansInputSchema = z.object({
  status: PlanStatusSchema.optional(),
  limit: z.number().min(1).max(100).optional().default(10),
  offset: z.number().min(0).optional().default(0),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const GetPlanDetailInputSchema = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
});

export const UpdateSectionInputSchema = z.object({
  sectionId: z.string().min(1, 'Section ID is required'),
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
  sectionType: z.string().optional(),
  metadata: z.string().optional(),
});

export const RegenerateSectionInputSchema = z.object({
  sectionId: z.string().min(1, 'Section ID is required'),
  prompt: z.string().optional(),
  temperature: z.number().min(0).max(2).optional().default(0.7),
});

export const SaveManualEditsInputSchema = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
  sectionId: z.string().min(1, 'Section ID is required'),
  content: z.string().min(1, 'Content is required'),
});

export const PlanSectionSchema = z.object({
  id: z.string(),
  planId: z.string(),
  title: z.string(),
  content: z.string(),
  version: z.number(),
  order: z.number(),
  sectionType: z.string(),
  metadata: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const BusinessPlanSchema = z.object({
  id: z.string(),
  title: z.string(),
  briefing: z.string(),
  status: z.string().refine((val) => ['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'].includes(val), {
    message: 'Invalid status value',
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const BusinessPlanWithSectionsSchema = BusinessPlanSchema.extend({
  sections: z.array(PlanSectionSchema),
});

export const ListPlansOutputSchema = z.object({
  plans: z.array(BusinessPlanSchema),
  total: z.number(),
  hasMore: z.boolean(),
});

export type CreateBriefingAndPlanInput = z.infer<typeof CreateBriefingAndPlanInputSchema>;
export type ListPlansInput = z.infer<typeof ListPlansInputSchema>;
export type GetPlanDetailInput = z.infer<typeof GetPlanDetailInputSchema>;
export type UpdateSectionInput = z.infer<typeof UpdateSectionInputSchema>;
export type RegenerateSectionInput = z.infer<typeof RegenerateSectionInputSchema>;
export type SaveManualEditsInput = z.infer<typeof SaveManualEditsInputSchema>;
export type PlanSection = z.infer<typeof PlanSectionSchema>;
export type BusinessPlan = z.infer<typeof BusinessPlanSchema>;
export type BusinessPlanWithSections = z.infer<typeof BusinessPlanWithSectionsSchema>;
export type ListPlansOutput = z.infer<typeof ListPlansOutputSchema>;
