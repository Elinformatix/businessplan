import { initTRPC, TRPCError } from '@trpc/server';
import { Context } from './context.js';

const t = initTRPC.context<Context>().create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.code === 'BAD_REQUEST' && error.cause ? error.cause : null,
      },
    };
  },
});

const loggingMiddleware = t.middleware(async ({ ctx, path, type, next }) => {
  const start = Date.now();
  
  console.log(`[${ctx.requestId}] → ${type} ${path}`);
  
  const result = await next({ ctx });
  
  const duration = Date.now() - start;
  
  if (result.ok) {
    console.log(`[${ctx.requestId}] ✓ ${type} ${path} - ${duration}ms`);
  } else {
    console.error(`[${ctx.requestId}] ✗ ${type} ${path} - ${duration}ms`, result.error);
  }
  
  return result;
});

const errorNormalizationMiddleware = t.middleware(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }
    
    if (error instanceof Error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message,
        cause: error,
      });
    }
    
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unknown error occurred',
      cause: error,
    });
  }
});

export const router = t.router;
export const publicProcedure = t.procedure
  .use(loggingMiddleware)
  .use(errorNormalizationMiddleware);
