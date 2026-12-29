import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { answerQuestion } from './answer-question.js';

await connectDB();

for (const question of [
  'How much security deposit can the landlord take?',
  'When can the landlord increase the rent?',
]) {
  console.log('\n', question);
  console.log(JSON.stringify(await answerQuestion(question, 'UP'), null, 2));
}

await mongoose.disconnect();