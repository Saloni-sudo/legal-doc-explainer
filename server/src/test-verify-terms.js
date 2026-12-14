import { readFile } from 'node:fs/promises';
import { extractPdfText } from './extract-pdf.js';
import { verifyTerms } from './verify-terms.js';

const buffer = await readFile('samples/sample-rent-agreement-1.pdf');
const extracted = await extractPdfText(buffer);

const fakeTerms = {
  lockInPeriod: { value: '11 months', sourceQuote: 'Both parties agree to a lock-in period of 11 months.' },
  repairs: { value: 'Landlord pays', sourceQuote: 'This sentence is not in the PDF at all.' },
  noticePeriod: { value: null, sourceQuote: null },
};

console.log(JSON.stringify(verifyTerms(fakeTerms, extracted.text), null, 2));