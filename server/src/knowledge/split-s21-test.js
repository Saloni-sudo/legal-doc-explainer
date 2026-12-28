import { readFile } from 'node:fs/promises';
import { embedTexts } from './embeddings.js';
import { myCosine } from './similarity.js';

const file = new URL('../../knowledge/chunks/model-tenancy-act-2021.clean.json', import.meta.url);
const chunks = JSON.parse(await readFile(file, 'utf8'));

const s21 = chunks.find((c) => c.id === 'mta-2021-s21');
const parts = s21.text.split(/\n(?=\(\d{1,2}\)\s)/);
console.log('s21 parts:', parts.map((p) => p.length));

const splitChunks = [
  ...chunks.filter((c) => c.id !== s21.id),
  ...parts.map((text, i) => ({ ...s21, id: `${s21.id}-p${i + 1}`, text })),
];

const questions = [
  'Can my landlord throw me out with 7 days notice?',
  'Can my landlord evict me with 7 days notice?',
];
const { embeddings: queryVectors } = await embedTexts(questions, 'RETRIEVAL_QUERY');

// embed every unique text once: 48 chunks + the s21 parts
const partChunks = splitChunks.filter((c) => c.id.startsWith(`${s21.id}-p`));
const allChunks = [...chunks, ...partChunks];
const { embeddings } = await embedTexts(
  allChunks.map((c) => `${c.title}\n${c.text}`),
  'RETRIEVAL_DOCUMENT'
);
// look up any chunk's vector by its id
const vectorById = new Map(allChunks.map((c, i) => [c.id, embeddings[i]]));

for (const [label, list] of [['WHOLE', chunks], ['SPLIT', splitChunks]]) {
  questions.forEach((question, q) => {
    const scored = list.map((c) => ({
      id: c.id,
      score: myCosine(queryVectors[q], vectorById.get(c.id)),
    }));

    scored.sort((a, b) => b.score - a.score);

    const rank = scored.findIndex((r) => r.id.startsWith(s21.id)) + 1;
    console.log(label, '|', question, '| s21 rank:', rank, scored[rank - 1].score.toFixed(3));
  });
}