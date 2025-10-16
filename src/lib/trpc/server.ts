import 'server-only'
import { cache } from 'react'
import { headers } from 'next/headers'
import { appRouter } from '@/server/routers/_app'
import { createContext } from '@/server/trpc/context'

export const createCaller = cache(async () => {
  const headersObj = await headers()
  
  const mockRequest = new Request('http://localhost:3000', {
    headers: headersObj,
  })

  const ctx = await createContext({
    req: mockRequest,
    resHeaders: new Headers(),
    info: {
      signal: new AbortController().signal,
      connectionParams: null,
      accept: 'application/jsonl',
      type: 'query' as const,
      isBatchCall: false,
      calls: [],
      url: new URL(mockRequest.url),
    },
  })

  return appRouter.createCaller(ctx)
})
