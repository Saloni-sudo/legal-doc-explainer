import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [process.env.GEMINI_MODEL, process.env.GEMINI_FALLBACK_MODEL];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TIMEOUT_MS = 25000; 

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`Timed out after ${ms / 1000}s`);
      err.status = 'timeout';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function generateWithRetry(params, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await withTimeout(ai.models.generateContent(params), TIMEOUT_MS);
    } catch (err) {
      const retryable = err.status === 503;
      if (!retryable || attempt === retries) throw err;
      const wait = 2000 * 2 ** attempt; 
      console.log(`${params.model}: ${err.status}, retrying in ${wait / 1000}s...`);
      await sleep(wait);
    }
  }
}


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