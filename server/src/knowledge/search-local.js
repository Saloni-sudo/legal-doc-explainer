import { readFile } from 'node:fs/promises';
import { embedTexts } from './embeddings.js';
import { myCosine } from './similarity.js';

const PATH = new URL('../../knowledge/chunks/model-tenancy-act-2021.embedded.json', import.meta.url);
const TOP_K = 5;

const questions = [
  'How much advance money can the owner ask for?',
  'Can the landlord come into my flat without telling me?',
  'Can the owner throw me out with 7 days notice?',
  'Who pays if the wall cracks or the roof leaks?',
  'Can the landlord evict me with 7 days notice?',
];

const chunks = JSON.parse(await readFile(PATH, 'utf8'));
if (chunks[0].embeddingModel !== process.env.EMBEDDING_MODEL) {
  console.error('Stopped: chunks were embedded with a different model.');
  process.exit(1);
}

const { embeddings: questionVectors } = await embedTexts(questions, 'RETRIEVAL_QUERY');
function findTopChunks(questionVector) {
  const scored = chunks.map((chunk) => ({
    chunk,
    score: myCosine(questionVector, chunk.embedding),
  }));
  return scored.sort((a,b)=>b.score-a.score).slice(0,TOP_K); 
}
questions.forEach((question, i) => {
  console.log(`\nQ: ${question}`);
  for (const { chunk, score } of findTopChunks(questionVectors[i])) {
    console.log(`  ${score.toFixed(3)}  ${chunk.id}  ${chunk.title}`);
  }
});