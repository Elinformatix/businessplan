# Next.js + tRPC + Prisma + React Query

A full-stack Next.js application with tRPC, Prisma, and React Query integration.

## Features

- **tRPC** - End-to-end typesafe APIs
- **Prisma** - Type-safe database client
- **React Query** - Powerful data synchronization
- **SuperJSON** - Automatic serialization of complex types
- **Toast Notifications** - User feedback for mutations
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database

### Installation

1. Install dependencies:

```bash
npm install
```

2. Set up your database:

```bash
cp .env.example .env
# Edit .env and add your DATABASE_URL
```

3. Generate Prisma client and push schema:

```bash
npm run db:generate
npm run db:push
```

4. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
src/
├── app/
│   ├── api/trpc/[trpc]/   # tRPC API route handler
│   ├── layout.tsx          # Root layout with providers
│   └── page.tsx            # Home page with demo
├── components/
│   └── providers/          # React providers
│       ├── providers.tsx   # Combined providers
│       ├── trpc-provider.tsx
│       └── toast-provider.tsx
├── lib/
│   ├── trpc/              # tRPC client configuration
│   ├── hooks/             # Custom React hooks
│   └── prisma.ts          # Prisma client singleton
└── server/
    ├── routers/           # tRPC routers
    │   ├── _app.ts       # Main app router
    │   └── user.ts       # User router example
    └── trpc/
        ├── context.ts    # tRPC context with Prisma
        └── trpc.ts       # tRPC initialization & procedures
```

## tRPC Usage

### Creating Procedures

**Public Procedure** (no authentication):
```typescript
export const myRouter = router({
  getData: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.prisma.model.findUnique({
        where: { id: input.id }
      })
    }),
})
```

**Protected Procedure** (requires authentication):
```typescript
export const myRouter = router({
  createData: protectedProcedure
    .input(z.object({ name: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.model.create({
        data: { name: input.name }
      })
    }),
})
```

### Using tRPC in Components

```typescript
'use client'

import { trpc } from '@/lib/trpc/client'
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'

export default function MyComponent() {
  const { withToast } = useMutationFeedback()
  
  // Query
  const { data } = trpc.myRouter.getData.useQuery({ id: '123' })
  
  // Mutation with toast feedback
  const createMutation = trpc.myRouter.createData.useMutation()
  
  const handleCreate = async () => {
    await withToast(
      createMutation.mutateAsync({ name: 'Test' }),
      {
        loading: 'Creating...',
        success: 'Created successfully!',
        error: 'Failed to create'
      }
    )
  }
  
  return <div>{/* Your component */}</div>
}
```

## Database Scripts

- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create a new migration
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio

## Environment Variables

Create a `.env` file with:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

## Features Implemented

- ✅ tRPC server with SuperJSON transformer
- ✅ Error formatting with Zod validation
- ✅ Public and protected procedure helpers
- ✅ Prisma context integration
- ✅ Next.js App Router API handler
- ✅ React Query client setup
- ✅ Toast system for mutation feedback
- ✅ Example user CRUD operations
- ✅ TypeScript strict mode
- ✅ Tailwind CSS styling
