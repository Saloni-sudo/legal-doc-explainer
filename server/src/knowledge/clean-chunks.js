import { readFile, writeFile } from 'node:fs/promises';
import { cleanChunkText, applyManualFixes } from './clean-law-text.js';
import { MTA_FIXES } from './mta-fixes.js';

const IN_PATH = new URL('../../knowledge/chunks/model-tenancy-act-2021.json', import.meta.url);
const OUT_PATH = new URL('../../knowledge/chunks/model-tenancy-act-2021.clean.json', import.meta.url);
const rawChunks = JSON.parse(await readFile(IN_PATH, 'utf8'));
const titles = rawChunks.map((c) => c.title);

const { chunks, appliedFixes } = applyManualFixes(rawChunks, MTA_FIXES);

if (appliedFixes.length !== MTA_FIXES.length) {
  console.error(`Stopped: only ${appliedFixes.length}/${MTA_FIXES.length} manual fixes applied. Nothing written.`);
  process.exit(1);
}

const cleaned = chunks.map((chunk) => ({
  ...chunk,
  text: cleanChunkText(chunk.text, titles).text,
}));

const before = rawChunks.reduce((n, c) => n + c.text.length, 0);
const after = cleaned.reduce((n, c) => n + c.text.length, 0);
await writeFile(OUT_PATH, JSON.stringify(cleaned, null, 2));
console.log(`Wrote ${cleaned.length} chunks → model-tenancy-act-2021.clean.json`);
console.log(`Characters: ${before} → ${after} (removed ${before - after})`);