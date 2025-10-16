import { PrismaClient } from '@prisma/client';
import { prisma } from '../services/prisma.service.js';
import { AIGenerationService, aiGenerationService } from '../services/aiGeneration.service.js';

export interface Context {
  prisma: PrismaClient;
  aiService: AIGenerationService;
  requestId: string;
}

export interface CreateContextOptions {
  requestId?: string;
}

export const createContext = (opts?: CreateContextOptions): Context => {
  return {
    prisma,
    aiService: aiGenerationService,
    requestId: opts?.requestId || generateRequestId(),
  };
};

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}
