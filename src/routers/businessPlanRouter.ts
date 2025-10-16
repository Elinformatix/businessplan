import { Prisma } from "@prisma/client";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { getPlanSectionDefinitions } from "../constants/planSections";
import { PlanGenerationError } from "../services/openaiPlanService";
import {
  businessPlanSchema,
  planListItemSchema,
  planSectionSchema,
  type BusinessPlan,
  type PlanSection,
} from "../types/businessPlan";
import { procedure, router } from "../trpc";
import type { Context } from "../trpc/context";

const planIdSchema = z.string().min(1, "A plan id is required.");
const sectionKeySchema = z.string().min(1, "A section key is required.");

const metadataSchema = z.record(z.any()).nullable().optional();

const createPlanInputSchema = z.object({
  title: z.string().min(3, "Plan titles must be at least 3 characters."),
  briefing: z
    .string()
    .min(50, "Please provide at least 50 characters of briefing detail."),
  sectionKeys: z.array(sectionKeySchema).max(12).optional(),
  tone: z.string().min(3).max(40).optional(),
});

const updateSectionInputSchema = z.object({
  planId: planIdSchema,
  sectionKey: sectionKeySchema,
  heading: z.string().min(3).max(200),
  content: z.string().min(10, "Please provide more detail for this section."),
  metadata: metadataSchema,
});

const regenerateSectionInputSchema = z.object({
  planId: planIdSchema,
  sectionKey: sectionKeySchema,
  tone: z.string().min(3).max(40).optional(),
});

const getPlanInputSchema = z.object({
  planId: planIdSchema,
});

const listPlansInputSchema = z
  .object({
    cursor: z.string().optional(),
    limit: z.number().int().min(1).max(50).default(20),
  })
  .optional();

type PlanRecord = {
  id: string;
  title: string;
  briefing: string;
  createdAt: Date;
  updatedAt: Date;
  sections: PlanSectionRecord[];
};

type PlanSectionRecord = {
  id: string;
  key: string;
  heading: string;
  content: string;
  order: number;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
  updatedAt: Date;
};

const planWithSectionsInclude = {
  sections: {
    orderBy: {
      order: "asc" as const,
    },
  },
};

function normaliseMetadata(
  value: Prisma.JsonValue | null
): Record<string, unknown> | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return undefined;
  }

  if (typeof value === "object") {
    return value as Record<string, unknown>;
  }

  return undefined;
}

function serializeSection(section: PlanSectionRecord): PlanSection {
  return planSectionSchema.parse({
    id: section.id,
    key: section.key,
    heading: section.heading,
    content: section.content,
    order: section.order,
    metadata: normaliseMetadata(section.metadata),
    createdAt: section.createdAt.toISOString(),
    updatedAt: section.updatedAt.toISOString(),
  });
}

function serializePlan(plan: PlanRecord): BusinessPlan {
  return businessPlanSchema.parse({
    id: plan.id,
    title: plan.title,
    briefing: plan.briefing,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
    sections: plan.sections.map(serializeSection),
  });
}

async function loadPlanOrThrow(ctx: Context, planId: string): Promise<BusinessPlan> {
  const cached = ctx.planCache.get(planId);
  if (cached) {
    return cached;
  }

  const record = await ctx.prisma.businessPlan.findUnique({
    where: { id: planId },
    include: planWithSectionsInclude,
  });

  if (!record) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "We could not find a business plan with that id.",
    });
  }

  const plan = serializePlan(record as PlanRecord);
  ctx.planCache.set(plan);
  return plan;
}

async function fetchLatestPlanSnapshot(
  ctx: Context,
  planId: string
): Promise<PlanRecord> {
  const record = await ctx.prisma.businessPlan.findUnique({
    where: { id: planId },
    include: planWithSectionsInclude,
  });

  if (!record) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "We could not find a business plan with that id.",
    });
  }

  return record as PlanRecord;
}

function ensureDefinitionForKey(
  definitions: ReturnType<typeof getPlanSectionDefinitions>,
  sectionKey: string,
  fallbackHeading: string
) {
  const definition = definitions.find((item) => item.key === sectionKey);
  if (definition) {
    return definition;
  }

  return {
    key: sectionKey,
    heading: fallbackHeading,
    prompt: `Write a refreshed version of the ${fallbackHeading} section, keeping it consistent with the plan briefing and other sections.`,
  };
}

export const businessPlanRouter = router({
  createFromBriefing: procedure
    .input(createPlanInputSchema)
    .output(businessPlanSchema)
    .mutation(async ({ ctx, input }) => {
      const definitions = getPlanSectionDefinitions(input.sectionKeys);

      try {
        const generatedSections = await ctx.planService.generatePlanSections(
          input.briefing,
          definitions,
          { tone: input.tone }
        );

        const created = await ctx.prisma.$transaction(async (trx) => {
          const plan = await trx.businessPlan.create({
            data: {
              title: input.title.trim(),
              briefing: input.briefing.trim(),
              sections: {
                create: generatedSections.map((section) => ({
                  key: section.key,
                  heading: section.heading,
                  content: section.content,
                  order: section.order,
                  metadata: (section.metadata ?? null) as Prisma.JsonValue,
                })),
              },
            },
            include: planWithSectionsInclude,
          });

          return plan as PlanRecord;
        });

        const plan = serializePlan(created);
        ctx.planCache.set(plan);
        return plan;
      } catch (error) {
        if (error instanceof PlanGenerationError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message,
            cause: error,
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "We hit an unexpected issue while creating your plan. Please try again shortly.",
          cause: error,
        });
      }
    }),

  updateSection: procedure
    .input(updateSectionInputSchema)
    .output(planSectionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const plan = await ctx.prisma.$transaction(async (trx) => {
          await trx.planSection.update({
            where: {
              planId_key: {
                planId: input.planId,
                key: input.sectionKey,
              },
            },
            data: {
              heading: input.heading.trim(),
              content: input.content.trim(),
              metadata:
                input.metadata === undefined
                  ? undefined
                  : (input.metadata as Prisma.JsonValue),
            },
          });

          const refreshed = await trx.businessPlan.update({
            where: { id: input.planId },
            data: {
              updatedAt: new Date(),
            },
            include: planWithSectionsInclude,
          });

          return refreshed as PlanRecord;
        });

        const planDto = serializePlan(plan);
        ctx.planCache.refresh(planDto);

        const section = planDto.sections.find(
          (item) => item.key === input.sectionKey
        );
        if (!section) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "We could not locate the updated section after saving.",
          });
        }

        return section;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2025"
        ) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "We could not find that plan section to update.",
            cause: error,
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "We ran into an issue while updating that section. Please try again shortly.",
          cause: error,
        });
      }
    }),

  regenerateSection: procedure
    .input(regenerateSectionInputSchema)
    .output(planSectionSchema)
    .mutation(async ({ ctx, input }) => {
      const snapshot = await fetchLatestPlanSnapshot(ctx, input.planId);
      const existingSection = snapshot.sections.find(
        (section) => section.key === input.sectionKey
      );

      if (!existingSection) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "We could not find that plan section to regenerate.",
        });
      }

      const definitions = getPlanSectionDefinitions([input.sectionKey]);
      const definition = ensureDefinitionForKey(
        definitions,
        input.sectionKey,
        existingSection.heading
      );

      let regeneratedSection: PlanSection;

      try {
        const generated = await ctx.planService.regenerateSection(
          snapshot.briefing,
          definition,
          snapshot.sections.map((section) => ({
            key: section.key,
            heading: section.heading,
            content: section.content,
            order: section.order,
            metadata: normaliseMetadata(section.metadata),
          })),
          { tone: input.tone }
        );

        regeneratedSection = planSectionSchema.parse({
          id: existingSection.id,
          key: existingSection.key,
          heading: generated.heading,
          content: generated.content,
          order: existingSection.order,
          metadata: generated.metadata,
          createdAt: existingSection.createdAt.toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        if (error instanceof PlanGenerationError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message,
            cause: error,
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "We were unable to regenerate that section. Please try again shortly.",
          cause: error,
        });
      }

      try {
        const plan = await ctx.prisma.$transaction(async (trx) => {
          await trx.planSection.update({
            where: {
              planId_key: {
                planId: input.planId,
                key: input.sectionKey,
              },
            },
            data: {
              heading: regeneratedSection.heading,
              content: regeneratedSection.content,
              order: regeneratedSection.order,
              metadata:
                regeneratedSection.metadata === undefined
                  ? undefined
                  : (regeneratedSection.metadata as Prisma.JsonValue),
            },
          });

          const refreshed = await trx.businessPlan.update({
            where: { id: input.planId },
            data: {
              updatedAt: new Date(),
            },
            include: planWithSectionsInclude,
          });

          return refreshed as PlanRecord;
        });

        const planDto = serializePlan(plan);
        ctx.planCache.refresh(planDto);

        const section = planDto.sections.find(
          (item) => item.key === input.sectionKey
        );

        if (!section) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "We regenerated the section but could not retrieve it.",
          });
        }

        return section;
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2025"
        ) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "We could not save the regenerated section because it no longer exists.",
            cause: error,
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "We regenerated the section, but saving it failed. Please try again shortly.",
          cause: error,
        });
      }
    }),

  getPlan: procedure
    .input(getPlanInputSchema)
    .output(businessPlanSchema)
    .query(async ({ ctx, input }) => {
      const plan = await loadPlanOrThrow(ctx, input.planId);
      return plan;
    }),

  listPlans: procedure
    .input(listPlansInputSchema)
    .output(
      z.object({
        items: z.array(planListItemSchema),
        nextCursor: z.string().nullable(),
      })
    )
    .query(async ({ ctx, input }) => {
      const limit = input?.limit ?? 20;
      const cursor = input?.cursor;

      const plans = await ctx.prisma.businessPlan.findMany({
        take: limit + 1,
        orderBy: {
          createdAt: "desc",
        },
        cursor: cursor ? { id: cursor } : undefined,
        select: {
          id: true,
          title: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      let nextCursor: string | null = null;

      if (plans.length > limit) {
        const next = plans.pop();
        nextCursor = next?.id ?? null;
      }

      const items = plans.map((plan) =>
        planListItemSchema.parse({
          id: plan.id,
          title: plan.title,
          createdAt: plan.createdAt.toISOString(),
          updatedAt: plan.updatedAt.toISOString(),
        })
      );

      return {
        items,
        nextCursor,
      };
    }),
});
