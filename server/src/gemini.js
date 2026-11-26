import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [process.env.GEMINI_MODEL, process.env.GEMINI_FALLBACK_MODEL];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateWithRetry(params, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      const retryable = err.status === 503 || err.status === 429;
      if (!retryable || attempt === retries) throw err;
      const wait = 2000 * 2 ** attempt; // 2s, 4s
      console.log(`${params.model}: ${err.status}, retrying in ${wait / 1000}s...`);
      await sleep(wait);
    }
  }
}

// The one function every feature will use
export async function generate(contents, config = {}) {
  for (const model of MODELS) {
    try {
      return await generateWithRetry({ model, contents, config });
    } catch (err) {
      console.log(`${model} failed (${err.status}). Trying next model...`);
    }
  }
  throw new Error('All Gemini models failed. Try again later.');
}