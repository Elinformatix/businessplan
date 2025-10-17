import { z } from 'zod';

export const executiveSummarySchema = z.object({
  overview: z.string(),
  missionStatement: z.string(),
  keysToSuccess: z.array(z.string()),
  financialHighlights: z.string(),
});

export const marketAnalysisSchema = z.object({
  industryOverview: z.string(),
  targetMarketSegments: z.array(z.object({
    segment: z.string(),
    size: z.string(),
    characteristics: z.string(),
  })),
  marketTrends: z.array(z.string()),
  competitiveAnalysis: z.object({
    directCompetitors: z.array(z.string()),
    competitiveAdvantages: z.array(z.string()),
    marketGaps: z.array(z.string()),
  }),
  swotAnalysis: z.object({
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    opportunities: z.array(z.string()),
    threats: z.array(z.string()),
  }),
});

export const strategySchema = z.object({
  businessModel: z.string(),
  revenueStreams: z.array(z.object({
    stream: z.string(),
    description: z.string(),
  })),
  marketingStrategy: z.object({
    positioningStatement: z.string(),
    channels: z.array(z.string()),
    customerAcquisition: z.string(),
  }),
  operationsStrategy: z.string(),
  milestones: z.array(z.object({
    milestone: z.string(),
    timeframe: z.string(),
    description: z.string(),
  })),
});

export const financialPlanSchema = z.object({
  startupCosts: z.object({
    total: z.number(),
    breakdown: z.array(z.object({
      category: z.string(),
      amount: z.number(),
    })),
  }),
  revenueProjections: z.array(z.object({
    year: z.number(),
    revenue: z.number(),
    assumptions: z.string(),
  })),
  expenseProjections: z.array(z.object({
    year: z.number(),
    expenses: z.number(),
    breakdown: z.string(),
  })),
  profitability: z.object({
    breakEvenPoint: z.string(),
    projectedProfit: z.array(z.object({
      year: z.number(),
      profit: z.number(),
    })),
  }),
  fundingRequirements: z.object({
    amount: z.number(),
    useOfFunds: z.array(z.object({
      purpose: z.string(),
      amount: z.number(),
    })),
    exitStrategy: z.string(),
  }).optional(),
});

export const businessPlanSchema = z.object({
  executiveSummary: executiveSummarySchema,
  marketAnalysis: marketAnalysisSchema,
  strategy: strategySchema,
  financialPlan: financialPlanSchema,
  generatedAt: z.string().datetime(),
  metadata: z.object({
    model: z.string(),
    version: z.string(),
  }),
});

export type ExecutiveSummary = z.infer<typeof executiveSummarySchema>;
export type MarketAnalysis = z.infer<typeof marketAnalysisSchema>;
export type Strategy = z.infer<typeof strategySchema>;
export type FinancialPlan = z.infer<typeof financialPlanSchema>;
export type BusinessPlan = z.infer<typeof businessPlanSchema>;

export type PlanSection = 'executiveSummary' | 'marketAnalysis' | 'strategy' | 'financialPlan';
