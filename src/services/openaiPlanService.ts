import OpenAI from "openai";
import { z } from "zod";

import type { PlanSectionDefinition } from "../types/businessPlan";

export type GeneratedPlanSection = {
  key: string;
  heading: string;
  content: string;
  order: number;
  metadata?: Record<string, unknown>;
};

const structuredSectionSchema = z.object({
  key: z.string(),
  heading: z.string(),
  content: z.string(),
  order: z.number().int().nonnegative().optional(),
  metadata: z.record(z.any()).optional(),
});

const structuredPlanSchema = z.object({
  sections: z.array(structuredSectionSchema),
});

const structuredSingleSectionSchema = z.object({
  section: structuredSectionSchema,
});

export class PlanGenerationError extends Error {
  public readonly cause?: unknown;

  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = "PlanGenerationError";
    this.cause = options?.cause;
  }
}

export type PlanServiceOptions = {
  model?: string;
  temperature?: number;
  retryCount?: number;
};

export class OpenAIPlanService {
  private readonly model: string;
  private readonly temperature: number;
  private readonly retryCount: number;

  constructor(
    private readonly client: OpenAI | undefined,
    options: PlanServiceOptions = {}
  ) {
    this.model = options.model ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    this.temperature = options.temperature ?? 0.6;
    this.retryCount = options.retryCount ?? 1;
  }

  async generatePlanSections(
    briefing: string,
    definitions: PlanSectionDefinition[],
    extras?: {
      tone?: string;
    }
  ): Promise<GeneratedPlanSection[]> {
    this.ensureClient();
    const messages = this.buildPlanMessages(briefing, definitions, extras);
    const content = await this.requestJsonPayload(messages, "plan sections");
    const structured = structuredPlanSchema.parse(content);
    return this.mergeWithDefinitions(structured.sections, definitions);
  }

  async regenerateSection(
    briefing: string,
    definition: PlanSectionDefinition,
    planSnapshot: GeneratedPlanSection[],
    extras?: {
      tone?: string;
    }
  ): Promise<GeneratedPlanSection> {
    this.ensureClient();
    const messages = this.buildRegenerationMessages(
      briefing,
      definition,
      planSnapshot,
      extras
    );
    const content = await this.requestJsonPayload(messages, "plan section");
    const structured = structuredSingleSectionSchema.parse(content);
    const merged = this.mergeWithDefinitions([structured.section], [definition]);
    return merged[0];
  }

  private ensureClient(): asserts this is { client: OpenAI } {
    if (!this.client) {
      throw new PlanGenerationError(
        "Unable to generate plan content because the AI client is not configured. Please provide a valid OpenAI API key."
      );
    }
  }

  private async requestJsonPayload(
    messages: OpenAI.ChatCompletionMessageParam[],
    contextLabel: string
  ): Promise<unknown> {
    let attempt = 0;
    let lastError: unknown;

    while (attempt <= this.retryCount) {
      try {
        const response = await this.client!.chat.completions.create({
          model: this.model,
          messages,
          temperature: this.temperature,
          response_format: { type: "json_object" },
        });

        const raw = response.choices[0]?.message?.content;
        if (!raw) {
          throw new PlanGenerationError(
            `The AI service returned an empty response while generating ${contextLabel}.`
          );
        }

        return this.parseJsonContent(raw);
      } catch (error) {
        lastError = error;
        if (attempt >= this.retryCount) {
          break;
        }
        attempt += 1;
      }
    }

    throw new PlanGenerationError(
      `We were unable to generate ${contextLabel} after several attempts. Please try again in a moment.`,
      { cause: lastError }
    );
  }

  private buildPlanMessages(
    briefing: string,
    definitions: PlanSectionDefinition[],
    extras?: { tone?: string }
  ): OpenAI.ChatCompletionMessageParam[] {
    const toneInstruction = extras?.tone
      ? `Adopt a ${extras.tone} tone.`
      : "Use a confident, data-informed yet approachable tone.";

    const sectionDirectives = definitions
      .map(
        (definition, index) =>
          `${index + 1}. ${definition.heading} (key: ${definition.key}) -> ${definition.prompt}`
      )
      .join("\n");

    const userContent = `You are preparing a structured startup business plan based on the briefing below. Return JSON with a top-level \"sections\" array where each element contains: key, heading, content, order, metadata.\n
BRIEFING:\n${briefing.trim()}\n
SECTIONS TO PRODUCE:\n${sectionDirectives}`;

    return [
      {
        role: "system",
        content:
          "You are an expert startup advisor and analyst. Always reply with valid JSON that matches the requested schema and never include commentary outside JSON.",
      },
      {
        role: "user",
        content: `${toneInstruction}\n\n${userContent}`,
      },
    ];
  }

  private buildRegenerationMessages(
    briefing: string,
    definition: PlanSectionDefinition,
    snapshot: GeneratedPlanSection[],
    extras?: { tone?: string }
  ): OpenAI.ChatCompletionMessageParam[] {
    const toneInstruction = extras?.tone
      ? `Adopt a ${extras.tone} tone.`
      : "Use a confident, data-informed yet approachable tone.";

    const snapshotSummary = snapshot
      .map(
        (section) =>
          `- ${section.heading} (key: ${section.key}): ${section.content.replace(/\n+/g, " ")}`
      )
      .join("\n");

    const userContent = `Regenerate the section \"${definition.heading}\" (key: ${definition.key}). Consider the overall plan for context. Return JSON with a top-level \"section\" object containing key, heading, content, order, metadata.\n
BRIEFING:\n${briefing.trim()}\n
CURRENT PLAN SNAPSHOT:\n${snapshotSummary || "(No other sections yet)"}\n
SECTION DIRECTIVE:\n${definition.prompt}`;

    return [
      {
        role: "system",
        content:
          "You are an expert startup advisor and analyst. Always reply with valid JSON that matches the requested schema and never include commentary outside JSON.",
      },
      { role: "user", content: `${toneInstruction}\n\n${userContent}` },
    ];
  }

  private parseJsonContent(content: string): unknown {
    const trimmed = content.trim();
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fencedMatch ? fencedMatch[1] : trimmed;

    try {
      return JSON.parse(candidate);
    } catch (error) {
      throw new PlanGenerationError(
        "The AI service returned an unreadable response. Please try again.",
        { cause: error }
      );
    }
  }

  private mergeWithDefinitions(
    generated: z.infer<typeof structuredSectionSchema>[],
    definitions: PlanSectionDefinition[]
  ): GeneratedPlanSection[] {
    return definitions.map((definition, index) => {
      const match = generated.find((section) => section.key === definition.key);
      const heading = (match?.heading ?? definition.heading).trim();
      const content = match?.content ? match.content.trim() : "";
      const order = match?.order ?? index;
      const metadata = match?.metadata;

      return {
        key: definition.key,
        heading,
        content,
        order,
        metadata,
      };
    });
  }
}
