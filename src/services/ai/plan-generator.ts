import { z } from 'zod';
import type { BriefingData } from '../../schemas/briefing.schema.js';
import type { 
  BusinessPlan, 
  ExecutiveSummary, 
  MarketAnalysis, 
  Strategy, 
  FinancialPlan,
  PlanSection 
} from '../../schemas/plan.schema.js';
import {
  businessPlanSchema,
  executiveSummarySchema,
  marketAnalysisSchema,
  strategySchema,
  financialPlanSchema,
} from '../../schemas/plan.schema.js';
import { openAIClient } from './openai-client.js';
import { 
  SYSTEM_PROMPT, 
  generateFullPlanPrompt, 
  generateSectionPrompt,
  RESPONSE_FORMAT_INSTRUCTION 
} from '../prompts/templates.js';
import { 
  generateMockBusinessPlan,
  generateMockExecutiveSummary,
  generateMockMarketAnalysis,
  generateMockStrategy,
  generateMockFinancialPlan,
} from './mock-responses.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';

export class PlanGeneratorService {
  private async parseAndValidate<T>(
    jsonString: string,
    schema: z.ZodSchema<T>,
    sectionName: string
  ): Promise<T> {
    try {
      const parsed = JSON.parse(jsonString);
      return schema.parse(parsed);
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.error(`Validation error for ${sectionName}`, {
          errors: error.errors,
        });
        throw new Error(`Invalid ${sectionName} structure: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
      }
      if (error instanceof SyntaxError) {
        logger.error(`JSON parsing error for ${sectionName}`, { error });
        throw new Error(`Failed to parse ${sectionName} response: Invalid JSON`);
      }
      throw error;
    }
  }

  async generateFullPlan(briefing: BriefingData): Promise<BusinessPlan> {
    if (!openAIClient.isReady()) {
      logger.info('Using mock business plan for development');
      return generateMockBusinessPlan(briefing);
    }

    try {
      logger.info('Generating full business plan', { 
        businessName: briefing.businessName,
        industry: briefing.industry,
      });

      const userPrompt = generateFullPlanPrompt(briefing);
      const fullPrompt = `${userPrompt}\n\n${RESPONSE_FORMAT_INSTRUCTION}`;

      const response = await openAIClient.generateCompletion(
        SYSTEM_PROMPT,
        fullPrompt,
        {
          temperature: env.OPENAI_TEMPERATURE,
          maxTokens: env.OPENAI_MAX_TOKENS,
          responseFormat: 'json_object',
        }
      );

      const planData = await this.parseAndValidate(
        response,
        businessPlanSchema.omit({ generatedAt: true, metadata: true }),
        'business plan'
      );

      const completePlan: BusinessPlan = {
        ...planData,
        generatedAt: new Date().toISOString(),
        metadata: {
          model: env.OPENAI_MODEL,
          version: '1.0.0',
        },
      };

      logger.info('Full business plan generated successfully');
      return completePlan;
    } catch (error) {
      logger.error('Error generating full business plan', { error });
      throw new Error(`Failed to generate business plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async regenerateSection(
    section: PlanSection,
    briefing: BriefingData,
    existingPlan?: Partial<BusinessPlan>
  ): Promise<ExecutiveSummary | MarketAnalysis | Strategy | FinancialPlan> {
    if (!openAIClient.isReady()) {
      logger.info(`Using mock ${section} for development`);
      return this.getMockSection(section, briefing);
    }

    try {
      logger.info(`Regenerating ${section}`, {
        businessName: briefing.businessName,
        hasExistingPlan: !!existingPlan,
      });

      const userPrompt = generateSectionPrompt(section, briefing, existingPlan);
      const fullPrompt = `${userPrompt}\n\n${RESPONSE_FORMAT_INSTRUCTION}`;

      const response = await openAIClient.generateCompletion(
        SYSTEM_PROMPT,
        fullPrompt,
        {
          temperature: env.OPENAI_TEMPERATURE,
          maxTokens: Math.floor(env.OPENAI_MAX_TOKENS / 2),
          responseFormat: 'json_object',
        }
      );

      const schema = this.getSectionSchema(section);
      const sectionData = await this.parseAndValidate(response, schema, section);

      logger.info(`${section} regenerated successfully`);
      return sectionData;
    } catch (error) {
      logger.error(`Error regenerating ${section}`, { error });
      throw new Error(`Failed to regenerate ${section}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getSectionSchema(section: PlanSection): z.ZodSchema {
    const schemas = {
      executiveSummary: executiveSummarySchema,
      marketAnalysis: marketAnalysisSchema,
      strategy: strategySchema,
      financialPlan: financialPlanSchema,
    };
    return schemas[section];
  }

  private getMockSection(
    section: PlanSection,
    briefing: BriefingData
  ): ExecutiveSummary | MarketAnalysis | Strategy | FinancialPlan {
    const mockGenerators = {
      executiveSummary: generateMockExecutiveSummary,
      marketAnalysis: generateMockMarketAnalysis,
      strategy: generateMockStrategy,
      financialPlan: generateMockFinancialPlan,
    };
    return mockGenerators[section](briefing);
  }
}

export const planGeneratorService = new PlanGeneratorService();
