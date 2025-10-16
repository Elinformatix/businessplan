import type { PlanSectionDefinition } from "../types/businessPlan";

export const DEFAULT_PLAN_SECTION_DEFINITIONS: PlanSectionDefinition[] = [
  {
    key: "executiveSummary",
    heading: "Executive Summary",
    prompt:
      "Craft a concise executive summary that highlights the business concept, mission, unique value proposition, and primary financial objectives. Include 2-3 short paragraphs and a bullet list of key metrics.",
  },
  {
    key: "problemSolution",
    heading: "Problem & Solution",
    prompt:
      "Describe the customer problem, why it matters, and how the proposed solution addresses it. Outline differentiators and supporting evidence in 3-4 paragraphs.",
  },
  {
    key: "marketAnalysis",
    heading: "Market Analysis",
    prompt:
      "Provide an overview of the target market, ideal customer profiles, market size, growth trends, and competitive alternatives. Include a brief competitive matrix.",
  },
  {
    key: "goToMarket",
    heading: "Go-To-Market Strategy",
    prompt:
      "Summarize acquisition channels, marketing tactics, sales motions, and launch milestones needed to reach the target customer segments.",
  },
  {
    key: "financialForecast",
    heading: "Financial Forecast",
    prompt:
      "Outline a high-level revenue model, cost structure, and 3-year projections. Provide assumptions and highlight key risks or sensitivities.",
  },
  {
    key: "team",
    heading: "Team & Execution",
    prompt:
      "Highlight the founding team, relevant experiences, operating structure, and hiring priorities that enable execution of the plan.",
  },
];

const definitionByKey = new Map(
  DEFAULT_PLAN_SECTION_DEFINITIONS.map((definition) => [definition.key, definition])
);

export function getPlanSectionDefinitions(keys?: string[]): PlanSectionDefinition[] {
  if (!keys || keys.length === 0) {
    return DEFAULT_PLAN_SECTION_DEFINITIONS;
  }

  const deduped = Array.from(new Set(keys));
  const definitions = deduped
    .map((key) => definitionByKey.get(key))
    .filter((definition): definition is PlanSectionDefinition => Boolean(definition));

  if (definitions.length === 0) {
    return DEFAULT_PLAN_SECTION_DEFINITIONS;
  }

  return definitions;
}
