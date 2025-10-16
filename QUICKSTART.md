# Quick Start Guide

Get up and running with this tRPC + Next.js project in minutes.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database (local or hosted)
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your database connection string:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
```

### 3. Initialize Database

Generate the Prisma client:

```bash
npm run db:generate
```

Push the schema to your database:

```bash
npm run db:push
```

> **Note**: For production, use `npm run db:migrate` instead of `db:push`

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## What's Included

### ✅ tRPC Foundation

- **Server Setup**: Complete tRPC server with Next.js App Router integration
- **Context**: Prisma client included in tRPC context
- **Procedures**: Public and protected procedure helpers
- **Error Handling**: Zod validation errors formatted automatically
- **Transformer**: SuperJSON for seamless Date, Map, Set serialization

### ✅ React Query Integration

- **Client Setup**: tRPC client wired with React Query
- **Provider**: App wrapped with TRPCProvider for global access
- **Batching**: Automatic request batching enabled
- **Caching**: Smart caching with customizable stale time

### ✅ User Feedback System

- **Toast Notifications**: react-hot-toast integrated
- **Mutation Feedback**: Automatic loading/success/error toasts
- **Custom Hook**: `useMutationFeedback()` for easy toast management

### ✅ Example Implementation

- **User Router**: Full CRUD operations (create, read, delete)
- **Demo Page**: Working example at homepage
- **TypeScript Types**: Fully typed inputs and outputs

## Project Structure

```
/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/trpc/[trpc]/   # tRPC API endpoint
│   │   ├── layout.tsx          # Root layout with providers
│   │   └── page.tsx            # Demo homepage
│   │
│   ├── components/
│   │   ├── providers/          # React providers
│   │   └── examples/           # Example components
│   │
│   ├── lib/
│   │   ├── trpc/              # tRPC client configuration
│   │   ├── hooks/             # Custom React hooks
│   │   └── prisma.ts          # Prisma client singleton
│   │
│   ├── server/
│   │   ├── routers/           # tRPC routers
│   │   │   ├── _app.ts       # Main app router
│   │   │   └── user.ts       # User router example
│   │   └── trpc/
│   │       ├── context.ts    # tRPC context
│   │       └── trpc.ts       # tRPC init & procedures
│   │
│   └── types/                 # Shared TypeScript types
│
├── prisma/
│   └── schema.prisma          # Database schema
│
└── docs/
└── trpc-guide.md          # Comprehensive guide
```

## Next Steps

### 1. Add Your First Feature

Create a new router in `src/server/routers/posts.ts`:

```typescript
import { z } from 'zod'
import { publicProcedure, router } from '../trpc/trpc'

export const postsRouter = router({
  getAll: publicProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.post.findMany()
  }),
})
```

Add it to the main router in `src/server/routers/_app.ts`:

```typescript
import { postsRouter } from './posts'

export const appRouter = router({
  user: userRouter,
  posts: postsRouter, // Add here
})
```

### 2. Use in a Component

```typescript
'use client'

import { trpc } from '@/lib/trpc/client'

export function PostsList() {
  const { data: posts } = trpc.posts.getAll.useQuery()
  
  return (
    <div>
      {posts?.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

### 3. Add Authentication

Update `src/server/trpc/context.ts` to include your auth solution (NextAuth, Clerk, etc.):

```typescript
export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const session = await getYourSession() // Implement this

  return {
    prisma,
    session, // Now available in procedures
    req: opts.req,
  }
}
```

Protected procedures will now have access to `ctx.session`.

## Common Tasks

### Add a New Database Model

1. Update `prisma/schema.prisma`:
   ```prisma
   model Post {
     id        String   @id @default(cuid())
     title     String
     content   String
     createdAt DateTime @default(now())
   }
   ```

2. Push to database:
   ```bash
   npm run db:push
   ```

3. Generate types:
   ```bash
   npm run db:generate
   ```

### Create a Mutation with Toast Feedback

```typescript
'use client'

import { trpc } from '@/lib/trpc/client'
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'

export function CreatePostForm() {
  const { withToast } = useMutationFeedback()
  const utils = trpc.useUtils()
  
  const createPost = trpc.posts.create.useMutation({
    onSuccess: () => utils.posts.getAll.invalidate(),
  })

  const handleSubmit = async (data: FormData) => {
    await withToast(
      createPost.mutateAsync({
        title: data.get('title') as string,
        content: data.get('content') as string,
      }),
      {
        loading: 'Creating post...',
        success: 'Post created!',
        error: 'Failed to create post',
      }
    )
  }

  return <form action={handleSubmit}>{/* form fields */}</form>
}
```

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Create migration |
| `npm run db:studio` | Open Prisma Studio |

## Documentation

- [Full tRPC Guide](./docs/trpc-guide.md) - Comprehensive documentation
- [tRPC Docs](https://trpc.io) - Official tRPC documentation
- [React Query Docs](https://tanstack.com/query) - TanStack Query docs
- [Prisma Docs](https://www.prisma.io/docs) - Prisma documentation
- [Next.js Docs](https://nextjs.org/docs) - Next.js documentation

## Troubleshooting

### Database Connection Issues

Make sure your `DATABASE_URL` is correct and the database is running:

```bash
# Test connection
npx prisma db push
```

### TypeScript Errors

Regenerate Prisma client:

```bash
npm run db:generate
```

### Build Errors

Clear Next.js cache:

```bash
rm -rf .next
npm run build
```

## Getting Help

- Check the [tRPC Guide](./docs/trpc-guide.md) for detailed examples
- Review the example implementation in `src/components/examples/`
- Look at the user router in `src/server/routers/user.ts`

## What's Next?

1. **Add Authentication** - Integrate NextAuth, Clerk, or your preferred solution
2. **Implement Authorization** - Add role-based access control
3. **Add More Routers** - Build out your API
4. **Configure Production** - Set up environment variables for production
5. **Add Testing** - Write tests for your procedures

Happy coding! 🚀
