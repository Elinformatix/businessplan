import { describe, it, expect } from 'vitest';
import {
  CreateBriefingAndPlanInputSchema,
  ListPlansInputSchema,
  GetPlanDetailInputSchema,
  UpdateSectionInputSchema,
  RegenerateSectionInputSchema,
  SaveManualEditsInputSchema,
  PlanStatusSchema,
} from '../schemas/businessPlan.schema.js';

describe('Business Plan Schemas', () => {
  describe('PlanStatusSchema', () => {
    it('should accept valid statuses', () => {
      expect(PlanStatusSchema.parse('DRAFT')).toBe('DRAFT');
      expect(PlanStatusSchema.parse('IN_PROGRESS')).toBe('IN_PROGRESS');
      expect(PlanStatusSchema.parse('COMPLETED')).toBe('COMPLETED');
      expect(PlanStatusSchema.parse('ARCHIVED')).toBe('ARCHIVED');
    });

    it('should reject invalid statuses', () => {
      expect(() => PlanStatusSchema.parse('INVALID')).toThrow();
    });
  });

  describe('CreateBriefingAndPlanInputSchema', () => {
    it('should validate correct input', () => {
      const validInput = {
        title: 'My Business Plan',
        briefing: 'This is a detailed briefing about my business plan',
        generateSections: true,
      };

      const result = CreateBriefingAndPlanInputSchema.parse(validInput);
      expect(result).toEqual(validInput);
    });

    it('should apply default for generateSections', () => {
      const input = {
        title: 'My Business Plan',
        briefing: 'This is a detailed briefing',
      };

      const result = CreateBriefingAndPlanInputSchema.parse(input);
      expect(result.generateSections).toBe(false);
    });

    it('should reject empty title', () => {
      const input = {
        title: '',
        briefing: 'This is a detailed briefing',
      };

      expect(() => CreateBriefingAndPlanInputSchema.parse(input)).toThrow();
    });

    it('should reject short briefing', () => {
      const input = {
        title: 'My Plan',
        briefing: 'Short',
      };

      expect(() => CreateBriefingAndPlanInputSchema.parse(input)).toThrow();
    });

    it('should reject title that is too long', () => {
      const input = {
        title: 'A'.repeat(201),
        briefing: 'This is a detailed briefing',
      };

      expect(() => CreateBriefingAndPlanInputSchema.parse(input)).toThrow();
    });
  });

  describe('ListPlansInputSchema', () => {
    it('should validate correct input with all fields', () => {
      const input = {
        status: 'DRAFT' as const,
        limit: 20,
        offset: 10,
        sortBy: 'title' as const,
        sortOrder: 'asc' as const,
      };

      const result = ListPlansInputSchema.parse(input);
      expect(result).toEqual(input);
    });

    it('should apply defaults', () => {
      const input = {};

      const result = ListPlansInputSchema.parse(input);
      expect(result.limit).toBe(10);
      expect(result.offset).toBe(0);
      expect(result.sortBy).toBe('createdAt');
      expect(result.sortOrder).toBe('desc');
    });

    it('should reject limit out of range', () => {
      expect(() => ListPlansInputSchema.parse({ limit: 0 })).toThrow();
      expect(() => ListPlansInputSchema.parse({ limit: 101 })).toThrow();
    });

    it('should reject negative offset', () => {
      expect(() => ListPlansInputSchema.parse({ offset: -1 })).toThrow();
    });

    it('should reject invalid sortBy value', () => {
      expect(() => ListPlansInputSchema.parse({ sortBy: 'invalid' })).toThrow();
    });
  });

  describe('GetPlanDetailInputSchema', () => {
    it('should validate correct input', () => {
      const input = { planId: 'plan-123' };
      const result = GetPlanDetailInputSchema.parse(input);
      expect(result).toEqual(input);
    });

    it('should reject empty planId', () => {
      expect(() => GetPlanDetailInputSchema.parse({ planId: '' })).toThrow();
    });
  });

  describe('UpdateSectionInputSchema', () => {
    it('should validate correct input with all optional fields', () => {
      const input = {
        sectionId: 'section-123',
        title: 'New Title',
        content: 'New content',
        sectionType: 'executive_summary',
        metadata: '{"key": "value"}',
      };

      const result = UpdateSectionInputSchema.parse(input);
      expect(result).toEqual(input);
    });

    it('should validate with only required fields', () => {
      const input = {
        sectionId: 'section-123',
      };

      const result = UpdateSectionInputSchema.parse(input);
      expect(result.sectionId).toBe('section-123');
    });

    it('should reject empty sectionId', () => {
      expect(() => UpdateSectionInputSchema.parse({ sectionId: '' })).toThrow();
    });

    it('should reject empty title if provided', () => {
      expect(() => UpdateSectionInputSchema.parse({
        sectionId: 'section-123',
        title: '',
      })).toThrow();
    });
  });

  describe('RegenerateSectionInputSchema', () => {
    it('should validate correct input with all fields', () => {
      const input = {
        sectionId: 'section-123',
        prompt: 'Make it better',
        temperature: 0.8,
      };

      const result = RegenerateSectionInputSchema.parse(input);
      expect(result).toEqual(input);
    });

    it('should apply default temperature', () => {
      const input = {
        sectionId: 'section-123',
      };

      const result = RegenerateSectionInputSchema.parse(input);
      expect(result.temperature).toBe(0.7);
    });

    it('should reject temperature out of range', () => {
      expect(() => RegenerateSectionInputSchema.parse({
        sectionId: 'section-123',
        temperature: -0.1,
      })).toThrow();

      expect(() => RegenerateSectionInputSchema.parse({
        sectionId: 'section-123',
        temperature: 2.1,
      })).toThrow();
    });

    it('should accept temperature at boundaries', () => {
      const min = RegenerateSectionInputSchema.parse({
        sectionId: 'section-123',
        temperature: 0,
      });
      expect(min.temperature).toBe(0);

      const max = RegenerateSectionInputSchema.parse({
        sectionId: 'section-123',
        temperature: 2,
      });
      expect(max.temperature).toBe(2);
    });
  });

  describe('SaveManualEditsInputSchema', () => {
    it('should validate correct input', () => {
      const input = {
        planId: 'plan-123',
        sectionId: 'section-123',
        content: 'Manually edited content',
      };

      const result = SaveManualEditsInputSchema.parse(input);
      expect(result).toEqual(input);
    });

    it('should reject empty planId', () => {
      expect(() => SaveManualEditsInputSchema.parse({
        planId: '',
        sectionId: 'section-123',
        content: 'Content',
      })).toThrow();
    });

    it('should reject empty sectionId', () => {
      expect(() => SaveManualEditsInputSchema.parse({
        planId: 'plan-123',
        sectionId: '',
        content: 'Content',
      })).toThrow();
    });

    it('should reject empty content', () => {
      expect(() => SaveManualEditsInputSchema.parse({
        planId: 'plan-123',
        sectionId: 'section-123',
        content: '',
      })).toThrow();
    });
  });
});
