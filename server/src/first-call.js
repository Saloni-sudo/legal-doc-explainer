import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateWithRetry(params, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      const retryable = err.status === 503 || err.status === 429;
      if (!retryable || attempt === maxRetries) throw err;

      const waitMs = 2 ** attempt * 1000; // 2s, 4s, 8s
      console.log(`Got ${err.status}, retrying in ${waitMs / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}

const models = [process.env.GEMINI_MODEL, process.env.GEMINI_FALLBACK_MODEL];
const prompt = 'In 2 simple sentences, what is a security deposit in an Indian rent agreement?';

let response;
for (const model of models) {
  try {
    response = await generateWithRetry({ model, contents: prompt });
    console.log(`Answered by: ${model}`);
    break;
  } catch (err) {
    console.log(`${model} failed with ${err.status}, trying next model...`);
  }
}

if (!response) throw new Error('All models failed. Try again later.');

console.log(response.text);
console.log(response.usageMetadata);