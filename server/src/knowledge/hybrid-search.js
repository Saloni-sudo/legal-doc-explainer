import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { LawChunk } from '../models/LawChunk.js';
import { searchLaw } from './search-law.js';

const K = 60;

function keywordSearch(question, jurisdiction, limit) {
  return LawChunk.aggregate([
    {
      $search: {
        index: 'law_text_index',
        compound: {
          must: [{ text: { query: question, path: ['title', 'text'] } }],
          filter: [{ equals: { path: 'jurisdiction', value: jurisdiction } }],
          mustNot: [{ equals: { path: 'status', value: 'struck_down' } }],
        },
      },
    },
    { $limit: limit },
    { $project: { section: 1, title: 1 } },
  ]);
}

function fuse(lists) {
  const totals = new Map();
  for (const list of lists) {
    list.forEach((doc, i) => {
      const rank = i + 1;
      const points = 1 / (K + rank);
      const old = totals.get(doc._id)?.score ?? 0;
      totals.set(doc._id, { id: doc._id, title: doc.title, score: old + points });
    });
  }
  return [...totals.values()].sort((a, b) => b.score - a.score);
}

await connectDB();

const tests = [
  ['Can my landlord throw me out with 7 days notice?', 'model'],
  ['How much security deposit can the landlord take?', 'UP'],
];

for (const [question, jurisdiction] of tests) {
  const vector = await searchLaw(question, jurisdiction, 10);
  const keyword = await keywordSearch(question, jurisdiction, 10);

  console.log('\n', jurisdiction, '|', question);
  console.log('vector :', vector.slice(0, 5).map((d) => d._id).join(', '));
  console.log('keyword:', keyword.slice(0, 5).map((d) => d._id).join(', '));
  console.log('hybrid :', fuse([vector, keyword]).slice(0, 5).map((d) => d.id).join(', '));
}

await mongoose.disconnect();