/**
 * Example server setup for tRPC
 * 
 * To use this, install the standalone adapter:
 * npm install @trpc/server
 * 
 * Then you can import and use it as shown below.
 */

/*
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import { appRouter } from './trpc/appRouter.js';
import { createContext } from './trpc/context.js';

const server = createHTTPServer({
  router: appRouter,
  createContext,
});

const PORT = process.env.PORT || 3000;

server.listen(PORT);

console.log(`🚀 tRPC server listening on port ${PORT}`);
console.log(`📝 API endpoint: http://localhost:${PORT}/trpc`);
*/

import { appRouter } from './trpc/appRouter.js';
import { createContext } from './trpc/context.js';

export const ctx = createContext();
export const caller = appRouter.createCaller(ctx);

console.log('Example: Direct tRPC caller usage');
console.log('You can use the caller object to call procedures directly:');
console.log('const result = await caller.businessPlan.listPlans({ limit: 10 });');
