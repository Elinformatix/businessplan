import { z } from "zod";
import { router, publicProcedure } from "@/lib/trpc/init";
import {
  createBusinessPlanSchema,
  updateBusinessPlanSchema,
  updatePlanSectionSchema,
  regenerateSectionRequestSchema,
} from "@/lib/schemas/plans";

export const plansRouter = router({
  // Create a new business plan
  create: publicProcedure
    .input(createBusinessPlanSchema)
    .mutation(async ({ ctx, input }) => {
      const plan = await ctx.prisma.businessPlan.create({
        data: {
          title: input.title,
          description: input.description || null,
          industry: input.industry || null,
          targetAudience: input.targetAudience || null,
          status: "draft",
        },
      });

      // Create default sections
      const defaultSections = [
        { key: "executive_summary", title: "Executive Summary", position: 0 },
        { key: "market_analysis", title: "Market Analysis", position: 1 },
        {
          key: "competitive_analysis",
          title: "Competitive Analysis",
          position: 2,
        },
        { key: "business_model", title: "Business Model", position: 3 },
        { key: "marketing_strategy", title: "Marketing Strategy", position: 4 },
        { key: "operations_plan", title: "Operations Plan", position: 5 },
        { key: "management_team", title: "Management Team", position: 6 },
        {
          key: "financial_projections",
          title: "Financial Projections",
          position: 7,
        },
        {
          key: "funding_requirements",
          title: "Funding Requirements",
          position: 8,
        },
        { key: "risk_analysis", title: "Risk Analysis", position: 9 },
      ];

      await ctx.prisma.planSection.createMany({
        data: defaultSections.map((section) => ({
          planId: plan.id,
          key: section.key,
          title: section.title,
          position: section.position,
        })),
      });

      return ctx.prisma.businessPlan.findUnique({
        where: { id: plan.id },
        include: {
          sections: {
            orderBy: { position: "asc" },
          },
        },
      });
    }),

  // Get all plans
  getAll: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.businessPlan.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        sections: {
          orderBy: { position: "asc" },
        },
      },
    });
  }),

  // Get a single plan by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.businessPlan.findUnique({
        where: { id: input.id },
        include: {
          sections: {
            orderBy: { position: "asc" },
          },
          briefings: true,
        },
      });
    }),

  // Update a plan
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: updateBusinessPlanSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.businessPlan.update({
        where: { id: input.id },
        data: input.data,
        include: {
          sections: {
            orderBy: { position: "asc" },
          },
        },
      });
    }),

  // Delete a plan
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.businessPlan.delete({
        where: { id: input.id },
      });
      return { success: true };
    }),

  // Update a section
  updateSection: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: updatePlanSectionSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.planSection.update({
        where: { id: input.id },
        data: input.data,
      });
    }),

  // Regenerate a section (placeholder - would integrate with AI later)
  regenerateSection: publicProcedure
    .input(regenerateSectionRequestSchema)
    .mutation(async ({ ctx, input }) => {
      const section = await ctx.prisma.planSection.findUnique({
        where: { id: input.sectionId },
      });

      if (!section) {
        throw new Error("Section not found");
      }

      // This is a placeholder for AI generation
      // In a real app, you'd call an AI service here
      const generatedContent = `Generated content for ${section.title}. This would be replaced with actual AI-generated content based on the prompt: ${input.prompt || "default prompt"}`;

      return ctx.prisma.planSection.update({
        where: { id: input.sectionId },
        data: {
          content: input.preserveContent ? section.content : generatedContent,
          lastGeneratedAt: new Date(),
          regenerationCount: section.regenerationCount + 1,
        },
      });
    }),
});
