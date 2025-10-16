# Business Plan Manager

A modern business plan management application built with Next.js 15, featuring AI-ready infrastructure for generating and managing business plan sections.

## Features

✅ **Validated Briefing Intake Form**

- React Hook Form with Zod validation
- Type-safe inputs with error handling
- Create business plans with title, description, industry, and target audience

✅ **Plan List View**

- Display all saved plans with metadata
- Card-based responsive layout
- Status badges and last updated timestamps
- Empty state with call-to-action

✅ **Plan Detail Page**

- Tabbed interface for navigating sections
- Editable section titles, summaries, and content
- Lock/unlock sections to prevent accidental edits
- Track regeneration count and last generated timestamp

✅ **Section Management**

- Save individual sections with optimistic updates
- Regenerate sections (AI placeholder ready)
- Loading indicators for all async operations
- Toast notifications for success/error feedback

✅ **Responsive Design**

- Mobile-first approach with Tailwind CSS
- Breakpoint-aware layouts (sm, md, lg, xl)
- Clean, modern UI with shadcn/ui components

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Form Handling**: React Hook Form + Zod
- **Database**: Prisma ORM + SQLite
- **API Layer**: tRPC v11 with React Query
- **Notifications**: Sonner (toast)
- **Theming**: next-themes (dark mode support)
- **Code Quality**: ESLint + Prettier

## Getting Started

### Prerequisites

- Node.js 18+ or 20+
- npm, yarn, or pnpm

### Installation

```bash
npm install
```

### Database Setup

```bash
# Push the Prisma schema to the database
npm run db:push

# (Optional) Open Prisma Studio to view/edit data
npm run db:studio
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

### Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run db:push` - Push Prisma schema to database
- `npm run db:migrate` - Create and run database migrations
- `npm run db:generate` - Generate Prisma Client
- `npm run db:studio` - Open Prisma Studio

## Project Structure

```
.
├── app/                          # Next.js App Router pages
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Landing page
│   ├── plans/
│   │   ├── page.tsx            # Plans list page
│   │   ├── new/page.tsx        # Create new plan page
│   │   └── [id]/page.tsx       # Plan detail page
│   └── api/
│       └── trpc/[trpc]/route.ts # tRPC API endpoint
├── components/
│   ├── plans/
│   │   ├── briefing-form.tsx   # Plan creation form
│   │   ├── plan-list.tsx       # Plans list component
│   │   └── plan-detail.tsx     # Plan detail view
│   ├── providers/
│   │   └── trpc-provider.tsx   # tRPC + React Query provider
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── schemas/
│   │   └── plans.ts            # Zod schemas for validation
│   ├── trpc/
│   │   ├── init.ts             # tRPC initialization
│   │   └── client.ts           # tRPC client setup
│   ├── prisma.ts               # Prisma client instance
│   └── utils.ts                # Utility functions
├── server/
│   └── routers/
│       ├── _app.ts             # Root tRPC router
│       └── plans.ts            # Plans router with CRUD operations
├── prisma/
│   └── schema.prisma           # Database schema
└── package.json
```

## Database Schema

### BusinessPlan

- Core business plan entity
- Fields: title, description, industry, targetAudience, status
- Relations: sections[], briefings[]

### PlanSection

- Individual sections within a business plan
- Fields: key, title, summary, content, position, isLocked
- Includes regeneration tracking
- Predefined section types: executive_summary, market_analysis, etc.

### StoredBriefing

- Prompts and responses for AI generation
- Links to plans and sections
- Metadata for tracking AI model info

## API Routes (tRPC)

### Plans Router

- `plans.create` - Create a new business plan with default sections
- `plans.getAll` - Get all plans with sections
- `plans.getById` - Get a single plan with full details
- `plans.update` - Update plan metadata
- `plans.delete` - Delete a plan
- `plans.updateSection` - Update a section's content
- `plans.regenerateSection` - Regenerate section content (AI placeholder)

## Features in Detail

### Briefing Intake Form

The briefing form (`/plans/new`) collects initial information:

- **Title** (required): Descriptive name for the plan
- **Description**: Optional detailed description
- **Industry**: Business industry/sector
- **Target Audience**: Primary customer/user segment

Form validation ensures data quality before submission.

### Plan List

The plans list (`/plans`) displays all created plans in a responsive card grid:

- Shows title, description, industry
- Displays status badges (draft, completed, archived)
- Shows last updated timestamp
- Links to detail view
- Empty state with "Create Plan" CTA

### Plan Detail View

The detail page (`/plans/[id]`) provides comprehensive section management:

- Tabbed navigation between sections
- Editable title, summary, and content per section
- Lock/unlock toggle to prevent accidental edits
- Save button with loading state
- Regenerate button for AI-powered content updates
- Delete plan with confirmation dialog
- Track regeneration history

### Optimistic Updates

The application uses React Query's optimistic update patterns:

- Immediate UI feedback on mutations
- Loading spinners for async operations
- Toast notifications for success/error states
- Automatic cache invalidation and refetching

### Responsive Design

Mobile-first responsive design with Tailwind breakpoints:

- Single column on mobile (< 640px)
- Two columns on tablet (md: 768px+)
- Three columns on desktop (lg: 1024px+)
- Fluid typography and spacing
- Touch-friendly interactive elements

## AI Integration (Ready)

The application is structured to integrate AI services:

- `regenerateSection` mutation is a placeholder for AI calls
- Metadata tracking for AI model info
- Section-level regeneration with prompts
- Lock mechanism to preserve human-edited content

To integrate AI:

1. Add your AI service/API client
2. Update `server/routers/plans.ts` regenerateSection mutation
3. Pass prompts and context to your AI service
4. Store AI metadata in the briefing records

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"
```

Additional variables for future AI integration:

```env
OPENAI_API_KEY=your_key_here
ANTHROPIC_API_KEY=your_key_here
```

## Contributing

1. Follow the existing code style (enforced by Prettier)
2. Ensure TypeScript types are properly defined
3. Test responsive behavior across breakpoints
4. Add form validation with Zod schemas
5. Use tRPC for API endpoints
6. Include loading and error states

## License

MIT
