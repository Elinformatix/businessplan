import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.storedBriefing.deleteMany();
  await prisma.planSection.deleteMany();
  await prisma.businessPlan.deleteMany();

  const plan = await prisma.businessPlan.create({
    data: {
      title: 'Tech Startup Business Plan',
      description: 'A comprehensive business plan for a technology startup',
      industry: 'Technology',
      targetAudience: 'B2B Software Companies',
      status: 'draft',
      regenerationCount: 1,
      lastGeneratedAt: new Date(),
      sections: {
        create: [
          {
            key: 'executive_summary',
            title: 'Executive Summary',
            summary: 'Overview of the business and its objectives',
            content:
              'This section provides a high-level overview of the business plan...',
            position: 1,
            isLocked: false,
            regenerationCount: 1,
            lastGeneratedAt: new Date(),
          },
          {
            key: 'market_analysis',
            title: 'Market Analysis',
            summary: 'Analysis of target market and industry trends',
            content: 'The target market consists of...',
            position: 2,
            isLocked: false,
            regenerationCount: 1,
            lastGeneratedAt: new Date(),
          },
          {
            key: 'financial_projections',
            title: 'Financial Projections',
            summary: 'Revenue and expense forecasts',
            content: 'Based on market research and industry benchmarks...',
            position: 3,
            isLocked: false,
          },
        ],
      },
    },
    include: {
      sections: true,
    },
  });

  const briefing = await prisma.storedBriefing.create({
    data: {
      planId: plan.id,
      label: 'Company Overview',
      prompt:
        'Provide a detailed overview of the company, its mission, and vision.',
      response:
        'Our company aims to revolutionize the way businesses handle automation...',
      notes: 'Initial briefing for the business plan',
      metadata: JSON.stringify({
        source: 'user_input',
        confidence: 0.95,
      }),
      regenerationCount: 1,
      lastRegeneratedAt: new Date(),
    },
  });

  const executiveSummary = plan.sections.find(
    (section) => section.key === 'executive_summary',
  );

  if (executiveSummary) {
    await prisma.storedBriefing.create({
      data: {
        planId: plan.id,
        sectionId: executiveSummary.id,
        label: 'Executive Summary Draft',
        prompt:
          'Draft the executive summary based on the latest company briefing.',
        response:
          'The executive summary captures the mission, market position, and financial outlook...',
        metadata: JSON.stringify({
          source: 'ai_generated',
          model: 'gpt-4',
          temperature: 0.7,
        }),
      },
    });
  }

  console.log('Seed data created successfully!');
  console.log('Plan:', plan.title);
  console.log('Sections:', plan.sections.length);
  console.log('Stored briefings:', await prisma.storedBriefing.count());
  console.log('Primary briefing:', briefing.label);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
