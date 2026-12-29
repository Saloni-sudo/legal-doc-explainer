import { generateText, Output } from 'ai';
import { createGoogle } from '@ai-sdk/google';
import { z } from 'zod';
import { retrieveLaw } from './retrieve-law.js';
import { quoteAppears } from '../check-quotes.js';

// the shape the model must return
const answerSchema = z.object({
  answerable: z.boolean(),
  answer: z.string().min(1),
  citations: z.array(z.object({ id: z.string(), quote: z.string().min(1) })),
});

const SYSTEM = `You answer questions about Indian tenancy law.
Use ONLY the sections given inside <section> tags. Do not use your own knowledge.
For every claim, add a citation: the section id and a quote copied word for word.
If the sections do not answer the question, set answerable to false,
say so in the answer, and return no citations.`;

export async function answerQuestion(question, jurisdiction) {
  const sections = await retrieveLaw(question, jurisdiction);

  // the "open book" we hand to the model
  const context = sections
    .map((s) => `<section id="${s._id}" status="${s.status}">\n${s.title}\n${s.text}\n</section>`)
    .join('\n\n');

  const google = createGoogle({ apiKey: process.env.GEMINI_API_KEY });
  const models = [process.env.GEMINI_MODEL, process.env.GEMINI_FALLBACK_MODEL];

  for (const modelName of models) {
    try {
      const { output } = await generateText({
        model: google(modelName),
        system: SYSTEM,
        prompt: `${context}\n\nQuestion: ${question}`,
        output: Output.object({ schema: answerSchema }),
        temperature: 0,
        abortSignal: AbortSignal.timeout(30000),
      });

      const byId = new Map(sections.map((s) => [s._id, s]));

      const citations = output.citations.map((c) => {
        const source = byId.get(c.id); // undefined if the model invented an id
        // YOUR TURN: which text must the quote be found in?
        const verified = source ? quoteAppears(c.quote,source.text) : false;
        return { ...c, verified };
      });

      // added by code, so the model can't forget it
      const unclear = citations.some((c) => byId.get(c.id)?.status === 'unclear');

      return {
        ok: true,
        answerable: output.answerable,
        answer: output.answer,
        citations,
        warning: unclear ? 'A cited section has an unclear legal status.' : null,
        model: modelName,
      };
    } catch (err) {
      console.error(`${modelName} failed:`, err.message);
    }
  }
  return { ok: false, error: 'The AI service is busy. Try again.' };
}