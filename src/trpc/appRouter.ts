import { router } from './trpc.js';
import { businessPlanRouter } from './routers/businessPlan.router.js';

export const appRouter = router({
  businessPlan: businessPlanRouter,
});

export type AppRouter = typeof appRouter;
