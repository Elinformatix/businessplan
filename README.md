# Business Plan Generator - Database Layer

This project establishes a database layer using Prisma and SQLite with shared validation schemas using Zod.

## Database Schema

The database consists of three main models:

### BusinessPlan

- Represents a business plan with core metadata
- Fields: title, description, industry, targetAudience, status
- Tracks generation metadata: lastGeneratedAt, regenerationCount
- Has relations to PlanSection and StoredBriefing

### PlanSection

- Represents individual sections of a business plan
- Fields: key (unique identifier), title, summary, content, position
- Supports locking sections to prevent regeneration: isLocked
- Tracks generation metadata: lastGeneratedAt, regenerationCount
- Linked to parent BusinessPlan with cascade delete

### StoredBriefing

- Stores briefing data including prompts and AI-generated responses
- Fields: label, prompt, response, notes, metadata (JSON string)
- Can be linked to a specific plan or section
- Tracks regeneration metadata: lastRegeneratedAt, regenerationCount
- Supports flexible metadata storage for AI generation parameters (stored as JSON string)

## Getting Started

### Installation

```bash
npm install
```

### Environment Setup

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. The default SQLite configuration will work out of the box with the database stored at `prisma/dev.db`.

### Database Setup

Generate the Prisma client:

```bash
npm run prisma:generate
```

Create the database and run migrations:

```bash
npm run prisma:migrate
```

When prompted for a migration name, enter something descriptive like `init` or `initial-schema`.

Seed the database with sample data:

```bash
npm run prisma:seed
```

## Usage

### Prisma Client

Import the Prisma client helper:

```typescript
import prisma from './src/lib/prisma';

// Query plans with relations
const plans = await prisma.businessPlan.findMany({
  include: {
    sections: true,
    briefings: true,
  },
});

// Create a new plan with sections
const plan = await prisma.businessPlan.create({
  data: {
    title: 'My Business Plan',
    description: 'A plan for my startup',
    industry: 'Technology',
    sections: {
      create: [
        {
          key: 'executive_summary',
          title: 'Executive Summary',
          position: 1,
        },
      ],
    },
  },
});

// Update regeneration metadata
await prisma.planSection.update({
  where: { id: sectionId },
  data: {
    regenerationCount: { increment: 1 },
    lastGeneratedAt: new Date(),
  },
});
```

### Zod Schemas

Import and use the shared validation schemas:

```typescript
import {
  createBusinessPlanSchema,
  createStoredBriefingSchema,
  sectionKeySchema,
  type BusinessPlan,
  type PlanSection,
  type StoredBriefing,
} from './src/domain/plans';

// Validate API input
const validatedInput = createBusinessPlanSchema.parse({
  title: 'New Plan',
  description: 'Plan description',
  status: 'draft',
});

// Use types for type safety
const plan: BusinessPlan = {
  id: 'abc123',
  title: 'My Plan',
  status: 'draft',
  regenerationCount: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
};
```

## Available Scripts

- `npm run build` - Compile TypeScript
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed the database with sample data

## Schema Overview

### Section Keys (Standard)

Predefined section keys for common business plan sections:

- `executive_summary`
- `market_analysis`
- `competitive_analysis`
- `business_model`
- `marketing_strategy`
- `operations_plan`
- `management_team`
- `financial_projections`
- `funding_requirements`
- `risk_analysis`
- `milestones`
- `appendix`

### Plan Status

- `draft` - Plan is being worked on
- `completed` - Plan is finalized
- `archived` - Plan is archived

## Regeneration Tracking

All models track regeneration metadata to support AI content generation:

**PlanSection:**

- `regenerationCount` - Number of times the section has been regenerated
- `lastGeneratedAt` - Timestamp of last generation
- `isLocked` - Prevents regeneration when true

**StoredBriefing:**

- `regenerationCount` - Number of times regenerated
- `lastRegeneratedAt` - Timestamp of last regeneration
- `metadata` - JSON string field for AI generation parameters (model, temperature, tokens, etc.)

**BusinessPlan:**

- `regenerationCount` - Number of times the plan has been regenerated
- `lastGeneratedAt` - Timestamp of last generation

## Briefing Metadata

The `metadata` field in StoredBriefing is stored as a JSON string and supports structured data including:

- `source` - Origin of the briefing (e.g., "user_input", "ai_generated")
- `model` - AI model used for generation
- `temperature` - Temperature parameter used
- `confidence` - Confidence score (0-1)
- `tokens` - Token count for the generation
- `additionalContext` - Additional context data as key-value pairs

**Example:**

```typescript
// When creating a briefing, stringify the metadata
const briefing = await prisma.storedBriefing.create({
  data: {
    planId: 'plan-id',
    label: 'My Briefing',
    prompt: 'Generate content...',
    metadata: JSON.stringify({
      source: 'ai_generated',
      model: 'gpt-4',
      temperature: 0.7,
    }),
  },
});

// When reading, parse the metadata
const parsedMetadata = briefing.metadata ? JSON.parse(briefing.metadata) : null;
```
