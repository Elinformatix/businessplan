import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from './init';

export const appRouter = createTRPCRouter({
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date() };
  }),

  plans: createTRPCRouter({
    list: publicProcedure.query(() => {
      return [
        { id: '1', title: 'Sample Plan 1', description: 'This is a sample plan', status: 'active' },
        { id: '2', title: 'Sample Plan 2', description: 'Another sample plan', status: 'draft' },
      ];
    }),

    getById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return {
          id: input.id,
          title: `Plan ${input.id}`,
          description: `Detailed information for plan ${input.id}`,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
