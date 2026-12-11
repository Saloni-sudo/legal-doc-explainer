import { quoteAppears } from './check-quotes.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { extractPdfText } from './extract-pdf.js';
import { extractKeyTerms } from './extract-key-terms.js';


const here = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.join(here, '../../samples/sample-rent-agreement-1.pdf');

const buffer = await readFile(samplePath);

const extracted = await extractPdfText(buffer);
if (!extracted.ok) {
  console.log('PDF extraction failed:', extracted);
  process.exit(1);
}

const result = await extractKeyTerms(extracted.text);
console.log(JSON.stringify(result, null, 2));
if (result.ok) {
  for (const [name, term] of Object.entries(result.terms)) {
    if (term.sourceQuote === null) continue;
    console.log(name, quoteAppears(term.sourceQuote, extracted.text) ? 'FOUND' : 'NOT FOUND');
  }
}