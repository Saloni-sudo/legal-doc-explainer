import { readFile, writeFile } from 'node:fs/promises';
import { embedTexts, EMBEDDING_DIMENSIONS } from './embeddings.js';

const NAME = process.argv[2] ?? 'model-tenancy-act-2021';
const IN_PATH = new URL(`../../knowledge/chunks/${NAME}.clean.json`, import.meta.url);
const OUT_PATH = new URL(`../../knowledge/chunks/${NAME}.embedded.json`, import.meta.url);
const MAX_CHARS = 7000;

function buildEmbeddingText(chunk){
    return `${chunk.title}\n${chunk.text}`;
}

const chunks = JSON.parse(await readFile(IN_PATH,'utf-8'));
const texts = chunks.map(buildEmbeddingText);
const longest = Math.max(...texts.map((t) => t.length));
console.log(`Chunks: ${chunks.length}, longest: ${longest} characters`);
if (longest > MAX_CHARS) {
  console.error(`Stopped: a chunk is over ${MAX_CHARS} characters. Nothing embedded.`);
  process.exit(1);
}

const { embeddings } = await embedTexts(texts, 'RETRIEVAL_DOCUMENT');

const allGood =
  embeddings.length === chunks.length &&
  embeddings.every((e) => e.length === EMBEDDING_DIMENSIONS);
if (!allGood) {
  console.error('Stopped: wrong number or size of vectors. Nothing written.');
  process.exit(1);
}
const embedded = chunks.map((chunk, i) => ({
  ...chunk,
  embeddingModel: process.env.EMBEDDING_MODEL,
  embedding: embeddings[i],
}));

await writeFile(OUT_PATH, JSON.stringify(embedded));
console.log(`Wrote ${embedded.length} chunks with ${EMBEDDING_DIMENSIONS}-number vectors`);