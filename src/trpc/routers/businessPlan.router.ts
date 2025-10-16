import { TRPCError } from '@trpc/server';
import { router, publicProcedure } from '../trpc.js';
import {
  CreateBriefingAndPlanInputSchema,
  ListPlansInputSchema,
  GetPlanDetailInputSchema,
  UpdateSectionInputSchema,
  RegenerateSectionInputSchema,
  SaveManualEditsInputSchema,
  BusinessPlanWithSectionsSchema,
  ListPlansOutputSchema,
  PlanSectionSchema,
} from '../../schemas/businessPlan.schema.js';

export const businessPlanRouter = router({
  createBriefingAndPlan: publicProcedure
    .input(CreateBriefingAndPlanInputSchema)
    .output(BusinessPlanWithSectionsSchema)
    .mutation(async ({ ctx, input }) => {
      const { title, briefing, generateSections } = input;

      const result = await ctx.prisma.$transaction(async (tx) => {
        const plan = await tx.businessPlan.create({
          data: {
            title,
            briefing,
            status: 'DRAFT',
          },
        });

        let sections: Awaited<ReturnType<typeof tx.planSection.findMany>> = [];

        if (generateSections) {
          const generatedSections = await ctx.aiService.generateSections(briefing);
          
          const sectionsData = generatedSections.map((section, index) => ({
            planId: plan.id,
            title: section.title,
            content: section.content,
            sectionType: section.sectionType,
            order: index,
            version: 1,
          }));

          await tx.planSection.createMany({
            data: sectionsData,
          });

          sections = await tx.planSection.findMany({
            where: { planId: plan.id },
            orderBy: { order: 'asc' },
          });

          await tx.businessPlan.update({
            where: { id: plan.id },
            data: { status: 'IN_PROGRESS' },
          });
        }

        return {
          ...plan,
          sections,
        };
      });

      return result as any;
    }),

  listPlans: publicProcedure
    .input(ListPlansInputSchema)
    .output(ListPlansOutputSchema)
    .query(async ({ ctx, input }) => {
      const { status, limit, offset, sortBy, sortOrder } = input;

      const where = status ? { status } : {};

      const [plans, total] = await Promise.all([
        ctx.prisma.businessPlan.findMany({
          where,
          orderBy: { [sortBy]: sortOrder },
          take: limit,
          skip: offset,
        }),
        ctx.prisma.businessPlan.count({ where }),
      ]);

      return {
        plans: plans as any,
        total,
        hasMore: offset + plans.length < total,
      };
    }),

  getPlanDetail: publicProcedure
    .input(GetPlanDetailInputSchema)
    .output(BusinessPlanWithSectionsSchema)
    .query(async ({ ctx, input }) => {
      const { planId } = input;

      const plan = await ctx.prisma.businessPlan.findUnique({
        where: { id: planId },
        include: {
          sections: {
            orderBy: { order: 'asc' },
          },
        },
      });

      if (!plan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: `Business plan with ID ${planId} not found`,
        });
      }

      return plan as any;
    }),

  updateSection: publicProcedure
    .input(UpdateSectionInputSchema)
    .output(PlanSectionSchema)
    .mutation(async ({ ctx, input }) => {
      const { sectionId, ...updateData } = input;

      const existingSection = await ctx.prisma.planSection.findUnique({
        where: { id: sectionId },
      });

      if (!existingSection) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: `Section with ID ${sectionId} not found`,
        });
      }

      const updatedSection = await ctx.prisma.planSection.update({
        where: { id: sectionId },
        data: {
          ...updateData,
          version: existingSection.version + 1,
        },
      });

      return updatedSection;
    }),

  regenerateSection: publicProcedure
    .input(RegenerateSectionInputSchema)
    .output(PlanSectionSchema)
    .mutation(async ({ ctx, input }) => {
      const { sectionId, prompt, temperature } = input;

      const section = await ctx.prisma.planSection.findUnique({
        where: { id: sectionId },
        include: {
          plan: true,
        },
      });

      if (!section) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: `Section with ID ${sectionId} not found`,
        });
      }

      const regeneratedContent = await ctx.aiService.regenerateSection({
        briefing: section.plan.briefing,
        sectionType: section.sectionType,
        sectionTitle: section.title,
        prompt,
        temperature,
      });

      const updatedSection = await ctx.prisma.planSection.update({
        where: { id: sectionId },
        data: {
          content: regeneratedContent,
          version: section.version + 1,
        },
      });

      return updatedSection;
    }),

  saveManualEdits: publicProcedure
    .input(SaveManualEditsInputSchema)
    .output(PlanSectionSchema)
    .mutation(async ({ ctx, input }) => {
      const { planId, sectionId, content } = input;

      const result = await ctx.prisma.$transaction(async (tx) => {
        const plan = await tx.businessPlan.findUnique({
          where: { id: planId },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: `Business plan with ID ${planId} not found`,
          });
        }

        const section = await tx.planSection.findUnique({
          where: { id: sectionId },
        });

        if (!section || section.planId !== planId) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: `Section with ID ${sectionId} not found in plan ${planId}`,
          });
        }

        const updatedSection = await tx.planSection.update({
          where: { id: sectionId },
          data: {
            content,
            version: section.version + 1,
          },
        });

        await tx.businessPlan.update({
          where: { id: planId },
          data: { updatedAt: new Date() },
        });

        return updatedSection;
      });

      return result;
    }),
});
