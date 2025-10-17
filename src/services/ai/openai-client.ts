import OpenAI from 'openai';
import { env, isOpenAIConfigured } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

export class OpenAIClient {
  private client: OpenAI | null = null;
  private isConfigured: boolean;

  constructor() {
    this.isConfigured = isOpenAIConfigured();
    
    if (this.isConfigured) {
      this.client = new OpenAI({
        apiKey: env.OPENAI_API_KEY,
        timeout: env.OPENAI_TIMEOUT_MS,
      });
      logger.info('OpenAI client initialized successfully');
    } else {
      logger.warn('OpenAI API key not configured - running in development mode with mock responses');
    }
  }

  async generateCompletion(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
      responseFormat?: 'json_object' | 'text';
    }
  ): Promise<string> {
    const temperature = options?.temperature ?? env.OPENAI_TEMPERATURE;
    const maxTokens = options?.maxTokens ?? env.OPENAI_MAX_TOKENS;
    const responseFormat = options?.responseFormat ?? 'json_object';

    if (!this.isConfigured || !this.client) {
      logger.warn('OpenAI not configured - returning mock response');
      throw new Error('OpenAI API key not configured. Please set OPENAI_API_KEY in your environment.');
    }

    try {
      logger.debug('Generating OpenAI completion', {
        model: env.OPENAI_MODEL,
        temperature,
        maxTokens,
        responseFormat,
      });

      const response = await this.client.chat.completions.create({
        model: env.OPENAI_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        max_tokens: maxTokens,
        response_format: { type: responseFormat },
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No content received from OpenAI');
      }

      logger.info('OpenAI completion generated successfully', {
        usage: response.usage,
        finishReason: response.choices[0]?.finish_reason,
      });

      return content;
    } catch (error) {
      logger.error('Error generating OpenAI completion', { error });
      
      if (error instanceof OpenAI.APIError) {
        if (error.status === 401) {
          throw new Error('Invalid OpenAI API key');
        } else if (error.status === 429) {
          throw new Error('OpenAI API rate limit exceeded. Please try again later.');
        } else if (error.status === 500) {
          throw new Error('OpenAI service error. Please try again later.');
        }
      }
      
      throw new Error(`Failed to generate completion: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  isReady(): boolean {
    return this.isConfigured;
  }
}

export const openAIClient = new OpenAIClient();
