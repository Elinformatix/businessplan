import { appRouter } from '../src/trpc/router.js';
import { logger } from '../src/utils/logger.js';

async function main() {
  logger.info('=== tRPC Usage Example ===');

  const caller = appRouter.createCaller({});

  try {
    logger.info('Health check...');
    const health = await caller.healthCheck();
    logger.info('Health check result:', health);

    logger.info('\nGenerating business plan via tRPC...');
    const plan = await caller.generatePlan({
      businessName: 'EcoShop',
      industry: 'E-commerce',
      targetMarket: 'Environmentally conscious consumers',
      businessModel: 'Online marketplace for sustainable products',
      uniqueValueProposition: 'Curated selection of verified eco-friendly products',
      competitiveAdvantages: ['Rigorous sustainability verification', 'Carbon-neutral shipping'],
      fundingRequirements: 300000,
      timeHorizon: '3-year',
    });

    logger.info('Business plan generated via tRPC!');
    logger.info(`Business: ${plan.executiveSummary.missionStatement}`);
    logger.info(`Market segments: ${plan.marketAnalysis.targetMarketSegments.length}`);
    logger.info(`Revenue streams: ${plan.strategy.revenueStreams.length}`);
    logger.info(`Milestones: ${plan.strategy.milestones.length}`);

    logger.info('\nRegenerating strategy section via tRPC...');
    const updatedStrategy = await caller.regenerateSection({
      section: 'strategy',
      briefing: {
        businessName: 'EcoShop',
        industry: 'E-commerce',
        targetMarket: 'Environmentally conscious consumers',
        timeHorizon: '3-year',
      },
      existingPlan: plan,
    });

    logger.info('Strategy section regenerated via tRPC!');
    logger.info(`Business model: ${updatedStrategy.businessModel.substring(0, 100)}...`);
  } catch (error) {
    logger.error('Error in tRPC example:', error);
    throw error;
  }
}

main().catch((error) => {
  logger.error('Unhandled error:', error);
  process.exit(1);
});
