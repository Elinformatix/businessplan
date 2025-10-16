import { describe, it, expect, beforeEach, vi } from 'vitest';
import { appRouter } from '../trpc/appRouter.js';
import { PrismaClient } from '@prisma/client';
import { AIGenerationService } from '../services/aiGeneration.service.js';

describe('BusinessPlan Router', () => {
  let mockPrisma: any;
  let mockAiService: AIGenerationService;
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    mockPrisma = {
      $transaction: vi.fn(),
      businessPlan: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        count: vi.fn(),
        update: vi.fn(),
      },
      planSection: {
        create: vi.fn(),
        createMany: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
      },
    };

    mockAiService = {
      generateSections: vi.fn(),
      regenerateSection: vi.fn(),
    };

    const ctx = {
      prisma: mockPrisma as unknown as PrismaClient,
      aiService: mockAiService,
      requestId: 'test-request-id',
    };

    caller = appRouter.createCaller(ctx);
  });

  describe('createBriefingAndPlan', () => {
    it('should create a business plan without generating sections', async () => {
      const mockPlan = {
        id: 'plan-1',
        title: 'Test Plan',
        briefing: 'This is a test briefing',
        status: 'DRAFT' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          businessPlan: {
            create: vi.fn().mockResolvedValue(mockPlan),
          },
          planSection: {
            createMany: vi.fn(),
            findMany: vi.fn().mockResolvedValue([]),
          },
        };
        return callback(tx);
      });

      const result = await caller.businessPlan.createBriefingAndPlan({
        title: 'Test Plan',
        briefing: 'This is a test briefing',
        generateSections: false,
      });

      expect(result.id).toBe('plan-1');
      expect(result.title).toBe('Test Plan');
      expect(result.sections).toEqual([]);
      expect(mockAiService.generateSections).not.toHaveBeenCalled();
    });

    it('should create a business plan and generate sections', async () => {
      const mockPlan = {
        id: 'plan-1',
        title: 'Test Plan',
        briefing: 'This is a test briefing',
        status: 'DRAFT' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSections = [
        {
          id: 'section-1',
          planId: 'plan-1',
          title: 'Executive Summary',
          content: 'Summary content',
          version: 1,
          order: 0,
          sectionType: 'executive_summary',
          metadata: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(mockAiService.generateSections).mockResolvedValue([
        {
          title: 'Executive Summary',
          content: 'Summary content',
          sectionType: 'executive_summary',
        },
      ]);

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          businessPlan: {
            create: vi.fn().mockResolvedValue(mockPlan),
            update: vi.fn().mockResolvedValue({ ...mockPlan, status: 'IN_PROGRESS' }),
          },
          planSection: {
            createMany: vi.fn(),
            findMany: vi.fn().mockResolvedValue(mockSections),
          },
        };
        return callback(tx);
      });

      const result = await caller.businessPlan.createBriefingAndPlan({
        title: 'Test Plan',
        briefing: 'This is a test briefing',
        generateSections: true,
      });

      expect(result.sections).toHaveLength(1);
      expect(result.sections[0].title).toBe('Executive Summary');
      expect(mockAiService.generateSections).toHaveBeenCalledWith('This is a test briefing');
    });

    it('should validate input and reject invalid data', async () => {
      await expect(
        caller.businessPlan.createBriefingAndPlan({
          title: '',
          briefing: 'test',
          generateSections: false,
        })
      ).rejects.toThrow();

      await expect(
        caller.businessPlan.createBriefingAndPlan({
          title: 'Test',
          briefing: 'short',
          generateSections: false,
        })
      ).rejects.toThrow();
    });
  });

  describe('listPlans', () => {
    it('should return paginated list of plans', async () => {
      const mockPlans = [
        {
          id: 'plan-1',
          title: 'Plan 1',
          briefing: 'Briefing 1',
          status: 'DRAFT' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'plan-2',
          title: 'Plan 2',
          briefing: 'Briefing 2',
          status: 'COMPLETED' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrisma.businessPlan.findMany.mockResolvedValue(mockPlans);
      mockPrisma.businessPlan.count.mockResolvedValue(2);

      const result = await caller.businessPlan.listPlans({
        limit: 10,
        offset: 0,
      });

      expect(result.plans).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.hasMore).toBe(false);
    });

    it('should filter plans by status', async () => {
      const mockPlans = [
        {
          id: 'plan-1',
          title: 'Plan 1',
          briefing: 'Briefing 1',
          status: 'DRAFT' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrisma.businessPlan.findMany.mockResolvedValue(mockPlans);
      mockPrisma.businessPlan.count.mockResolvedValue(1);

      const result = await caller.businessPlan.listPlans({
        status: 'DRAFT',
        limit: 10,
        offset: 0,
      });

      expect(result.plans).toHaveLength(1);
      expect(result.plans[0].status).toBe('DRAFT');
    });

    it('should handle pagination correctly', async () => {
      mockPrisma.businessPlan.findMany.mockResolvedValue([]);
      mockPrisma.businessPlan.count.mockResolvedValue(25);

      const result = await caller.businessPlan.listPlans({
        limit: 10,
        offset: 10,
      });

      expect(result.hasMore).toBe(true);
    });
  });

  describe('getPlanDetail', () => {
    it('should return plan with sections', async () => {
      const mockPlan = {
        id: 'plan-1',
        title: 'Test Plan',
        briefing: 'Test briefing',
        status: 'IN_PROGRESS' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        sections: [
          {
            id: 'section-1',
            planId: 'plan-1',
            title: 'Section 1',
            content: 'Content 1',
            version: 1,
            order: 0,
            sectionType: 'executive_summary',
            metadata: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      mockPrisma.businessPlan.findUnique.mockResolvedValue(mockPlan);

      const result = await caller.businessPlan.getPlanDetail({ planId: 'plan-1' });

      expect(result.id).toBe('plan-1');
      expect(result.sections).toHaveLength(1);
    });

    it('should throw error if plan not found', async () => {
      mockPrisma.businessPlan.findUnique.mockResolvedValue(null);

      await expect(
        caller.businessPlan.getPlanDetail({ planId: 'nonexistent' })
      ).rejects.toThrow('Business plan with ID nonexistent not found');
    });
  });

  describe('updateSection', () => {
    it('should update section and increment version', async () => {
      const existingSection = {
        id: 'section-1',
        planId: 'plan-1',
        title: 'Old Title',
        content: 'Old content',
        version: 1,
        order: 0,
        sectionType: 'executive_summary',
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedSection = {
        ...existingSection,
        title: 'New Title',
        version: 2,
      };

      mockPrisma.planSection.findUnique.mockResolvedValue(existingSection);
      mockPrisma.planSection.update.mockResolvedValue(updatedSection);

      const result = await caller.businessPlan.updateSection({
        sectionId: 'section-1',
        title: 'New Title',
      });

      expect(result.title).toBe('New Title');
      expect(result.version).toBe(2);
    });

    it('should throw error if section not found', async () => {
      mockPrisma.planSection.findUnique.mockResolvedValue(null);

      await expect(
        caller.businessPlan.updateSection({
          sectionId: 'nonexistent',
          title: 'New Title',
        })
      ).rejects.toThrow('Section with ID nonexistent not found');
    });
  });

  describe('regenerateSection', () => {
    it('should regenerate section content using AI service', async () => {
      const mockSection = {
        id: 'section-1',
        planId: 'plan-1',
        title: 'Executive Summary',
        content: 'Old content',
        version: 1,
        order: 0,
        sectionType: 'executive_summary',
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        plan: {
          id: 'plan-1',
          title: 'Test Plan',
          briefing: 'Test briefing',
          status: 'IN_PROGRESS' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const regeneratedContent = 'Regenerated content from AI';

      mockPrisma.planSection.findUnique.mockResolvedValue(mockSection);
      vi.mocked(mockAiService.regenerateSection).mockResolvedValue(regeneratedContent);
      mockPrisma.planSection.update.mockResolvedValue({
        ...mockSection,
        content: regeneratedContent,
        version: 2,
      });

      const result = await caller.businessPlan.regenerateSection({
        sectionId: 'section-1',
        prompt: 'Make it better',
        temperature: 0.8,
      });

      expect(result.content).toBe(regeneratedContent);
      expect(result.version).toBe(2);
      expect(mockAiService.regenerateSection).toHaveBeenCalledWith({
        briefing: 'Test briefing',
        sectionType: 'executive_summary',
        sectionTitle: 'Executive Summary',
        prompt: 'Make it better',
        temperature: 0.8,
      });
    });
  });

  describe('saveManualEdits', () => {
    it('should save manual edits and update plan timestamp', async () => {
      const mockPlan = {
        id: 'plan-1',
        title: 'Test Plan',
        briefing: 'Test briefing',
        status: 'IN_PROGRESS' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSection = {
        id: 'section-1',
        planId: 'plan-1',
        title: 'Section 1',
        content: 'Old content',
        version: 1,
        order: 0,
        sectionType: 'executive_summary',
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedSection = {
        ...mockSection,
        content: 'New manually edited content',
        version: 2,
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          businessPlan: {
            findUnique: vi.fn().mockResolvedValue(mockPlan),
            update: vi.fn().mockResolvedValue(mockPlan),
          },
          planSection: {
            findUnique: vi.fn().mockResolvedValue(mockSection),
            update: vi.fn().mockResolvedValue(updatedSection),
          },
        };
        return callback(tx);
      });

      const result = await caller.businessPlan.saveManualEdits({
        planId: 'plan-1',
        sectionId: 'section-1',
        content: 'New manually edited content',
      });

      expect(result.content).toBe('New manually edited content');
      expect(result.version).toBe(2);
    });

    it('should throw error if plan not found', async () => {
      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          businessPlan: {
            findUnique: vi.fn().mockResolvedValue(null),
          },
        };
        return callback(tx);
      });

      await expect(
        caller.businessPlan.saveManualEdits({
          planId: 'nonexistent',
          sectionId: 'section-1',
          content: 'New content',
        })
      ).rejects.toThrow('Business plan with ID nonexistent not found');
    });

    it('should throw error if section does not belong to plan', async () => {
      const mockPlan = {
        id: 'plan-1',
        title: 'Test Plan',
        briefing: 'Test briefing',
        status: 'IN_PROGRESS' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockSection = {
        id: 'section-1',
        planId: 'plan-2',
        title: 'Section 1',
        content: 'Content',
        version: 1,
        order: 0,
        sectionType: 'executive_summary',
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.$transaction.mockImplementation(async (callback: any) => {
        const tx = {
          businessPlan: {
            findUnique: vi.fn().mockResolvedValue(mockPlan),
          },
          planSection: {
            findUnique: vi.fn().mockResolvedValue(mockSection),
          },
        };
        return callback(tx);
      });

      await expect(
        caller.businessPlan.saveManualEdits({
          planId: 'plan-1',
          sectionId: 'section-1',
          content: 'New content',
        })
      ).rejects.toThrow('Section with ID section-1 not found in plan plan-1');
    });
  });
});
