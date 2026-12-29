import { LawChunk } from '../models/LawChunk.js';
import { searchLaw } from './search-law.js';

const K = 60;    // RRF constant
const POOL = 10; // candidates taken from each search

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
    { $project: { _id: 1 } }, // we only need ids for merging
  ]);
}

// merge ranked lists into one list of ids, best first
function fuseIds(lists) {
  const scores = new Map();
  for (const list of lists) {
    list.forEach((doc, i) => {
      const points = 1 / (K + i + 1); // i + 1 is the rank
      scores.set(doc._id, (scores.get(doc._id) ?? 0) + points);
    });
  }
  return [...scores].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

export async function retrieveLaw(question, jurisdiction, limit = 5) {
  // run both searches at the same time
  const [vector, keyword] = await Promise.all([
    searchLaw(question, jurisdiction, POOL),
    keywordSearch(question, jurisdiction, POOL),
  ]);

   const ids = fuseIds([vector, keyword]).slice(0, limit);

   // fetch the full sections; MongoDB does NOT keep the order of $in
  const docs = await LawChunk.find({ _id: { $in: ids } }).lean();
  const byId = new Map(docs.map((doc) => [doc._id, doc]));

  return ids.map((id) => byId.get(id));
}