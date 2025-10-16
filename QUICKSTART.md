# Quick Start Guide

This guide will help you get started with the Business Plan Lifecycle tRPC API in under 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn

## Installation

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate
```

## Verify Installation

```bash
# Run tests
npm run test:run

# Type check
npm run typecheck

# Build
npm run build
```

All commands should complete successfully with no errors.

## Using the API

### Method 1: Direct Caller (for testing)

```typescript
import { appRouter } from './src/trpc/appRouter.js';
import { createContext } from './src/trpc/context.js';

const ctx = createContext();
const caller = appRouter.createCaller(ctx);

// Create a business plan
const plan = await caller.businessPlan.createBriefingAndPlan({
  title: 'My Startup',
  briefing: 'A revolutionary AI-powered SaaS platform for business automation',
  generateSections: true,
});

console.log('Created plan:', plan.id);
console.log('Generated sections:', plan.sections.length);

// List all plans
const plans = await caller.businessPlan.listPlans({
  limit: 10,
  offset: 0,
});

console.log('Total plans:', plans.total);

// Get plan details
const detailedPlan = await caller.businessPlan.getPlanDetail({
  planId: plan.id,
});

// Update a section
if (detailedPlan.sections.length > 0) {
  const updatedSection = await caller.businessPlan.updateSection({
    sectionId: detailedPlan.sections[0].id,
    title: 'Updated Executive Summary',
  });
  
  console.log('Updated section version:', updatedSection.version);
}

// Regenerate a section with AI
if (detailedPlan.sections.length > 0) {
  const regenerated = await caller.businessPlan.regenerateSection({
    sectionId: detailedPlan.sections[0].id,
    prompt: 'Make it more focused on innovation',
    temperature: 0.8,
  });
  
  console.log('Regenerated content:', regenerated.content.substring(0, 100));
}

// Save manual edits
if (detailedPlan.sections.length > 0) {
  const edited = await caller.businessPlan.saveManualEdits({
    planId: plan.id,
    sectionId: detailedPlan.sections[0].id,
    content: 'This is my manually edited content',
  });
  
  console.log('Saved manual edits, version:', edited.version);
}
```

### Method 2: HTTP Server (for production)

First, install the adapter:
```bash
npm install @trpc/server
```

Then create a server:

```typescript
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import { appRouter } from './src/trpc/appRouter.js';
import { createContext } from './src/trpc/context.js';

const server = createHTTPServer({
  router: appRouter,
  createContext,
});

server.listen(3000);
console.log('Server running on http://localhost:3000');
```

### Method 3: Next.js Integration

```typescript
// pages/api/trpc/[trpc].ts
import { createNextApiHandler } from '@trpc/server/adapters/next';
import { appRouter } from '../../../src/trpc/appRouter';
import { createContext } from '../../../src/trpc/context';

export default createNextApiHandler({
  router: appRouter,
  createContext,
});
```

## Frontend Usage

Install the tRPC client:
```bash
npm install @trpc/client
```

Use the type-safe client:

```typescript
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './server';

const client = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:3000/trpc',
    }),
  ],
});

// Fully type-safe API calls!
const plan = await client.businessPlan.createBriefingAndPlan.mutate({
  title: 'My Business Plan',
  briefing: 'A detailed description of my business',
  generateSections: true,
});
```

## Available Procedures

### Queries (read operations)
- `businessPlan.listPlans` - List all plans with pagination
- `businessPlan.getPlanDetail` - Get a single plan with sections

### Mutations (write operations)
- `businessPlan.createBriefingAndPlan` - Create a new plan
- `businessPlan.updateSection` - Update section metadata
- `businessPlan.regenerateSection` - Regenerate section with AI
- `businessPlan.saveManualEdits` - Save user's manual edits

## Customization

### Replace Mock AI Service

Edit `src/trpc/context.ts`:

```typescript
import { MyRealAIService } from './services/myRealAI.service.js';

export const createContext = (opts?: CreateContextOptions): Context => {
  return {
    prisma,
    aiService: new MyRealAIService(), // Replace here
    requestId: opts?.requestId || generateRequestId(),
  };
};
```

Your service must implement the `AIGenerationService` interface.

### Add Authentication

Add auth middleware in `src/trpc/trpc.ts`:

```typescript
const authMiddleware = t.middleware(async ({ ctx, next }) => {
  // Check authentication
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, userId: ctx.userId } });
});

export const protectedProcedure = publicProcedure.use(authMiddleware);
```

### Use PostgreSQL

Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Update `.env`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

Run migrations:
```bash
npm run prisma:migrate
```

## Troubleshooting

### Tests Fail
Make sure database is migrated:
```bash
npm run prisma:migrate
```

### Type Errors
Regenerate Prisma client:
```bash
npm run prisma:generate
```

### Import Errors
Make sure you're using `.js` extensions in imports (required for ESM).

## Next Steps

1. Read `README.md` for detailed API documentation
2. Check `IMPLEMENTATION.md` for architecture details
3. Browse `src/__tests__/` for usage examples
4. Customize the AI service for your needs
5. Add authentication and authorization
6. Deploy to production!

## Need Help?

- Check the tests in `src/__tests__/` for examples
- Read tRPC docs: https://trpc.io
- Read Prisma docs: https://www.prisma.io
- Read Zod docs: https://zod.dev
