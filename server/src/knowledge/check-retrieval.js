import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { searchLaw } from './search-law.js';
import { retrieveLaw } from './retrieve-law.js';

// the answer key: which section SHOULD be found
const tests = [
  { q: 'How much security deposit can the landlord take?', jurisdiction: 'UP', expected: ['up-2021-s11'] },
  { q: 'Who has to repair the property?', jurisdiction: 'UP', expected: ['up-2021-s15'] },
  { q: 'Can my landlord throw me out with 7 days notice?', jurisdiction: 'model', expected: ['mta-2021-s21'] },
  { q: 'Can the owner enter my flat without telling me?', jurisdiction: 'model', expected: ['mta-2021-s17'] },
  { q: 'Can I rent out my flat to someone else?', jurisdiction: 'model', expected: ['mta-2021-s7'] },
  { q: 'Who pays for painting and tap repairs?', jurisdiction: 'model', expected: ['mta-2021-s15', 'mta-2021-sch2'] },
  
];

// position of the first correct section (1 = top), or null if missing
function rankOf(ids, expected) {
  const i = ids.findIndex((id) => expected.includes(id));
  return i === -1 ? null : i + 1;
}

await connectDB();

const score = { vector: { top1: 0, top5: 0 }, hybrid: { top1: 0, top5: 0 } };

for (const t of tests) {
  const results = {
    vector: await searchLaw(t.q, t.jurisdiction, 5),
    hybrid: await retrieveLaw(t.q, t.jurisdiction, 5),
  };

  console.log('\n', t.q);
  for (const [name, docs] of Object.entries(results)) {
    const rank = rankOf(docs.map((d) => d._id), t.expected);
    if (rank === 1) score[name].top1++;
    if (rank !== null) score[name].top5++;
    console.log(`  ${name}: rank ${rank ?? 'MISS'}`);
  }
}

console.log('\nOut of', tests.length, score);
await mongoose.disconnect();