import { generateText, Output } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { keyTermsSchema } from './key-terms-schema.js';

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

const text = `Monthly rent shall be Rs. 18,000 payable before the 5th of every month.
The Lessee shall pay a security deposit of Rs. 1,08,000.`;

try {
  const result = await generateText({
    model: groq(process.env.GROQ_MODEL),
    output: Output.object({ schema: keyTermsSchema }),
    temperature: 0,
    abortSignal: AbortSignal.timeout(25000),
    system:
      'Extract the key terms from the agreement. Use null for any term not in the text. sourceQuote must be copied word for word from the agreement.',
    prompt: `<agreement>${text}</agreement>`,
  });

  console.log('Model:', process.env.GROQ_MODEL);
  console.log(JSON.stringify(result.output, null, 2));
} catch (err) {
  console.error('Groq call failed:', err.name, '-', err.message);
}