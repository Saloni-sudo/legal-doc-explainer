import { useState } from "react";
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function ClauseExplainer () {
    const [ clauseText, setClauseText ] = useState ('');
    const [language, setLanguage] = useState ('English');
    const [ result , setResult ] = useState ( null );
    const [error, setError ] = useState ( '' );
    const [ loading , setLoading ] = useState (false) ;


    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try{
            const res = await fetch (`${API_URL}/api/explain`,
                {
                    method: 'POST',
                    headers: { 'Content-Type' : `application/json`},
                    body : JSON.stringify({ clauseText, language }),
                }
            );

            const data = await res.json();

            if(!res.ok){
                setError(data.error || ' Something went wrong.');
                return;
            }
            
            setResult(data);

        }

        catch {
            setError( 'Could not reach the Server. is it running?');
        }
        finally{
            setLoading(false);
        }
     }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Rent Clause Explainer</h1>

      <textarea
        value={clauseText}
        onChange={(e) => setClauseText(e.target.value)}
        rows={6}
        maxLength={3000}
        placeholder="Paste one clause from your rent agreement..."
      />
      <p>{clauseText.length} / 3000</p>

     <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option>English</option>
        <option>Hindi</option>
        <option>Hinglish</option>
      </select>

     <button type="submit" disabled={loading || !clauseText.trim()}>
        {loading ? 'Explaining...' : 'Explain'}
      </button>

     {error && <p style={{ color: 'crimson' }}>{error}</p>}

     {result && (
        <div>
          <p>{result.explanation}</p>
          <small>{result.disclaimer}</small>
        </div>
      )}
    </form>
  );
}  