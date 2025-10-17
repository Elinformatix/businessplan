import { z } from 'zod';

export const briefingDataSchema = z.object({
  businessName: z.string().min(1, 'Business name is required'),
  industry: z.string().min(1, 'Industry is required'),
  targetMarket: z.string().min(1, 'Target market is required'),
  businessModel: z.string().optional(),
  uniqueValueProposition: z.string().optional(),
  competitiveAdvantages: z.array(z.string()).optional(),
  fundingRequirements: z.number().positive().optional(),
  timeHorizon: z.enum(['1-year', '3-year', '5-year']).default('3-year'),
  additionalContext: z.string().optional(),
});

export type BriefingData = z.infer<typeof briefingDataSchema>;
