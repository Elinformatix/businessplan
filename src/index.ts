import { logger } from './utils/logger.js';
import { env, isOpenAIConfigured } from './config/env.js';

logger.info('Starting AI Service Integration');
logger.info('Environment Configuration', {
  nodeEnv: env.NODE_ENV,
  openaiConfigured: isOpenAIConfigured(),
  model: env.OPENAI_MODEL,
  temperature: env.OPENAI_TEMPERATURE,
  maxTokens: env.OPENAI_MAX_TOKENS,
  timeoutMs: env.OPENAI_TIMEOUT_MS,
});

if (!isOpenAIConfigured()) {
  logger.warn('⚠️  OpenAI API key not configured');
  logger.warn('⚠️  The service will use mock responses for development/testing');
  logger.warn('⚠️  To use real AI generation, set OPENAI_API_KEY in your .env file');
}

export { appRouter, type AppRouter } from './trpc/router.js';
export { planGeneratorService } from './services/ai/plan-generator.js';
export { briefingDataSchema, type BriefingData } from './schemas/briefing.schema.js';
export { 
  businessPlanSchema,
  executiveSummarySchema,
  marketAnalysisSchema,
  strategySchema,
  financialPlanSchema,
  type BusinessPlan,
  type ExecutiveSummary,
  type MarketAnalysis,
  type Strategy,
  type FinancialPlan,
  type PlanSection,
} from './schemas/plan.schema.js';

logger.info('AI Service Integration initialized successfully');
logger.info('Available exports: appRouter, planGeneratorService, schemas, and types');
