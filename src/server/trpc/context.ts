import { prisma } from '@/lib/prisma'
import { type FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'

export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const { req } = opts

  // Extract session/user information from headers, cookies, etc.
  // This is a basic implementation - expand based on your auth strategy
  const session = null // TODO: Implement actual session handling

  return {
    prisma,
    session,
    req,
  }
}

export type Context = Awaited<ReturnType<typeof createContext>>
