import mongoose from 'mongoose';
import { connectDB } from './db.js';
import { Analysis } from './models/Analysis.js';

await connectDB();

const saved = await Analysis.create({
  fileName: 'test-agreement.pdf',
  pages: 2,
  language: 'en',
  summary: 'Test summary',
  terms: {
    rent: { value: 'Rs. 18,000 per month', sourceQuote: 'monthly rent of Rs. 18,000', quoteFound: true },
    lockInPeriod: { value: null, sourceQuote: null, quoteFound: null },
  },
});
console.log('Saved id:', saved._id.toString());

const found = await Analysis.findById(saved._id).lean();
console.log(JSON.stringify(found, null, 2));

await mongoose.disconnect();
