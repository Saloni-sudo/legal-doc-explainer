import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extractPdfText } from '../extract-pdf.js';

const INPUT = 'server/knowledge/raw/model-tenancy-act-2021.pdf';
const OUTPUT_DIR = 'server/knowledge/text';
const OUTPUT = `${OUTPUT_DIR}/model-tenancy-act-2021.txt`;

const buffer = await readFile(INPUT);
const result = await extractPdfText(buffer);

if (!result.ok) {
  console.error('Extraction failed:', result.error);
  process.exit(1);
}

await mkdir(OUTPUT_DIR, { recursive: true });
await writeFile(OUTPUT, result.text, 'utf8');

console.log(`Pages: ${result.pages}`);
console.log(`Characters: ${result.text.length}`);
console.log(`Saved to ${OUTPUT}`);