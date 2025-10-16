import { initTRPC } from "@trpc/server";
import { TRPCError } from "@trpc/server";

import type { Context } from "./context";

const t = initTRPC.context<Context>().create({
  errorFormatter({ shape, error }) {
    const message =
      error.code === "INTERNAL_SERVER_ERROR"
        ? "Something went wrong while processing your request. Please try again later."
        : shape.message;

    return {
      ...shape,
      message,
    };
  },
});

export const router = t.router;
export const procedure = t.procedure;
export const middleware = t.middleware;

export const publicProcedure = procedure;

export { TRPCError };
