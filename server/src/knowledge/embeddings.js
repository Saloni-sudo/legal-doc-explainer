import { embedMany } from 'ai';
import { createGoogle } from '@ai-sdk/google';

const google = createGoogle({ apiKey: process.env.GEMINI_API_KEY });
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL;
export const EMBEDDING_DIMENSIONS = 768;
export async function embedTexts(texts, taskType) {
  if (!EMBEDDING_MODEL) throw new Error('EMBEDDING_MODEL is missing in server/.env');
    const { embeddings, usage } = await embedMany({
    model: google.embedding(EMBEDDING_MODEL),
    values: texts,
    maxRetries: 2,
    abortSignal: AbortSignal.timeout(30000),
    providerOptions: {
    google: { taskType, outputDimensionality: EMBEDDING_DIMENSIONS },
    },
  });
  return { embeddings, usage };
}