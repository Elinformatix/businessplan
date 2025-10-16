import { type AppRouter } from '@/server/routers/_app'
import { type inferRouterInputs, type inferRouterOutputs } from '@trpc/server'

export type RouterInputs = inferRouterInputs<AppRouter>
export type RouterOutputs = inferRouterOutputs<AppRouter>
