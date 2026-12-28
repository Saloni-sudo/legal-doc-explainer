import { embedTexts } from './embeddings.js';
import { LawChunk } from '../models/LawChunk.js';

export const VECTOR_INDEX = 'law_vector_index';

export async function searchLaw(question, jurisdiction, limit = 5) {
  const { embeddings } = await embedTexts([question], 'RETRIEVAL_QUERY');

  return LawChunk.aggregate([
    {
      $vectorSearch: {
        index: VECTOR_INDEX,
        path: 'embedding',
        queryVector: embeddings[0],
        numCandidates: limit * 20,
        limit,
        filter: { jurisdiction , status: { $ne: 'struck_down' } },
      },
    },
    {
      $project: {
        section: 1,
        title: 1,
        text: 1,
        score: { $meta: 'vectorSearchScore' },
      },
    },
  ]);
}