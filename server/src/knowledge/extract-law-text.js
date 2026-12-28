import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extractPdfText } from '../extract-pdf.js';


const NAME = process.argv[2] ?? 'model-tenancy-act-2021';
const INPUT = `server/knowledge/raw/${NAME}.pdf`;
const OUTPUT_DIR = 'server/knowledge/text';
const OUTPUT = `${OUTPUT_DIR}/${NAME}.txt`;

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