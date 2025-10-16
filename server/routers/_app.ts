import { router } from "@/lib/trpc/init";
import { plansRouter } from "./plans";

export const appRouter = router({
  plans: plansRouter,
});

export type AppRouter = typeof appRouter;
