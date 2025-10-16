import OpenAI from "openai";

import { businessPlanCache } from "../cache/businessPlanCache";
import { prisma } from "../lib/prisma";
import { OpenAIPlanService } from "../services/openaiPlanService";

const openAIClient = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : undefined;

const planService = new OpenAIPlanService(openAIClient);

export const createContext = () => ({
  prisma,
  planCache: businessPlanCache,
  planService,
});

export type Context = ReturnType<typeof createContext>;
