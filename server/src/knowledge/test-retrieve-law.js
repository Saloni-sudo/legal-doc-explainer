import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { retrieveLaw } from './retrieve-law.js';

await connectDB();

const questions = [
  'How much security deposit can the landlord take?',
  'When can the landlord increase the rent?',
];

for (const question of questions) {
  console.log('\n', question);
  const results = await retrieveLaw(question, 'UP');
  for (const doc of results) {
    console.log(doc._id, '|', doc.status, '|', doc.title);
  }
}

await mongoose.disconnect();