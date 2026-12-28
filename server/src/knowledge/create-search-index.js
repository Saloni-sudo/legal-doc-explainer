import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { LawChunk } from '../models/LawChunk.js';

await connectDB();

await LawChunk.createSearchIndex({
     name: 'law_text_index',
       type: 'search',
  definition: {
    mappings: {
      dynamic: false, // index only the fields listed here
      fields: {
        title: { type: 'string', analyzer: 'lucene.english' },
        text: { type: 'string', analyzer: 'lucene.english' },
        jurisdiction: { type: 'token' }, // token = match the whole value exactly
        status: { type: 'token' },
      },
    },
  },
});

console.log('Index requested. Atlas builds it in the background.');
await mongoose.disconnect();