import { summarizeAgreement } from './summarize-agreement.js';
import multer from 'multer';
import { extractPdfText } from './extract-pdf.js';
import express from 'express';
import { explainClause } from './explain-clause.js';
import cors from 'cors';

const app = express();
const allowedOrigins=[process.env.CLIENT_ORIGIN || 'http://localhost:5173'];
app.use(cors ({origin :allowedOrigins }));
const PORT = process.env.PORT || 3001 ;
const DISCLAIMER = 'This is not legal advice. Consult a lawyer before signing.';

app.use ( express.json ( { limit: '10kb' } ));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed.'));
  },
});

app.get('/api/health',(req,res) => {
    res.json({ status: 'ok' });
});

app.post( '/api/explain', async ( req, res)=>{
    const { clauseText, language } = req.body;
    const result=await explainClause ( clauseText, language );

if (!result.ok){
     const status = result.type === 'validation' ? 400 : 503;
     return res.status(status).json({ error: result.error });
}

res.json({
    explanation: result.explanation,
   
});
});

app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please choose a file to upload.' });
  }
 
  const language = req.body ?.language ?? 'en';

   const extracted = await extractPdfText(req.file.buffer);
  if (!extracted.ok) {
    return res.status(400).json({ error: extracted.error });
  }

  const result = await summarizeAgreement(extracted.text, language);
  if (!result.ok) {
    const status = result.type === 'validation' ? 400 : 503;
    return res.status(status).json({ error: result.error });
  }

 res.json({ pages: extracted.pages, summary: result.summary, disclaimer: DISCLAIMER });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 5 MB).' : 'Upload failed. Send one PDF in the "file" field.';
    return res.status(status).json({ error: message });
  }
  if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

app.listen( PORT, ()=>{
    console.log ( `Server running on http://localhost:${PORT}`);
});

