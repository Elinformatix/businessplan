# AI Service Integration

A comprehensive AI generation service built with OpenAI, Zod, and tRPC for generating structured business plans.

## Features

- **OpenAI SDK Integration**: Fully configured OpenAI client with typed environment variables
- **Zod Schemas**: Complete type-safe validation for briefing data and business plan responses
- **tRPC Router**: Type-safe API procedures for generating and regenerating business plan sections
- **Mock Fallback**: Automatic fallback to mock responses when OpenAI API key is not configured
- **Structured Output**: Generates executive summary, market analysis, strategy, and financial plans
- **Section Regeneration**: Regenerate individual sections with context from existing plan
- **Error Handling**: Comprehensive error handling with logging and timeout management
- **TypeScript**: Fully typed with strict TypeScript configuration

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

### Environment Variables

- `OPENAI_API_KEY` (optional): Your OpenAI API key. If not provided, the service uses mock responses
- `OPENAI_MODEL` (default: `gpt-4o`): The OpenAI model to use
- `OPENAI_TEMPERATURE` (default: `0.7`): Temperature for generation (0-2)
- `OPENAI_MAX_TOKENS` (default: `4000`): Maximum tokens per response
- `OPENAI_TIMEOUT_MS` (default: `60000`): Request timeout in milliseconds
- `NODE_ENV` (default: `development`): Environment mode

## Usage

### Development Mode (with Mock Responses)

If `OPENAI_API_KEY` is not set, the service automatically uses mock responses:

```typescript
import { planGeneratorService } from './services/ai/plan-generator.js';
import type { BriefingData } from './schemas/briefing.schema.js';

const briefing: BriefingData = {
  businessName: 'TechStart Inc',
  industry: 'Software as a Service',
  targetMarket: 'Small to medium-sized businesses',
  businessModel: 'Subscription-based SaaS platform',
  uniqueValueProposition: 'Streamlined project management with AI assistance',
  competitiveAdvantages: ['AI-powered insights', 'Intuitive UX', 'Affordable pricing'],
  fundingRequirements: 500000,
  timeHorizon: '3-year',
  additionalContext: 'Focus on remote teams',
};

// Generate full business plan
const plan = await planGeneratorService.generateFullPlan(briefing);
```

### Production Mode (with OpenAI)

Set your `OPENAI_API_KEY` in `.env`:

```
OPENAI_API_KEY=sk-...
```

The service will automatically use OpenAI for generation.

### Using tRPC Router

```typescript
import { appRouter } from './trpc/router.js';
import type { BriefingData } from './schemas/briefing.schema.js';

// Create a caller
const caller = appRouter.createCaller({});

// Generate a business plan
const plan = await caller.generatePlan({
  businessName: 'TechStart Inc',
  industry: 'Software as a Service',
  targetMarket: 'Small to medium-sized businesses',
  timeHorizon: '3-year',
});

// Regenerate a specific section
const updatedMarketAnalysis = await caller.regenerateSection({
  section: 'marketAnalysis',
  briefing: {
    businessName: 'TechStart Inc',
    industry: 'Software as a Service',
    targetMarket: 'Small to medium-sized businesses',
    timeHorizon: '3-year',
  },
  existingPlan: plan,
});
```

### Regenerating Individual Sections

```typescript
import { planGeneratorService } from './services/ai/plan-generator.js';

// Regenerate just the executive summary
const executiveSummary = await planGeneratorService.regenerateSection(
  'executiveSummary',
  briefing,
  existingPlan
);

// Available sections: 'executiveSummary', 'marketAnalysis', 'strategy', 'financialPlan'
```

## Project Structure

```
src/
├── config/
│   └── env.ts                    # Typed environment variable configuration
├── schemas/
│   ├── briefing.schema.ts        # Input briefing data schema
│   └── plan.schema.ts            # Business plan output schemas
├── services/
│   ├── ai/
│   │   ├── openai-client.ts      # OpenAI client wrapper
│   │   ├── plan-generator.ts     # Main plan generation service
│   │   └── mock-responses.ts     # Fallback mock data generators
│   └── prompts/
│       └── templates.ts          # Prompt templates for AI generation
├── trpc/
│   └── router.ts                 # tRPC procedures and router
├── utils/
│   └── logger.ts                 # Winston logger configuration
└── index.ts                      # Main entry point and exports
```

## Business Plan Structure

The generated business plan includes:

### Executive Summary
- Overview
- Mission statement
- Keys to success
- Financial highlights

### Market Analysis
- Industry overview
- Target market segments
- Market trends
- Competitive analysis
- SWOT analysis

### Strategy
- Business model
- Revenue streams
- Marketing strategy
- Operations strategy
- Milestones

### Financial Plan
- Startup costs
- Revenue projections
- Expense projections
- Profitability analysis
- Funding requirements

## Error Handling

The service includes comprehensive error handling:

- **OpenAI API Errors**: Handles rate limits, authentication errors, and service errors
- **Validation Errors**: Zod validation for all inputs and outputs
- **Timeout Management**: Configurable timeouts for long-running requests
- **Logging**: Structured logging with Winston for debugging and monitoring

## Development

```bash
# Type checking
npm run typecheck

# Linting
npm run lint

# Formatting
npm run format

# Development mode with auto-reload
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## Testing Without API Key

The service is designed to work without an OpenAI API key for development and testing:

1. Don't set `OPENAI_API_KEY` in your `.env` file
2. The service will automatically use mock responses
3. All schemas and types remain the same
4. Perfect for testing integrations and UI development

## License

ISC
