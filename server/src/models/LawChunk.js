import mongoose from 'mongoose';

const lawChunkSchema = new mongoose.Schema({
  _id: String,
  act: { type: String, required: true },
  jurisdiction: { type: String, required: true },
  status: { type: String, enum:['model','in_force','struck_down', 'unclear'],required: true },
  section: { type: String, required: true },
  title: { type: String, required: true },
  chapter: { type: String, default: null },
  text: { type: String, required: true },
  embeddingModel: { type: String, required: true },
  embedding: { type: [Number], required: true, select: false },
});

export const LawChunk = mongoose.model('LawChunk', lawChunkSchema);