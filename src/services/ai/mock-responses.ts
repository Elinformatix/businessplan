import type { BriefingData } from '../../schemas/briefing.schema.js';
import type { BusinessPlan, ExecutiveSummary, MarketAnalysis, Strategy, FinancialPlan } from '../../schemas/plan.schema.js';

export const generateMockExecutiveSummary = (briefing: BriefingData): ExecutiveSummary => ({
  overview: `${briefing.businessName} is a ${briefing.industry} company focused on ${briefing.targetMarket}. ${briefing.uniqueValueProposition || 'We provide innovative solutions to meet market demands.'} This business plan outlines our strategy for achieving sustainable growth and market leadership over the next ${briefing.timeHorizon}.`,
  missionStatement: `To revolutionize the ${briefing.industry} industry by delivering exceptional value to ${briefing.targetMarket} through innovation, quality, and customer-centric solutions.`,
  keysToSuccess: [
    'Strong market positioning and brand recognition',
    'Efficient operations and cost management',
    'Customer satisfaction and retention',
    'Strategic partnerships and alliances',
    'Continuous innovation and adaptation',
  ],
  financialHighlights: `Projected to reach profitability within 18-24 months with revenue growth of 40-60% annually. ${briefing.fundingRequirements ? `Seeking $${briefing.fundingRequirements.toLocaleString()} in funding to accelerate growth.` : 'Self-funded with strong unit economics.'}`,
});

export const generateMockMarketAnalysis = (briefing: BriefingData): MarketAnalysis => ({
  industryOverview: `The ${briefing.industry} industry is experiencing significant growth and transformation. With increasing demand from ${briefing.targetMarket}, there are substantial opportunities for innovative companies to capture market share. The industry is characterized by evolving customer expectations, technological advancement, and increasing competition.`,
  targetMarketSegments: [
    {
      segment: 'Primary Target',
      size: '$500M - $1B annually',
      characteristics: `Core customers in ${briefing.targetMarket} who value quality and innovation. Typically early adopters with purchasing power.`,
    },
    {
      segment: 'Secondary Target',
      size: '$200M - $500M annually',
      characteristics: 'Adjacent market segments that share similar needs and can benefit from our solutions.',
    },
  ],
  marketTrends: [
    'Digital transformation accelerating across the industry',
    'Growing demand for sustainable and ethical business practices',
    'Shift towards personalized customer experiences',
    'Increased focus on data-driven decision making',
    'Rising importance of omnichannel presence',
  ],
  competitiveAnalysis: {
    directCompetitors: [
      'Established Player A - market leader with 30% share',
      'Growing Startup B - well-funded competitor with innovative approach',
      'Traditional Company C - legacy provider with loyal customer base',
    ],
    competitiveAdvantages: briefing.competitiveAdvantages || [
      'Superior product quality and features',
      'Better customer service and support',
      'More competitive pricing structure',
      'Faster time to market and agility',
    ],
    marketGaps: [
      'Lack of modern, user-friendly solutions',
      'Poor customer support in existing offerings',
      'Limited customization options',
      'High switching costs deterring customer movement',
    ],
  },
  swotAnalysis: {
    strengths: [
      'Innovative product/service offering',
      'Experienced management team',
      'Strong value proposition',
      'Scalable business model',
    ],
    weaknesses: [
      'Limited brand recognition as new entrant',
      'Smaller resource base compared to established competitors',
      'Need to build customer trust',
    ],
    opportunities: [
      'Rapidly growing market demand',
      'Emerging technologies enabling new solutions',
      'Potential for strategic partnerships',
      'Geographic expansion possibilities',
    ],
    threats: [
      'Intense competition from established players',
      'Potential market saturation',
      'Economic downturns affecting customer spending',
      'Rapid technological changes requiring constant adaptation',
    ],
  },
});

export const generateMockStrategy = (briefing: BriefingData): Strategy => ({
  businessModel: briefing.businessModel || `${briefing.businessName} operates on a ${briefing.industry} business model, focusing on delivering value to ${briefing.targetMarket}. We generate revenue through multiple channels while maintaining operational efficiency and scalability.`,
  revenueStreams: [
    {
      stream: 'Primary Product/Service Sales',
      description: 'Core revenue from main product or service offerings with recurring or transactional model',
    },
    {
      stream: 'Premium Tier Subscriptions',
      description: 'Additional revenue from premium features and enhanced service levels',
    },
    {
      stream: 'Consulting and Professional Services',
      description: 'High-margin revenue from expert consulting and implementation services',
    },
  ],
  marketingStrategy: {
    positioningStatement: `For ${briefing.targetMarket} who need ${briefing.uniqueValueProposition || 'reliable solutions'}, ${briefing.businessName} is the ${briefing.industry} provider that delivers exceptional value through innovation and customer focus.`,
    channels: [
      'Digital marketing (SEO, SEM, social media)',
      'Content marketing and thought leadership',
      'Strategic partnerships and referral programs',
      'Direct sales and business development',
      'Industry events and trade shows',
    ],
    customerAcquisition: 'Multi-channel approach focusing on inbound marketing, strategic partnerships, and direct outreach to high-value prospects. Target customer acquisition cost (CAC) of $500-1000 with lifetime value (LTV) of $5000-10000.',
  },
  operationsStrategy: 'Build a lean, scalable operation leveraging technology and automation where possible. Focus on core competencies while outsourcing non-critical functions. Implement agile methodologies for rapid iteration and improvement. Maintain quality control and customer satisfaction as top priorities.',
  milestones: [
    {
      milestone: 'Product/Service Launch',
      timeframe: 'Month 1-3',
      description: 'Complete development and launch initial offering to early adopters',
    },
    {
      milestone: 'First 100 Customers',
      timeframe: 'Month 4-6',
      description: 'Achieve product-market fit and establish initial customer base',
    },
    {
      milestone: 'Break-Even Point',
      timeframe: 'Month 12-18',
      description: 'Reach operational break-even with positive unit economics',
    },
    {
      milestone: 'Market Expansion',
      timeframe: 'Month 18-24',
      description: 'Expand to new market segments or geographic regions',
    },
    {
      milestone: 'Scale Operations',
      timeframe: 'Month 24-36',
      description: 'Build team, optimize processes, and scale to significant market share',
    },
  ],
});

export const generateMockFinancialPlan = (briefing: BriefingData): FinancialPlan => {
  const fundingAmount = briefing.fundingRequirements || 250000;
  const yearMultiplier = briefing.timeHorizon === '1-year' ? 1 : briefing.timeHorizon === '3-year' ? 3 : 5;

  return {
    startupCosts: {
      total: fundingAmount,
      breakdown: [
        { category: 'Product Development', amount: Math.round(fundingAmount * 0.3) },
        { category: 'Marketing and Sales', amount: Math.round(fundingAmount * 0.25) },
        { category: 'Operations and Infrastructure', amount: Math.round(fundingAmount * 0.2) },
        { category: 'Team and HR', amount: Math.round(fundingAmount * 0.15) },
        { category: 'Legal and Administrative', amount: Math.round(fundingAmount * 0.1) },
      ],
    },
    revenueProjections: Array.from({ length: yearMultiplier }, (_, i) => ({
      year: i + 1,
      revenue: Math.round(fundingAmount * (i + 1) * 1.5 * (1 + i * 0.5)),
      assumptions: `Year ${i + 1}: ${20 + i * 15}% market penetration with average transaction value of $${500 + i * 250}`,
    })),
    expenseProjections: Array.from({ length: yearMultiplier }, (_, i) => ({
      year: i + 1,
      expenses: Math.round(fundingAmount * (i + 1) * 1.2 * (1 + i * 0.3)),
      breakdown: `Personnel (40%), Marketing (25%), Operations (20%), Technology (10%), Admin (5%)`,
    })),
    profitability: {
      breakEvenPoint: 'Month 18 - when monthly revenue exceeds $50,000 and covers all operating expenses',
      projectedProfit: Array.from({ length: yearMultiplier }, (_, i) => ({
        year: i + 1,
        profit: i === 0 ? -Math.round(fundingAmount * 0.3) : Math.round(fundingAmount * (i * 0.4)),
      })),
    },
    fundingRequirements: briefing.fundingRequirements ? {
      amount: briefing.fundingRequirements,
      useOfFunds: [
        { purpose: 'Product Development and Launch', amount: Math.round(briefing.fundingRequirements * 0.3) },
        { purpose: 'Marketing and Customer Acquisition', amount: Math.round(briefing.fundingRequirements * 0.3) },
        { purpose: 'Team Building', amount: Math.round(briefing.fundingRequirements * 0.2) },
        { purpose: 'Working Capital and Operations', amount: Math.round(briefing.fundingRequirements * 0.2) },
      ],
      exitStrategy: 'Target acquisition by strategic buyer or IPO within 5-7 years with projected valuation of $50-100M based on revenue multiples of 5-10x.',
    } : undefined,
  };
};

export const generateMockBusinessPlan = (briefing: BriefingData): BusinessPlan => ({
  executiveSummary: generateMockExecutiveSummary(briefing),
  marketAnalysis: generateMockMarketAnalysis(briefing),
  strategy: generateMockStrategy(briefing),
  financialPlan: generateMockFinancialPlan(briefing),
  generatedAt: new Date().toISOString(),
  metadata: {
    model: 'mock-development-mode',
    version: '1.0.0',
  },
});
