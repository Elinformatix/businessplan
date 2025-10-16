# tRPC Implementation Guide

This document explains how to work with the tRPC setup in this project.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Creating New Routers](#creating-new-routers)
3. [Using tRPC in Components](#using-trpc-in-components)
4. [Mutation Feedback](#mutation-feedback)
5. [Error Handling](#error-handling)
6. [Authentication](#authentication)
7. [Best Practices](#best-practices)

## Architecture Overview

### Flow Diagram

```
Client Component (React)
    ↓ (trpc.user.getAll.useQuery())
tRPC Client (@/lib/trpc/client)
    ↓ (HTTP Request)
Next.js API Route (/api/trpc/[trpc])
    ↓
tRPC Router (@/server/routers/_app)
    ↓
Feature Router (@/server/routers/user)
    ↓
Procedure (publicProcedure/protectedProcedure)
    ↓
Context (Prisma client, session, etc.)
    ↓
Database
```

### Key Components

1. **tRPC Server** (`src/server/`)
   - Context creation with Prisma
   - Procedure definitions (public/protected)
   - Router organization
   - Error formatting with Zod

2. **tRPC Client** (`src/lib/trpc/`)
   - React Query integration
   - SuperJSON transformer
   - Base URL configuration
   - Logger for development

3. **Providers** (`src/components/providers/`)
   - TRPCProvider - Wraps app with tRPC + React Query
   - ToastProvider - Global toast notifications
   - Combined in `<Providers>` component

## Creating New Routers

### Step 1: Create a Router File

Create a new file in `src/server/routers/`:

```typescript
// src/server/routers/posts.ts
import { z } from 'zod'
import { publicProcedure, protectedProcedure, router } from '../trpc/trpc'

export const postsRouter = router({
  // Public query - anyone can read
  getAll: publicProcedure
    .query(async ({ ctx }) => {
      const posts = await ctx.prisma.post.findMany({
        orderBy: { createdAt: 'desc' },
      })
      return posts
    }),

  // Public query with input validation
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.findUnique({
        where: { id: input.id },
      })
      return post
    }),

  // Protected mutation - requires authentication
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(100),
        content: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.create({
        data: {
          title: input.title,
          content: input.content,
          authorId: ctx.session.userId, // From authenticated session
        },
      })
      return post
    }),

  // Protected mutation with optimistic response
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        content: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.update({
        where: { id: input.id },
        data: {
          title: input.title,
          content: input.content,
        },
      })
      return post
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.post.delete({
        where: { id: input.id },
      })
      return { success: true }
    }),
})
```

### Step 2: Add to Main Router

Add your router to `src/server/routers/_app.ts`:

```typescript
import { router } from '../trpc/trpc'
import { userRouter } from './user'
import { postsRouter } from './posts' // Import your router

export const appRouter = router({
  user: userRouter,
  posts: postsRouter, // Add here
})

export type AppRouter = typeof appRouter
```

### Step 3: TypeScript Types (Automatic!)

The types are automatically inferred. Import them in your components:

```typescript
import { type RouterInputs, type RouterOutputs } from '@/types'

// Get input type for a procedure
type CreatePostInput = RouterInputs['posts']['create']

// Get output type for a procedure
type Post = RouterOutputs['posts']['getById']
```

## Using tRPC in Components

### Client Components (Recommended)

```typescript
'use client'

import { trpc } from '@/lib/trpc/client'
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'

export function PostsList() {
  const { withToast } = useMutationFeedback()
  const utils = trpc.useUtils()

  // Query
  const { data: posts, isLoading } = trpc.posts.getAll.useQuery()

  // Mutation
  const deleteMutation = trpc.posts.delete.useMutation({
    onSuccess: () => {
      // Invalidate and refetch
      utils.posts.getAll.invalidate()
    },
  })

  const handleDelete = async (id: string) => {
    await withToast(
      deleteMutation.mutateAsync({ id }),
      {
        loading: 'Deleting post...',
        success: 'Post deleted!',
        error: 'Failed to delete post',
      }
    )
  }

  if (isLoading) return <div>Loading...</div>

  return (
    <ul>
      {posts?.map((post) => (
        <li key={post.id}>
          <h3>{post.title}</h3>
          <button onClick={() => handleDelete(post.id)}>Delete</button>
        </li>
      ))}
    </ul>
  )
}
```

### Server Components

```typescript
import { createCaller } from '@/lib/trpc/server'

export default async function PostsPage() {
  const trpc = await createCaller()
  const posts = await trpc.posts.getAll()

  return (
    <div>
      {posts.map((post) => (
        <div key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </div>
      ))}
    </div>
  )
}
```

## Mutation Feedback

### Basic Toast Feedback

```typescript
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'

const { withToast } = useMutationFeedback()

await withToast(
  mutation.mutateAsync(data),
  {
    loading: 'Saving...',
    success: 'Saved successfully!',
    error: 'Failed to save',
  }
)
```

### Custom Error Messages

```typescript
await withToast(
  mutation.mutateAsync(data),
  {
    loading: 'Creating post...',
    success: 'Post created!',
    error: (error) => {
      if (error.message.includes('unique')) {
        return 'A post with that title already exists'
      }
      return 'Failed to create post'
    },
  }
)
```

### Manual Toast Control

```typescript
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'

const { toast } = useMutationFeedback()

try {
  await mutation.mutateAsync(data)
  toast.success('Success!')
} catch (error) {
  toast.error('Error!')
}
```

## Error Handling

### Zod Validation Errors

Zod errors are automatically formatted and returned:

```typescript
// Server
create: publicProcedure
  .input(z.object({
    email: z.string().email('Invalid email format'),
    age: z.number().min(18, 'Must be 18 or older'),
  }))
  .mutation(async ({ input }) => {
    // If validation fails, client receives formatted error
  })

// Client - error includes zodError
const mutation = trpc.user.create.useMutation({
  onError: (error) => {
    if (error.data?.zodError) {
      // Access field-specific errors
      const fieldErrors = error.data.zodError.fieldErrors
      console.log(fieldErrors.email) // ['Invalid email format']
    }
  },
})
```

### Custom Error Codes

```typescript
import { TRPCError } from '@trpc/server'

// Server
delete: protectedProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ ctx, input }) => {
    const post = await ctx.prisma.post.findUnique({
      where: { id: input.id },
    })

    if (!post) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Post not found',
      })
    }

    if (post.authorId !== ctx.session.userId) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'You can only delete your own posts',
      })
    }

    await ctx.prisma.post.delete({
      where: { id: input.id },
    })

    return { success: true }
  })
```

### Error Codes Reference

- `BAD_REQUEST` - Invalid input
- `UNAUTHORIZED` - Not authenticated
- `FORBIDDEN` - Not authorized
- `NOT_FOUND` - Resource doesn't exist
- `TIMEOUT` - Request timed out
- `CONFLICT` - Resource conflict
- `PRECONDITION_FAILED` - Precondition not met
- `PAYLOAD_TOO_LARGE` - Request too large
- `INTERNAL_SERVER_ERROR` - Server error

## Authentication

### Current Setup

The protected procedure checks for `ctx.session`:

```typescript
// src/server/trpc/trpc.ts
const isAuthed = middleware(async ({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in',
    })
  }
  return next({ ctx: { ...ctx, session: ctx.session } })
})

export const protectedProcedure = t.procedure.use(isAuthed)
```

### Implementing Authentication

Update `src/server/trpc/context.ts` with your auth solution:

```typescript
// Example with NextAuth
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const session = await getServerSession(authOptions)

  return {
    prisma,
    session, // Now contains user info
    req: opts.req,
  }
}
```

## Best Practices

### 1. Use Zod for All Inputs

```typescript
// ❌ Bad - no validation
create: publicProcedure
  .mutation(async ({ ctx, input }) => {
    return await ctx.prisma.user.create({ data: input })
  })

// ✅ Good - validated
create: publicProcedure
  .input(z.object({
    email: z.string().email(),
    name: z.string().min(1).max(100),
  }))
  .mutation(async ({ ctx, input }) => {
    return await ctx.prisma.user.create({ data: input })
  })
```

### 2. Organize Routers by Feature

```
src/server/routers/
├── _app.ts          # Main router
├── user.ts          # User management
├── posts.ts         # Posts
├── comments.ts      # Comments
└── auth.ts          # Authentication
```

### 3. Use TypeScript Inference

```typescript
// ❌ Bad - manual types
interface User {
  id: string
  email: string
  name: string | null
}

// ✅ Good - inferred from router
import { type RouterOutputs } from '@/types'
type User = RouterOutputs['user']['getById']
```

### 4. Invalidate Queries After Mutations

```typescript
const utils = trpc.useUtils()

const createMutation = trpc.posts.create.useMutation({
  onSuccess: () => {
    // Invalidate list query
    utils.posts.getAll.invalidate()
  },
})
```

### 5. Handle Loading States

```typescript
const { data, isLoading, error } = trpc.posts.getAll.useQuery()

if (isLoading) return <Spinner />
if (error) return <Error message={error.message} />
if (!data) return null

return <PostsList posts={data} />
```

### 6. Use Optimistic Updates for Better UX

```typescript
const utils = trpc.useUtils()

const likeMutation = trpc.posts.like.useMutation({
  onMutate: async (variables) => {
    // Cancel outgoing queries
    await utils.posts.getById.cancel({ id: variables.postId })

    // Snapshot current value
    const previous = utils.posts.getById.getData({ id: variables.postId })

    // Optimistically update
    utils.posts.getById.setData({ id: variables.postId }, (old) => ({
      ...old!,
      likes: old!.likes + 1,
    }))

    return { previous }
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previous) {
      utils.posts.getById.setData({ id: variables.postId }, context.previous)
    }
  },
  onSettled: (data, error, variables) => {
    // Always refetch after mutation
    utils.posts.getById.invalidate({ id: variables.postId })
  },
})
```

### 7. Batch Requests

tRPC automatically batches requests made at the same time:

```typescript
// These will be batched into a single HTTP request
const user = trpc.user.getById.useQuery({ id: '1' })
const posts = trpc.posts.getAll.useQuery()
const comments = trpc.comments.getAll.useQuery()
```

## Troubleshooting

### "Session is null" error

Make sure you've implemented authentication in the context.

### "Type error: Cannot find module"

Run `npm run db:generate` to generate Prisma types.

### Toast not showing

Ensure `<ToastProvider />` is in your providers and `<Providers>` wraps your app in the layout.

### Query not refetching

Call `utils.[router].[procedure].invalidate()` after mutations.
