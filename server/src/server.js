import { summarizeAgreement } from './summarize-agreement.js';
import multer from 'multer';
import { extractPdfText } from './extract-pdf.js';
import express from 'express';
import { explainClause } from './explain-clause.js';
import cors from 'cors';
import { extractKeyTerms } from './extract-key-terms.js';
import { verifyTerms } from './verify-terms.js';
import { connectDB } from './db.js';
import { Analysis } from './models/Analysis.js';

const app = express();
const allowedOrigins = [process.env.CLIENT_ORIGIN || 'http://localhost:5173'];
app.use(cors({ origin: allowedOrigins }));
const PORT = process.env.PORT || 3001;
const DISCLAIMER = 'This is not legal advice. Consult a lawyer before signing.';

app.use(express.json({ limit: '10kb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    const err = new Error('Only PDF files are allowed.');
    err.status = 415;
    err.expose = true;
    cb(err);
  },
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/explain', async (req, res) => {
  const { clauseText, language } = req.body;
  const result = await explainClause(clauseText, language);

  if (!result.ok) {
    const status = result.type === 'validation' ? 400 : 503;
    return res.status(status).json({ error: result.error });
  }

  res.json({ explanation: result.explanation });
});

app.get('/api/analyses', async(req,res,next)=>{
  try{
    const analyses = await Analysis.find()
    .sort({createdAt: -1 })
    .limit(20)
    .select('fileName pages language createdAt')
    .lean();

    res.json({ analyses });
  } catch (err){
    next(err);
  }
});

app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'please choose a file to upload' });
  }

  const language = req.body?.language ?? 'en';

  const extracted = await extractPdfText(req.file.buffer);
  if (!extracted.ok) {
    return res.status(400).json({ error: extracted.error });
  }

  const [summaryResult, termsResult] = await Promise.all([
    summarizeAgreement(extracted.text, language),
    extractKeyTerms(extracted.text),
  ]);

  if (summaryResult.type === 'validation') {
    return res.status(400).json({ error: summaryResult.error });
  }

  if (!summaryResult.ok && !termsResult.ok) {
    return res.status(503).json({ error: summaryResult.error });
  }
  const summary = summaryResult.ok ? summaryResult.summary : null;
  const terms = termsResult.ok ? verifyTerms(termsResult.terms, extracted.text) : null;


  let id = null;
  try {
    const saved = await Analysis.create({
      fileName: req.file.originalname.slice(0, 255),
      pages: extracted.pages,
      language,
      summary,
      terms,
    });
    id = saved._id.toString();
  } catch (err) {
    console.error('Could not save analysis:', err);
  }

  res.json({
    id,
    pages: extracted.pages,
    summary,
    summaryError: summaryResult.ok ? null : summaryResult.error,
    terms,
    termsError: termsResult.ok ? null : termsResult.error,
    disclaimer: DISCLAIMER,
  });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 5 MB).' : 'Upload failed. Send one PDF in the "file" field.';
    return res.status(status).json({ error: message });
  }

  if (err.expose) {
    return res.status(err.status ?? 400).json({ error: err.message });
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

try {
  await connectDB();
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

