import { readFile } from 'node:fs/promises';
import { extractPdfText } from './extract-pdf.js';
import { summarizeAgreement } from './summarize-agreement.js';

const buffer = await readFile( '../samples/sample-rent-agreement-1.pdf');

const extracted = await  extractPdfText(buffer);
if( !extracted.ok ){
    console.error(extracted);
    process.exit(1);
}
console.log( `Extracted ${extracted.text.length} characters from ${extracted.pages} pages\n` );

const language = process.argv[2] ?? 'en';
const result = await summarizeAgreement(extracted.text, language);
console.log(result);

