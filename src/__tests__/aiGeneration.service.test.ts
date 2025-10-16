import { describe, it, expect } from 'vitest';
import { MockAIGenerationService } from '../services/aiGeneration.service.js';

describe('AIGenerationService', () => {
  const service = new MockAIGenerationService();

  describe('generateSections', () => {
    it('should generate multiple sections from briefing', async () => {
      const briefing = 'A tech startup focused on AI-powered business automation';
      
      const sections = await service.generateSections(briefing);
      
      expect(sections).toBeDefined();
      expect(sections.length).toBeGreaterThan(0);
      expect(sections[0]).toHaveProperty('title');
      expect(sections[0]).toHaveProperty('content');
      expect(sections[0]).toHaveProperty('sectionType');
    });

    it('should generate standard sections', async () => {
      const briefing = 'Test briefing';
      
      const sections = await service.generateSections(briefing);
      
      const sectionTypes = sections.map(s => s.sectionType);
      expect(sectionTypes).toContain('executive_summary');
      expect(sectionTypes).toContain('market_analysis');
      expect(sectionTypes).toContain('financial_projections');
      expect(sectionTypes).toContain('implementation_strategy');
    });

    it('should include briefing context in generated content', async () => {
      const briefing = 'Unique briefing content that should appear';
      
      const sections = await service.generateSections(briefing);
      
      const firstSection = sections[0];
      expect(firstSection.content).toContain('briefing');
    });
  });

  describe('regenerateSection', () => {
    it('should regenerate section with custom options', async () => {
      const options = {
        briefing: 'Test briefing',
        sectionType: 'executive_summary',
        sectionTitle: 'Executive Summary',
        prompt: 'Make it more concise',
        temperature: 0.5,
      };
      
      const content = await service.regenerateSection(options);
      
      expect(content).toBeDefined();
      expect(typeof content).toBe('string');
      expect(content.length).toBeGreaterThan(0);
    });

    it('should include temperature in regenerated content', async () => {
      const options = {
        briefing: 'Test briefing',
        sectionType: 'market_analysis',
        sectionTitle: 'Market Analysis',
        temperature: 0.9,
      };
      
      const content = await service.regenerateSection(options);
      
      expect(content).toContain('0.9');
    });

    it('should include custom prompt when provided', async () => {
      const options = {
        briefing: 'Test briefing',
        sectionType: 'financial_projections',
        sectionTitle: 'Financial Projections',
        prompt: 'Focus on year-over-year growth',
      };
      
      const content = await service.regenerateSection(options);
      
      expect(content).toContain('Focus on year-over-year growth');
    });

    it('should use default temperature when not provided', async () => {
      const options = {
        briefing: 'Test briefing',
        sectionType: 'implementation_strategy',
        sectionTitle: 'Implementation Strategy',
      };
      
      const content = await service.regenerateSection(options);
      
      expect(content).toContain('0.7');
    });
  });
});
