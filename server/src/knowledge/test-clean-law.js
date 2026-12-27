import { readFile } from 'node:fs/promises';
import { cleanChunkText, normalise, applyManualFixes } from './clean-law-text.js';
import { MTA_FIXES } from './mta-fixes.js';

const CHUNKS_PATH = new URL('../../knowledge/chunks/model-tenancy-act-2021.json', import.meta.url);
const rawChunks = JSON.parse(await readFile(CHUNKS_PATH, 'utf8'));
const titles = rawChunks.map((c) => c.title);

const { chunks, appliedFixes } = applyManualFixes(rawChunks, MTA_FIXES);
console.log(`Manual fixes applied: ${appliedFixes.length}/${MTA_FIXES.length}`);

let totalRemoved = 0;
const removedTitles = new Set(appliedFixes.map((f) => normalise(f.title)));

for (const chunk of chunks) {
    const { text, removed } = cleanChunkText(chunk.text, titles);
    totalRemoved += removed.length;

    for (const r of removed) {
        removedTitles.add(normalise(r.replaceAll(' / ', ' ')));
    }

    chunk.cleanText = text;
}

console.log(`Generic cleaner removed: ${totalRemoved}`);

for (const id of ['mta-2021-s2', 'mta-2021-s31']) {
    const c = chunks.find((x) => x.id === id);
    console.log(`\n=== ${id} after cleaning (first 300 chars) ===`);
    console.log(JSON.stringify(c.cleanText.slice(0, 300)));
}

const missing = titles.filter((t) => !removedTitles.has(normalise(t)));
console.log(`\nTitles never removed (${missing.length}):`);
for (const t of missing) console.log(`- ${t}`);