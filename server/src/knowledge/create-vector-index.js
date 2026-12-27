import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { LawChunk } from '../models/LawChunk.js';
import { EMBEDDING_DIMENSIONS } from './embeddings.js';
import { VECTOR_INDEX } from './search-law.js';

await connectDB();

async function findIndex() {
  const indexes = await LawChunk.listSearchIndexes();
  return indexes.find((index) => index.name === VECTOR_INDEX);
}

if (await findIndex()) {
  console.log('Index already exists.');
}else {
      await LawChunk.createSearchIndex({
         name: VECTOR_INDEX,
         type: 'vectorSearch',
         definition: {
            fields: [
                 { type: 'vector', path: 'embedding', numDimensions: EMBEDDING_DIMENSIONS, similarity: 'cosine' },
                 { type: 'filter', path: 'jurisdiction' },
                 { type: 'filter', path: 'status' },
                    ],
    },
  });
  console.log('Index requested. Atlas is building it...');
}

let ready = false;
for (let attempt = 1; attempt <= 36 && !ready; attempt++) {
  ready = Boolean((await findIndex())?.queryable);
  if (!ready) await new Promise((resolve) => setTimeout(resolve, 5000));
}
console.log(ready ? 'Index is ready.' : 'Still building. Run this script again in a few minutes.');

await mongoose.disconnect();