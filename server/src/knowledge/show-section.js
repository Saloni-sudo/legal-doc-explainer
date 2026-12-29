import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { LawChunk } from '../models/LawChunk.js';

await connectDB();

const doc = await LawChunk.findById(process.argv[2]).lean(); // argv[2] = the id you type
console.log(JSON.stringify(doc?.text)); // stringify shows hidden \n and odd characters

await mongoose.disconnect();