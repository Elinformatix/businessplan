import type { BriefingData } from '../../schemas/briefing.schema.js';
import type { BusinessPlan, PlanSection } from '../../schemas/plan.schema.js';

export const SYSTEM_PROMPT = `You are an expert business plan consultant with decades of experience in strategic planning, market analysis, and financial forecasting. Your role is to create comprehensive, actionable business plans based on client briefings.

When generating business plans:
- Be specific and data-driven where possible
- Provide realistic and achievable projections
- Consider industry best practices and current market conditions
- Structure responses according to the provided JSON schema
- Ensure all sections are cohesive and reference each other appropriately`;

export const generateFullPlanPrompt = (briefing: BriefingData): string => {
  return `Create a comprehensive business plan for the following business:

Business Name: ${briefing.businessName}
Industry: ${briefing.industry}
Target Market: ${briefing.targetMarket}
${briefing.businessModel ? `Business Model: ${briefing.businessModel}` : ''}
${briefing.uniqueValueProposition ? `Unique Value Proposition: ${briefing.uniqueValueProposition}` : ''}
${briefing.competitiveAdvantages && briefing.competitiveAdvantages.length > 0 ? `Competitive Advantages: ${briefing.competitiveAdvantages.join(', ')}` : ''}
${briefing.fundingRequirements ? `Funding Requirements: $${briefing.fundingRequirements.toLocaleString()}` : ''}
Time Horizon: ${briefing.timeHorizon}
${briefing.additionalContext ? `Additional Context: ${briefing.additionalContext}` : ''}

Generate a complete business plan with the following sections:
1. Executive Summary (overview, mission statement, keys to success, financial highlights)
2. Market Analysis (industry overview, target market segments, market trends, competitive analysis, SWOT analysis)
3. Strategy (business model, revenue streams, marketing strategy, operations strategy, milestones)
4. Financial Plan (startup costs, revenue projections, expense projections, profitability, funding requirements)

Respond with a valid JSON object matching this structure exactly.`;
};

export const generateSectionPrompt = (
  section: PlanSection,
  briefing: BriefingData,
  existingPlan?: Partial<BusinessPlan>
): string => {
  const baseContext = `Business Name: ${briefing.businessName}
Industry: ${briefing.industry}
Target Market: ${briefing.targetMarket}
${briefing.businessModel ? `Business Model: ${briefing.businessModel}` : ''}
${briefing.uniqueValueProposition ? `Unique Value Proposition: ${briefing.uniqueValueProposition}` : ''}`;

  const sectionInstructions: Record<PlanSection, string> = {
    executiveSummary: `Generate an Executive Summary section with:
- A compelling overview of the business
- A clear mission statement
- 3-5 keys to success
- Financial highlights summary

${existingPlan?.marketAnalysis || existingPlan?.strategy || existingPlan?.financialPlan ? `Use the following existing plan sections for context:
${existingPlan.marketAnalysis ? `Market Analysis: ${JSON.stringify(existingPlan.marketAnalysis, null, 2)}` : ''}
${existingPlan.strategy ? `Strategy: ${JSON.stringify(existingPlan.strategy, null, 2)}` : ''}
${existingPlan.financialPlan ? `Financial Plan: ${JSON.stringify(existingPlan.financialPlan, null, 2)}` : ''}` : ''}`,

    marketAnalysis: `Generate a Market Analysis section with:
- Comprehensive industry overview
- 2-4 target market segments with size and characteristics
- Current market trends (3-5 key trends)
- Competitive analysis including direct competitors and competitive advantages
- Complete SWOT analysis

${existingPlan?.executiveSummary ? `Consider the executive summary: ${JSON.stringify(existingPlan.executiveSummary, null, 2)}` : ''}`,

    strategy: `Generate a Strategy section with:
- Detailed business model description
- Multiple revenue streams with descriptions
- Marketing strategy (positioning, channels, customer acquisition)
- Operations strategy
- 5-7 key milestones with timeframes

${existingPlan?.marketAnalysis ? `Use this market analysis for context: ${JSON.stringify(existingPlan.marketAnalysis, null, 2)}` : ''}`,

    financialPlan: `Generate a Financial Plan section with:
- Startup costs breakdown
- Revenue projections for ${briefing.timeHorizon}
- Expense projections
- Profitability analysis and break-even point
${briefing.fundingRequirements ? `- Funding requirements for $${briefing.fundingRequirements.toLocaleString()} with use of funds` : ''}

${existingPlan?.strategy ? `Base projections on this strategy: ${JSON.stringify(existingPlan.strategy, null, 2)}` : ''}`,
  };

  return `${baseContext}

${sectionInstructions[section]}

Respond with a valid JSON object for the ${section} section only, matching the required schema structure.`;
};

export const RESPONSE_FORMAT_INSTRUCTION = `
CRITICAL: You must respond with ONLY valid JSON. Do not include any markdown formatting, code blocks, or explanatory text.
The JSON must be parseable and match the expected schema exactly.`;
