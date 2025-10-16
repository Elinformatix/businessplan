import { describe, it, expect, beforeEach } from 'vitest';
import { appRouter } from '../trpc/appRouter.js';
import { createContext } from '../trpc/context.js';

describe('Business Plan Integration Tests', () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    const ctx = createContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should complete full business plan lifecycle', async () => {
    const plan = await caller.businessPlan.createBriefingAndPlan({
      title: 'Tech Startup Plan',
      briefing: 'A comprehensive plan for launching an AI-powered SaaS platform',
      generateSections: true,
    });

    expect(plan).toBeDefined();
    expect(plan.id).toBeDefined();
    expect(plan.title).toBe('Tech Startup Plan');
    expect(plan.sections.length).toBeGreaterThan(0);

    const planDetail = await caller.businessPlan.getPlanDetail({
      planId: plan.id,
    });
    expect(planDetail.id).toBe(plan.id);
    expect(planDetail.sections).toHaveLength(plan.sections.length);

    if (planDetail.sections.length > 0) {
      const firstSection = planDetail.sections[0];
      
      const updatedSection = await caller.businessPlan.updateSection({
        sectionId: firstSection.id,
        title: 'Updated Executive Summary',
      });
      expect(updatedSection.title).toBe('Updated Executive Summary');
      expect(updatedSection.version).toBe(firstSection.version + 1);

      const regeneratedSection = await caller.businessPlan.regenerateSection({
        sectionId: firstSection.id,
        prompt: 'Make it more focused on innovation',
        temperature: 0.8,
      });
      expect(regeneratedSection.content).toBeDefined();
      expect(regeneratedSection.version).toBeGreaterThan(updatedSection.version);

      const manuallyEditedSection = await caller.businessPlan.saveManualEdits({
        planId: plan.id,
        sectionId: firstSection.id,
        content: 'Manually edited content by the user',
      });
      expect(manuallyEditedSection.content).toBe('Manually edited content by the user');
      expect(manuallyEditedSection.version).toBeGreaterThan(regeneratedSection.version);
    }

    const plansList = await caller.businessPlan.listPlans({
      limit: 10,
      offset: 0,
    });
    expect(plansList.plans.length).toBeGreaterThan(0);
    expect(plansList.total).toBeGreaterThan(0);
  });

  it('should handle multiple plans correctly', async () => {
    const plan1 = await caller.businessPlan.createBriefingAndPlan({
      title: 'Plan 1',
      briefing: 'First business plan briefing',
      generateSections: false,
    });

    const plan2 = await caller.businessPlan.createBriefingAndPlan({
      title: 'Plan 2',
      briefing: 'Second business plan briefing',
      generateSections: false,
    });

    expect(plan1.id).not.toBe(plan2.id);

    const allPlans = await caller.businessPlan.listPlans({
      limit: 100,
      offset: 0,
    });

    const createdPlanIds = [plan1.id, plan2.id];
    const foundPlans = allPlans.plans.filter(p => createdPlanIds.includes(p.id));
    
    expect(foundPlans.length).toBeGreaterThanOrEqual(2);
  });

  it('should filter plans by status', async () => {
    await caller.businessPlan.createBriefingAndPlan({
      title: 'Draft Plan',
      briefing: 'This plan is in draft status',
      generateSections: false,
    });

    const draftPlans = await caller.businessPlan.listPlans({
      status: 'DRAFT',
      limit: 100,
      offset: 0,
    });

    expect(draftPlans.plans.length).toBeGreaterThan(0);
    expect(draftPlans.plans.every(p => p.status === 'DRAFT')).toBe(true);
  });
});
