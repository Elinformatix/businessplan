# Advanced tRPC Patterns

This guide covers advanced patterns and techniques for working with tRPC in this project.

## Table of Contents

1. [Nested Routers](#nested-routers)
2. [Middleware Composition](#middleware-composition)
3. [Context Extension](#context-extension)
4. [Optimistic Updates](#optimistic-updates)
5. [Infinite Queries](#infinite-queries)
6. [Subscriptions (WebSocket)](#subscriptions-websocket)
7. [File Uploads](#file-uploads)
8. [Rate Limiting](#rate-limiting)

## Nested Routers

Organize large applications with nested routers:

```typescript
// src/server/routers/admin/users.ts
export const adminUsersRouter = router({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    // Admin-only logic
    return await ctx.prisma.user.findMany()
  }),
})

// src/server/routers/admin/posts.ts
export const adminPostsRouter = router({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.post.findMany()
  }),
})

// src/server/routers/admin/_admin.ts
export const adminRouter = router({
  users: adminUsersRouter,
  posts: adminPostsRouter,
})

// src/server/routers/_app.ts
export const appRouter = router({
  user: userRouter,
  admin: adminRouter, // Nested!
})

// Usage in components
trpc.admin.users.getAll.useQuery()
trpc.admin.posts.getAll.useQuery()
```

## Middleware Composition

Create reusable middleware for common patterns:

```typescript
// src/server/trpc/middleware.ts
import { TRPCError } from '@trpc/server'
import { middleware } from './trpc'

// Check if user is authenticated
export const isAuthed = middleware(({ ctx, next }) => {
  if (!ctx.session?.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({
    ctx: {
      ...ctx,
      session: ctx.session,
    },
  })
})

// Check if user is admin
export const isAdmin = isAuthed.unstable_pipe(({ ctx, next }) => {
  if (!ctx.session.isAdmin) {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx })
})

// Log procedure calls
export const logger = middleware(async ({ path, type, next }) => {
  const start = Date.now()
  const result = await next()
  const duration = Date.now() - start
  
  console.log(`[${type}] ${path} - ${duration}ms`)
  
  return result
})

// Verify resource ownership
export const ownsResource = <T extends { userId: string }>(
  getResource: (ctx: Context, id: string) => Promise<T | null>
) => {
  return isAuthed.unstable_pipe(async ({ ctx, input, next }) => {
    const resource = await getResource(ctx, (input as any).id)
    
    if (!resource) {
      throw new TRPCError({ code: 'NOT_FOUND' })
    }
    
    if (resource.userId !== ctx.session.userId) {
      throw new TRPCError({ code: 'FORBIDDEN' })
    }
    
    return next({ ctx: { ...ctx, resource } })
  })
}

// Usage
export const adminProcedure = t.procedure.use(isAdmin)
export const loggedProcedure = t.procedure.use(logger)

// In routers
delete: protectedProcedure
  .use(ownsResource((ctx, id) => 
    ctx.prisma.post.findUnique({ where: { id } })
  ))
  .input(z.object({ id: z.string() }))
  .mutation(async ({ ctx }) => {
    // We know user owns the resource
    await ctx.prisma.post.delete({ where: { id: ctx.resource.id } })
  })
```

## Context Extension

Add request-specific data to context:

```typescript
// src/server/trpc/context.ts
export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const { req } = opts
  
  // Extract session
  const session = await getSession(req)
  
  // Get user agent
  const userAgent = req.headers.get('user-agent')
  
  // Get IP (be careful with proxies!)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 
             req.headers.get('x-real-ip') ||
             'unknown'
  
  // Create context-aware logger
  const logger = createLogger({
    userId: session?.userId,
    ip,
    userAgent,
  })
  
  return {
    prisma,
    session,
    req,
    userAgent,
    ip,
    logger,
  }
}

// Usage in procedures
create: protectedProcedure
  .input(z.object({ title: z.string() }))
  .mutation(async ({ ctx, input }) => {
    ctx.logger.info('Creating post', { title: input.title })
    
    const post = await ctx.prisma.post.create({
      data: {
        title: input.title,
        authorId: ctx.session.userId,
        createdFromIp: ctx.ip,
      },
    })
    
    return post
  })
```

## Optimistic Updates

Implement optimistic updates for instant UI feedback:

```typescript
'use client'

import { trpc } from '@/lib/trpc/client'

export function LikeButton({ postId }: { postId: string }) {
  const utils = trpc.useUtils()
  
  const { data: post } = trpc.posts.getById.useQuery({ id: postId })
  
  const likeMutation = trpc.posts.like.useMutation({
    // When mutation starts, update cache optimistically
    onMutate: async (variables) => {
      // Cancel any outgoing refetches
      await utils.posts.getById.cancel({ id: variables.postId })
      
      // Snapshot the previous value
      const previousPost = utils.posts.getById.getData({ id: variables.postId })
      
      // Optimistically update to the new value
      utils.posts.getById.setData({ id: variables.postId }, (old) => {
        if (!old) return old
        return {
          ...old,
          likes: old.likes + 1,
          isLiked: true,
        }
      })
      
      // Return context object with snapshot
      return { previousPost }
    },
    
    // If mutation fails, use the context to roll back
    onError: (err, variables, context) => {
      if (context?.previousPost) {
        utils.posts.getById.setData(
          { id: variables.postId },
          context.previousPost
        )
      }
    },
    
    // Always refetch after error or success to stay in sync
    onSettled: (data, error, variables) => {
      utils.posts.getById.invalidate({ id: variables.postId })
    },
  })
  
  return (
    <button 
      onClick={() => likeMutation.mutate({ postId })}
      disabled={likeMutation.isPending}
    >
      {post?.isLiked ? '❤️' : '🤍'} {post?.likes}
    </button>
  )
}
```

## Infinite Queries

Implement pagination with infinite scroll:

```typescript
// Server
export const postsRouter = router({
  infinite: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(10),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { limit, cursor } = input
      
      const posts = await ctx.prisma.post.findMany({
        take: limit + 1, // Get one extra to know if there's more
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: 'desc' },
      })
      
      let nextCursor: string | undefined = undefined
      if (posts.length > limit) {
        const nextItem = posts.pop()
        nextCursor = nextItem!.id
      }
      
      return {
        posts,
        nextCursor,
      }
    }),
})

// Client
'use client'

import { trpc } from '@/lib/trpc/client'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'

export function InfinitePostsList() {
  const { ref, inView } = useInView()
  
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = trpc.posts.infinite.useInfiniteQuery(
    { limit: 10 },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  )
  
  // Fetch more when scrolled to bottom
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])
  
  return (
    <div>
      {data?.pages.map((page, i) => (
        <div key={i}>
          {page.posts.map((post) => (
            <div key={post.id}>{post.title}</div>
          ))}
        </div>
      ))}
      
      <div ref={ref}>
        {isFetchingNextPage ? 'Loading more...' : null}
      </div>
    </div>
  )
}
```

## Subscriptions (WebSocket)

For real-time updates, use tRPC subscriptions:

```typescript
// Note: Requires WebSocket setup (not included in base setup)

// Server
import { observable } from '@trpc/server/observable'
import { EventEmitter } from 'events'

const ee = new EventEmitter()

export const postsRouter = router({
  onAdd: publicProcedure.subscription(() => {
    return observable<Post>((emit) => {
      const onAdd = (post: Post) => emit.next(post)
      ee.on('add', onAdd)
      return () => ee.off('add', onAdd)
    })
  }),
  
  create: protectedProcedure
    .input(z.object({ title: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.create({
        data: { title: input.title },
      })
      
      ee.emit('add', post) // Emit event
      
      return post
    }),
})

// Client
export function PostsWithRealtime() {
  const [posts, setPosts] = useState<Post[]>([])
  
  // Subscribe to new posts
  trpc.posts.onAdd.useSubscription(undefined, {
    onData: (post) => {
      setPosts((prev) => [post, ...prev])
    },
  })
  
  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

## File Uploads

Handle file uploads with tRPC:

```typescript
// Option 1: Base64 (small files only)
upload: protectedProcedure
  .input(
    z.object({
      filename: z.string(),
      content: z.string(), // Base64
    })
  )
  .mutation(async ({ ctx, input }) => {
    const buffer = Buffer.from(input.content, 'base64')
    // Upload to S3, Cloudinary, etc.
    const url = await uploadToStorage(buffer, input.filename)
    return { url }
  })

// Client
const uploadFile = async (file: File) => {
  const base64 = await fileToBase64(file)
  return trpc.files.upload.mutate({
    filename: file.name,
    content: base64,
  })
}

// Option 2: Separate upload endpoint (recommended)
// 1. Get signed URL from tRPC
getUploadUrl: protectedProcedure
  .input(z.object({ filename: z.string() }))
  .mutation(async ({ ctx, input }) => {
    const signedUrl = await generateS3SignedUrl(input.filename)
    return { uploadUrl: signedUrl }
  })

// 2. Upload directly to storage
const uploadFile = async (file: File) => {
  const { uploadUrl } = await trpc.files.getUploadUrl.mutate({
    filename: file.name,
  })
  
  await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
  })
}
```

## Rate Limiting

Implement rate limiting to prevent abuse:

```typescript
// src/server/trpc/rate-limit.ts
import { TRPCError } from '@trpc/server'
import { middleware } from './trpc'

// Simple in-memory rate limiter (use Redis in production)
const rateLimits = new Map<string, { count: number; resetAt: number }>()

export const rateLimit = (options: {
  requests: number
  window: number // seconds
}) => {
  return middleware(async ({ ctx, next }) => {
    const key = ctx.ip || ctx.session?.userId || 'anonymous'
    const now = Date.now()
    
    const limit = rateLimits.get(key)
    
    if (!limit || now > limit.resetAt) {
      rateLimits.set(key, {
        count: 1,
        resetAt: now + options.window * 1000,
      })
      return next()
    }
    
    if (limit.count >= options.requests) {
      throw new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: `Rate limit exceeded. Try again in ${
          Math.ceil((limit.resetAt - now) / 1000)
        } seconds`,
      })
    }
    
    limit.count++
    return next()
  })
}

// Usage
const rateLimitedProcedure = t.procedure.use(
  rateLimit({ requests: 10, window: 60 }) // 10 requests per minute
)

export const postsRouter = router({
  create: rateLimitedProcedure
    .use(isAuthed)
    .input(z.object({ title: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.post.create({
        data: { title: input.title },
      })
    }),
})

// Client error handling
const createPost = trpc.posts.create.useMutation({
  onError: (error) => {
    if (error.message.includes('Rate limit')) {
      toast.error(error.message)
    }
  },
})
```

## Caching Strategies

Advanced caching patterns:

```typescript
'use client'

export function PostWithSmartCaching({ id }: { id: string }) {
  const utils = trpc.useUtils()
  
  // Aggressive caching for static data
  const { data: post } = trpc.posts.getById.useQuery(
    { id },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    }
  )
  
  // Prefetch related data
  useEffect(() => {
    if (post?.authorId) {
      utils.user.getById.prefetch({ id: post.authorId })
    }
  }, [post?.authorId, utils])
  
  // Invalidate on user action
  const deleteMutation = trpc.posts.delete.useMutation({
    onSuccess: () => {
      // Invalidate this post
      utils.posts.getById.invalidate({ id })
      // Invalidate list queries
      utils.posts.getAll.invalidate()
    },
  })
  
  return <div>{post?.title}</div>
}
```

## Batch Operations

Efficiently handle multiple operations:

```typescript
// Server
export const postsRouter = router({
  getMany: publicProcedure
    .input(z.object({ ids: z.array(z.string()) }))
    .query(async ({ ctx, input }) => {
      return await ctx.prisma.post.findMany({
        where: { id: { in: input.ids } },
      })
    }),
    
  deleteMany: protectedProcedure
    .input(z.object({ ids: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.prisma.post.deleteMany({
        where: {
          id: { in: input.ids },
          authorId: ctx.session.userId, // Only delete own posts
        },
      })
      return { count: result.count }
    }),
})

// Client
const deleteSelected = async (ids: string[]) => {
  await withToast(
    trpc.posts.deleteMany.mutate({ ids }),
    {
      loading: `Deleting ${ids.length} posts...`,
      success: (data) => `Deleted ${data.count} posts`,
      error: 'Failed to delete posts',
    }
  )
}
```

## Error Recovery

Implement retry logic and error recovery:

```typescript
'use client'

export function ResilientComponent() {
  const { data, error, refetch } = trpc.posts.getAll.useQuery(undefined, {
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      if (error.data?.code === 'UNAUTHORIZED') {
        // Redirect to login
        window.location.href = '/login'
      }
    },
  })
  
  if (error) {
    return (
      <div>
        <p>Error: {error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    )
  }
  
  return <div>{/* render data */}</div>
}
```

These advanced patterns will help you build robust, production-ready applications with tRPC!
