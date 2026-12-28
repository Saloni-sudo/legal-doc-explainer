import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { LawChunk } from '../models/LawChunk.js';

const NAME = process.argv[2] ?? 'model-tenancy-act-2021';
const PATH = new URL(`../../knowledge/chunks/${NAME}.embedded.json`, import.meta.url);
const chunks = JSON.parse(await readFile(PATH, 'utf8'));

await connectDB();

for (const { id, ...fields } of chunks) {
  const doc = new LawChunk({ _id: id, ...fields });
  await doc.validate();
  await LawChunk.replaceOne({ _id: id }, doc.toObject(), { upsert: true });
}

const total = await LawChunk.countDocuments();
console.log(`Chunks in database: ${total}`);

const sample = await LawChunk.findById('mta-2021-s11').select('+embedding').lean();
console.log(`${sample._id} | ${sample.title} | ${sample.embedding.length} numbers`);

await mongoose.disconnect();