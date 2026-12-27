import { readFile } from 'node:fs/promises';

const CHUNKS_PATH = new URL('../../knowledge/chunks/model-tenancy-act-2021.json', import.meta.url);
const ids = process.argv.slice(2);
const chunks = JSON.parse(await readFile(CHUNKS_PATH, 'utf8'));
for (const id of ids) {
  const chunk = chunks.find((c) => c.id === id);
  if (!chunk) {
    console.log(`${id}: NOT FOUND`);
    continue;
  }
  console.log(`\n=== ${chunk.id} | ${chunk.title} | ${chunk.text.length} chars ===`);
  console.log(JSON.stringify(chunk.text));
}
