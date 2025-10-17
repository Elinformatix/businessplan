import { briefingDataSchema } from '../src/schemas/briefing.schema.js';
import { businessPlanSchema } from '../src/schemas/plan.schema.js';

console.log('Testing schema validation...\n');

const validBriefing = {
  businessName: 'Test Corp',
  industry: 'Technology',
  targetMarket: 'Enterprise customers',
  timeHorizon: '3-year' as const,
};

try {
  const result = briefingDataSchema.parse(validBriefing);
  console.log('✓ Valid briefing data passed validation');
  console.log('  Business:', result.businessName);
  console.log('  Industry:', result.industry);
} catch (error) {
  console.error('✗ Valid briefing data failed validation:', error);
}

const invalidBriefing = {
  businessName: '',
  industry: 'Tech',
};

try {
  briefingDataSchema.parse(invalidBriefing);
  console.error('✗ Invalid briefing data passed validation (should have failed)');
} catch (error) {
  console.log('✓ Invalid briefing data correctly rejected');
}

const validPlan = {
  executiveSummary: {
    overview: 'Test overview',
    missionStatement: 'Test mission',
    keysToSuccess: ['Key 1', 'Key 2'],
    financialHighlights: 'Test highlights',
  },
  marketAnalysis: {
    industryOverview: 'Test industry',
    targetMarketSegments: [
      {
        segment: 'Segment 1',
        size: '$1M',
        characteristics: 'Test characteristics',
      },
    ],
    marketTrends: ['Trend 1'],
    competitiveAnalysis: {
      directCompetitors: ['Competitor 1'],
      competitiveAdvantages: ['Advantage 1'],
      marketGaps: ['Gap 1'],
    },
    swotAnalysis: {
      strengths: ['Strength 1'],
      weaknesses: ['Weakness 1'],
      opportunities: ['Opportunity 1'],
      threats: ['Threat 1'],
    },
  },
  strategy: {
    businessModel: 'Test model',
    revenueStreams: [
      {
        stream: 'Stream 1',
        description: 'Description 1',
      },
    ],
    marketingStrategy: {
      positioningStatement: 'Test positioning',
      channels: ['Channel 1'],
      customerAcquisition: 'Test acquisition',
    },
    operationsStrategy: 'Test operations',
    milestones: [
      {
        milestone: 'Milestone 1',
        timeframe: 'Q1 2024',
        description: 'Test description',
      },
    ],
  },
  financialPlan: {
    startupCosts: {
      total: 100000,
      breakdown: [
        {
          category: 'Development',
          amount: 50000,
        },
      ],
    },
    revenueProjections: [
      {
        year: 1,
        revenue: 100000,
        assumptions: 'Test assumptions',
      },
    ],
    expenseProjections: [
      {
        year: 1,
        expenses: 80000,
        breakdown: 'Test breakdown',
      },
    ],
    profitability: {
      breakEvenPoint: 'Month 12',
      projectedProfit: [
        {
          year: 1,
          profit: 20000,
        },
      ],
    },
  },
  generatedAt: new Date().toISOString(),
  metadata: {
    model: 'gpt-4o',
    version: '1.0.0',
  },
};

try {
  const result = businessPlanSchema.parse(validPlan);
  console.log('✓ Valid business plan passed validation');
  console.log('  Generated at:', result.generatedAt);
  console.log('  Model:', result.metadata.model);
} catch (error) {
  console.error('✗ Valid business plan failed validation:', error);
}

console.log('\n✓ All schema tests completed');
