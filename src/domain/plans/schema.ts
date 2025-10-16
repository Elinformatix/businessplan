import { z } from 'zod';

const dateTimeSchema = z.coerce.date();
const nullableDateTimeSchema = dateTimeSchema.nullable();
const regenerationCountSchema = z.number().int().min(0);

export const planStatusSchema = z.enum(['draft', 'completed', 'archived']);
export type PlanStatus = z.infer<typeof planStatusSchema>;

export const sectionKeySchema = z.enum([
  'executive_summary',
  'market_analysis',
  'competitive_analysis',
  'business_model',
  'marketing_strategy',
  'operations_plan',
  'management_team',
  'financial_projections',
  'funding_requirements',
  'risk_analysis',
  'milestones',
  'appendix',
]);
export type SectionKey = z.infer<typeof sectionKeySchema>;

export const briefingMetadataSchema = z.object({
  source: z.string().optional(),
  model: z.string().optional(),
  temperature: z.number().optional(),
  confidence: z.number().min(0).max(1).optional(),
  tokens: z.number().int().min(0).optional(),
  additionalContext: z.record(z.any()).optional(),
});
export type BriefingMetadata = z.infer<typeof briefingMetadataSchema>;

export const businessPlanSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Plan title is required'),
  description: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  targetAudience: z.string().nullable().optional(),
  status: planStatusSchema.default('draft'),
  lastGeneratedAt: nullableDateTimeSchema.optional(),
  regenerationCount: regenerationCountSchema.default(0),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});
export type BusinessPlan = z.infer<typeof businessPlanSchema>;

export const createBusinessPlanSchema = businessPlanSchema.omit({
  id: true,
  regenerationCount: true,
  lastGeneratedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateBusinessPlanInput = z.infer<typeof createBusinessPlanSchema>;

export const updateBusinessPlanSchema = createBusinessPlanSchema.partial();
export type UpdateBusinessPlanInput = z.infer<typeof updateBusinessPlanSchema>;

export const planSectionSchema = z.object({
  id: z.string(),
  planId: z.string(),
  key: z.string().min(1, 'Section key is required'),
  title: z.string().min(1, 'Section title is required'),
  summary: z.string().nullable().optional(),
  content: z.string().nullable().optional(),
  position: z.number().int().min(0).default(0),
  isLocked: z.boolean().default(false),
  lastGeneratedAt: nullableDateTimeSchema.optional(),
  regenerationCount: regenerationCountSchema.default(0),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});
export type PlanSection = z.infer<typeof planSectionSchema>;

export const createPlanSectionSchema = planSectionSchema.omit({
  id: true,
  planId: true,
  regenerationCount: true,
  lastGeneratedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type CreatePlanSectionInput = z.infer<typeof createPlanSectionSchema>;

export const updatePlanSectionSchema = createPlanSectionSchema.partial();
export type UpdatePlanSectionInput = z.infer<typeof updatePlanSectionSchema>;

export const storedBriefingSchema = z.object({
  id: z.string(),
  planId: z.string(),
  sectionId: z.string().nullable().optional(),
  label: z.string().min(1, 'Label is required'),
  prompt: z.string().min(1, 'Prompt is required'),
  response: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  metadata: z.string().nullable().optional(),
  lastRegeneratedAt: nullableDateTimeSchema.optional(),
  regenerationCount: regenerationCountSchema.default(0),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});
export type StoredBriefing = z.infer<typeof storedBriefingSchema>;

export const createStoredBriefingSchema = storedBriefingSchema.omit({
  id: true,
  planId: true,
  regenerationCount: true,
  lastRegeneratedAt: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateStoredBriefingInput = z.infer<typeof createStoredBriefingSchema>;

export const updateStoredBriefingSchema = createStoredBriefingSchema.partial();
export type UpdateStoredBriefingInput = z.infer<typeof updateStoredBriefingSchema>;

export const businessPlanWithRelationsSchema = businessPlanSchema.extend({
  sections: z.array(planSectionSchema).optional(),
  briefings: z.array(storedBriefingSchema).optional(),
});
export type BusinessPlanWithRelations = z.infer<typeof businessPlanWithRelationsSchema>;

export const regenerateSectionRequestSchema = z.object({
  sectionId: z.string(),
  prompt: z.string().optional(),
  preserveContent: z.boolean().default(false),
});
export type RegenerateSectionRequest = z.infer<typeof regenerateSectionRequestSchema>;

export const regeneratePlanRequestSchema = z.object({
  planId: z.string(),
  sectionKeys: z.array(sectionKeySchema).optional(),
  regenerateAll: z.boolean().default(false),
});
export type RegeneratePlanRequest = z.infer<typeof regeneratePlanRequestSchema>;
