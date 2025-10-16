# Business Plan Lifecycle Management

A comprehensive tRPC-based API for managing business plan lifecycle with AI-powered content generation.

## Features

- **tRPC Router**: Type-safe API with full TypeScript support
- **Prisma ORM**: Database management with SQLite (easily configurable for other databases)
- **Zod Validation**: Comprehensive input/output validation
- **AI Integration**: Pluggable AI service for content generation
- **Transaction Support**: Atomic operations for data integrity
- **Middleware**: Request logging and error normalization
- **Comprehensive Tests**: Unit and integration tests with Vitest

## Project Structure

```
├── prisma/
│   └── schema.prisma          # Prisma database schema
├── src/
│   ├── __tests__/             # Test files
│   │   ├── businessPlan.router.test.ts
│   │   ├── aiGeneration.service.test.ts
│   │   └── schemas.test.ts
│   ├── schemas/               # Zod validation schemas
│   │   └── businessPlan.schema.ts
│   ├── services/              # Business logic services
│   │   ├── aiGeneration.service.ts
│   │   └── prisma.service.ts
│   ├── trpc/                  # tRPC configuration
│   │   ├── routers/
│   │   │   └── businessPlan.router.ts
│   │   ├── appRouter.ts
│   │   ├── context.ts
│   │   └── trpc.ts
│   └── index.ts               # Exports for frontend use
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Installation

```bash
npm install
```

## Setup

1. Copy the environment file:
```bash
cp .env.example .env
```

2. Generate Prisma client:
```bash
npm run prisma:generate
```

3. Run database migrations:
```bash
npm run prisma:migrate
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:coverage` - Run tests with coverage report
- `npm run typecheck` - Type check without building
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## API Procedures

### `businessPlan.createBriefingAndPlan`

Creates a new business plan with optional AI-generated sections.

**Input:**
```typescript
{
  title: string;              // Plan title (1-200 chars)
  briefing: string;           // Detailed briefing (min 10 chars)
  generateSections?: boolean; // Auto-generate sections with AI (default: false)
}
```

**Output:**
```typescript
{
  id: string;
  title: string;
  briefing: string;
  status: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
  createdAt: Date;
  updatedAt: Date;
  sections: PlanSection[];
}
```

### `businessPlan.listPlans`

Lists business plans with pagination and filtering.

**Input:**
```typescript
{
  status?: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
  limit?: number;    // 1-100, default: 10
  offset?: number;   // default: 0
  sortBy?: 'createdAt' | 'updatedAt' | 'title'; // default: 'createdAt'
  sortOrder?: 'asc' | 'desc'; // default: 'desc'
}
```

**Output:**
```typescript
{
  plans: BusinessPlan[];
  total: number;
  hasMore: boolean;
}
```

### `businessPlan.getPlanDetail`

Retrieves a single business plan with all sections.

**Input:**
```typescript
{
  planId: string;
}
```

**Output:**
```typescript
{
  id: string;
  title: string;
  briefing: string;
  status: PlanStatus;
  createdAt: Date;
  updatedAt: Date;
  sections: PlanSection[];
}
```

### `businessPlan.updateSection`

Updates a section's metadata (title, content, type, etc.).

**Input:**
```typescript
{
  sectionId: string;
  title?: string;
  content?: string;
  sectionType?: string;
  metadata?: string;
}
```

**Output:**
```typescript
PlanSection // with incremented version
```

### `businessPlan.regenerateSection`

Regenerates a section's content using AI.

**Input:**
```typescript
{
  sectionId: string;
  prompt?: string;        // Custom regeneration prompt
  temperature?: number;   // 0-2, default: 0.7
}
```

**Output:**
```typescript
PlanSection // with new content and incremented version
```

### `businessPlan.saveManualEdits`

Saves manual edits to a section with transaction support.

**Input:**
```typescript
{
  planId: string;
  sectionId: string;
  content: string;
}
```

**Output:**
```typescript
PlanSection // with updated content and incremented version
```

## Type-Safe Frontend Integration

Export types for frontend use:

```typescript
import type { AppRouter } from './src';
import type {
  CreateBriefingAndPlanInput,
  ListPlansInput,
  BusinessPlanWithSections,
  // ... other types
} from './src';
```

Use with tRPC client:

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

// Fully type-safe API calls
const plan = await client.businessPlan.createBriefingAndPlan.mutate({
  title: 'My Business Plan',
  briefing: 'A detailed description...',
  generateSections: true,
});
```

## Database Schema

### BusinessPlan
- `id`: Unique identifier (CUID)
- `title`: Plan title
- `briefing`: Detailed business briefing
- `status`: Plan status (DRAFT, IN_PROGRESS, COMPLETED, ARCHIVED)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### PlanSection
- `id`: Unique identifier (CUID)
- `planId`: Reference to business plan
- `title`: Section title
- `content`: Section content
- `version`: Version number (auto-incremented on updates)
- `order`: Display order
- `sectionType`: Section type (executive_summary, market_analysis, etc.)
- `metadata`: Optional JSON metadata
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## AI Service

The project includes a mock AI service that can be replaced with a real AI provider:

```typescript
export interface AIGenerationService {
  generateSections(briefing: string): Promise<GeneratedSection[]>;
  regenerateSection(options: GenerateSectionOptions): Promise<string>;
}
```

To integrate with OpenAI, Anthropic, or other AI providers, implement this interface and replace the mock service in `context.ts`.

## Testing

The project includes comprehensive tests:

- **Router Tests**: Test all tRPC procedures with mocked dependencies
- **Service Tests**: Test AI generation service
- **Schema Tests**: Test all Zod validation schemas

Run tests:
```bash
npm test
```

Generate coverage report:
```bash
npm run test:coverage
```

## Middleware

### Logging Middleware
Logs all incoming requests with timing information:
```
[req_123] → mutation businessPlan.createBriefingAndPlan
[req_123] ✓ mutation businessPlan.createBriefingAndPlan - 245ms
```

### Error Normalization Middleware
Catches all errors and normalizes them to tRPC errors with appropriate codes:
- Zod validation errors → `BAD_REQUEST`
- Not found errors → `NOT_FOUND`
- Uncaught errors → `INTERNAL_SERVER_ERROR`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run `npm run typecheck` and `npm test`
6. Submit a pull request

## License

ISC
