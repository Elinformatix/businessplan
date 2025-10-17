import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';
import { briefingDataSchema } from '../schemas/briefing.schema.js';
import { businessPlanSchema } from '../schemas/plan.schema.js';
import { planGeneratorService } from '../services/ai/plan-generator.js';
import { logger } from '../utils/logger.js';

const t = initTRPC.create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof z.ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

export const appRouter = router({
  generatePlan: publicProcedure
    .input(briefingDataSchema)
    .output(businessPlanSchema)
    .mutation(async ({ input }) => {
      try {
        logger.info('Received request to generate business plan', {
          businessName: input.businessName,
        });

        const plan = await planGeneratorService.generateFullPlan(input);
        
        logger.info('Business plan generated successfully', {
          businessName: input.businessName,
        });

        return plan;
      } catch (error) {
        logger.error('Error in generatePlan procedure', { error });
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to generate business plan',
          cause: error,
        });
      }
    }),

  regenerateSection: publicProcedure
    .input(
      z.object({
        section: z.enum(['executiveSummary', 'marketAnalysis', 'strategy', 'financialPlan']),
        briefing: briefingDataSchema,
        existingPlan: businessPlanSchema.partial().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        logger.info('Received request to regenerate section', {
          section: input.section,
          businessName: input.briefing.businessName,
        });

        const sectionData = await planGeneratorService.regenerateSection(
          input.section,
          input.briefing,
          input.existingPlan
        );

        logger.info('Section regenerated successfully', {
          section: input.section,
        });

        return sectionData;
      } catch (error) {
        logger.error('Error in regenerateSection procedure', { 
          section: input.section,
          error,
        });
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : `Failed to regenerate ${input.section}`,
          cause: error,
        });
      }
    }),

  healthCheck: publicProcedure
    .query(() => {
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    }),
});

export type AppRouter = typeof appRouter;
