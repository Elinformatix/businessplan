import { planGeneratorService } from '../src/services/ai/plan-generator.js';
import type { BriefingData } from '../src/schemas/briefing.schema.js';
import { logger } from '../src/utils/logger.js';

async function main() {
  logger.info('=== Basic Usage Example ===');

  const briefing: BriefingData = {
    businessName: 'TechStart Inc',
    industry: 'Software as a Service',
    targetMarket: 'Small to medium-sized businesses in the technology sector',
    businessModel: 'Subscription-based SaaS platform',
    uniqueValueProposition: 'AI-powered project management that adapts to team workflows',
    competitiveAdvantages: [
      'Advanced AI automation',
      'Intuitive user experience',
      'Competitive pricing',
      'Excellent customer support',
    ],
    fundingRequirements: 500000,
    timeHorizon: '3-year',
    additionalContext: 'Focus on remote and hybrid teams, integration with popular tools',
  };

  try {
    logger.info('Generating full business plan...');
    const plan = await planGeneratorService.generateFullPlan(briefing);

    logger.info('Business plan generated successfully!');
    logger.info(`Executive Summary: ${plan.executiveSummary.overview.substring(0, 100)}...`);
    logger.info(`Generated at: ${plan.generatedAt}`);
    logger.info(`Model used: ${plan.metadata.model}`);

    logger.info('\nRegenerating market analysis section...');
    const newMarketAnalysis = await planGeneratorService.regenerateSection(
      'marketAnalysis',
      briefing,
      plan
    );

    logger.info('Market analysis regenerated!');
    logger.info(`Industry overview: ${newMarketAnalysis.industryOverview.substring(0, 100)}...`);
  } catch (error) {
    logger.error('Error in example:', error);
    throw error;
  }
}

main().catch((error) => {
  logger.error('Unhandled error:', error);
  process.exit(1);
});
