import { router } from "./trpc";
import { businessPlanRouter } from "./routers/businessPlanRouter";

export const appRouter = router({
  businessPlan: businessPlanRouter,
});

export type AppRouter = typeof appRouter;
