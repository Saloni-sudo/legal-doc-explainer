import express from 'express';
import { explainClause } from './explain-clause.js';
import cors from 'cors';

const app = express();
const allowedOrigins=[process.env.CLIENT_ORIGIN || 'http://localhost:5173'];
app.use(cors ({origin :allowedOrigins }));
const PORT = process.env.PORT || 3001 ;

app.use ( express.json ( { limit: '10kb' } ));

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
    disclaimer: 'This is general information , not legal advice',
});
});

app.listen( PORT, ()=>{
    console.log ( `Server running on http://localhost:${PORT}`);
});

