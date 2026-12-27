import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { searchLaw } from './search-law.js';

await connectDB();

const tests = [
  ['How much advance money can the owner ask for?', 'model'],
  ['Can the owner throw me out with 7 days notice?', 'model'],
  ['How much advance money can the owner ask for?', 'UP'],
];

for (const [question, jurisdiction] of tests) {
  const results = await searchLaw(question, jurisdiction);
  console.log(`\nQ: ${question} [${jurisdiction}] → ${results.length} results`);
  for (const r of results) {
    console.log(`  ${r.score.toFixed(3)}  ${r._id}  ${r.title}`);
  }
}

await mongoose.disconnect();