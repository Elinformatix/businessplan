export interface GenerateSectionOptions {
  briefing: string;
  sectionType: string;
  sectionTitle: string;
  prompt?: string;
  temperature?: number;
}

export interface GeneratedSection {
  title: string;
  content: string;
  sectionType: string;
}

export interface AIGenerationService {
  generateSections(briefing: string): Promise<GeneratedSection[]>;
  regenerateSection(options: GenerateSectionOptions): Promise<string>;
}

export class MockAIGenerationService implements AIGenerationService {
  async generateSections(briefing: string): Promise<GeneratedSection[]> {
    const sections: GeneratedSection[] = [
      {
        title: 'Executive Summary',
        content: `Based on the briefing: "${briefing.substring(0, 50)}..."\n\nThis is an auto-generated executive summary that provides a high-level overview of the business plan.`,
        sectionType: 'executive_summary',
      },
      {
        title: 'Market Analysis',
        content: `Market analysis generated from briefing context. This section covers target market, competition, and market opportunities.`,
        sectionType: 'market_analysis',
      },
      {
        title: 'Financial Projections',
        content: `Financial projections based on the business model described in the briefing. Includes revenue forecasts and expense estimates.`,
        sectionType: 'financial_projections',
      },
      {
        title: 'Implementation Strategy',
        content: `Step-by-step implementation strategy for executing the business plan successfully.`,
        sectionType: 'implementation_strategy',
      },
    ];

    return sections;
  }

  async regenerateSection(options: GenerateSectionOptions): Promise<string> {
    const { briefing, sectionType, sectionTitle, prompt, temperature = 0.7 } = options;
    
    let regeneratedContent = `Regenerated content for ${sectionTitle} (${sectionType})\n\n`;
    regeneratedContent += `Temperature: ${temperature}\n`;
    regeneratedContent += `Briefing context: ${briefing.substring(0, 100)}...\n\n`;
    
    if (prompt) {
      regeneratedContent += `Custom prompt applied: ${prompt}\n\n`;
    }
    
    regeneratedContent += `This is a mock regenerated section with improved content based on the latest requirements and feedback.`;
    
    return regeneratedContent;
  }
}

export const aiGenerationService = new MockAIGenerationService();
