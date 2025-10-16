import type { BusinessPlan, PlanSection } from "../types/businessPlan";

export class BusinessPlanCache {
  private readonly plans = new Map<string, BusinessPlan>();

  get(planId: string): BusinessPlan | undefined {
    return this.plans.get(planId);
  }

  set(plan: BusinessPlan): void {
    this.plans.set(plan.id, plan);
  }

  refresh(plan: BusinessPlan): void {
    this.set(plan);
  }

  updateSection(planId: string, section: PlanSection): void {
    const plan = this.plans.get(planId);
    if (!plan) {
      return;
    }

    const hasExisting = plan.sections.some((item) => item.key === section.key);
    const nextSections = hasExisting
      ? plan.sections
          .map((existing) => (existing.key === section.key ? section : existing))
          .sort((a, b) => a.order - b.order)
      : [...plan.sections, section].sort((a, b) => a.order - b.order);

    this.plans.set(planId, {
      ...plan,
      sections: nextSections,
      updatedAt: section.updatedAt,
    });
  }

  delete(planId: string): void {
    this.plans.delete(planId);
  }

  list(): BusinessPlan[] {
    return Array.from(this.plans.values());
  }
}

export const businessPlanCache = new BusinessPlanCache();
