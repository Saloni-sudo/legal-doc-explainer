import { cosineSimilarity } from 'ai';
import { embedTexts, EMBEDDING_DIMENSIONS } from './embeddings.js';
import { myCosine } from './similarity.js';

const docs = [
  'The landlord shall refund the security deposit to the tenant when the tenant hands over vacant possession of the premises.',
  'The landlord may enter the premises after giving the tenant at least twenty-four hours notice in writing.',
  'The Rent Court shall decide the appeal within sixty days.',
];
const question = 'Can the owner keep my advance money?';
const docResult = await embedTexts(docs, 'RETRIEVAL_DOCUMENT');
const queryResult = await embedTexts([question], 'RETRIEVAL_QUERY');
const questionVector = queryResult.embeddings[0];

console.log(`Vector length: ${docResult.embeddings[0].length} (expected ${EMBEDDING_DIMENSIONS})`);
console.log('First 5 numbers of doc 1:', docResult.embeddings[0].slice(0, 5));


const ranked = docs
  .map((doc, i) => ({ doc, score: cosineSimilarity(questionVector, docResult.embeddings[i]) }))
  .sort((a, b) => b.score - a.score);
  console.log(`\nQuestion: ${question}`);
 for (const { doc, score } of ranked) {
  console.log(`${score.toFixed(3)}  ${doc.slice(0, 60)}…`);
}

const sdkScore = cosineSimilarity(questionVector, docResult.embeddings[0]);
const myScore = myCosine(questionVector, docResult.embeddings[0]);
console.log(`\nDoc 1 — SDK: ${sdkScore}  mine: ${myScore}`);