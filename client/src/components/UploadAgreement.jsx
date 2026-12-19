import KeyTermsGrid from './KeyTermsGrid.jsx';
import { API_URL } from '../config.js';
import { useState } from 'react';


const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function UploadAgreement({ onUploaded }) {
    const [file, setFile] = useState(null);
    const [language, setLanguage] = useState('en');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleFileChange(e) {
        const choosen = e.target.files[0];
        setResult(null);
        setError('');

        if (!choosen) {
            setFile(null);
            return;
        }

        if (choosen.size > MAX_FILE_SIZE) {
            setFile(null);
            setError('File is too large.Max size is 5 MB');
            return;
        }
        setFile(choosen);
    }

    async function handlesubmit(e) {
        e.preventDefault();

        if (!file) {
            setError('Please choose a pdf first.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('language', language);

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await fetch(`${API_URL}/api/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();


            if (!res.ok) {
                setError(data.error || 'Something went wrong.');
                return;
            }

            setResult(data);
            if (data.id) onUploaded?.();
        } catch (err) {
            setError('Could not reach the server.');
        } finally {
            setLoading(false);
        }
    }


    return (
        <div>
            <h2>Upload rent agreement</h2>

            <form onSubmit={handlesubmit}>
                <input type="file" accept="application/pdf" onChange={handleFileChange} />

                <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                </select>

                <button type="submit" disabled={loading}>
                    {loading ? 'Reading agreement...' : 'Explain agreement'}
                </button>
            </form>

            {file && <p>Selected: {file.name} ({Math.round(file.size / 1024)} KB)</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {result && (
                <div style={{ marginTop: '1rem' }}>
                    <h3>Summary ({result.pages} pages)</h3>
                    {result.summary ? (
                        <p style={{ whiteSpace: 'pre-line' }}>{result.summary}</p>
                    ) : (
                        <p style={{ color: '#b45309' }}>Summary unavailable: {result.summaryError}</p>
                    )}

                    <h3>Key terms</h3>
                    {result.terms ? (
                        <KeyTermsGrid terms={result.terms} />
                    ) : (
                        <p style={{ color: '#b45309' }}>Key terms unavailable: {result.termsError}</p>
                    )}

                    <p style={{ fontStyle: 'italic' }}>⚠️ {result.disclaimer}</p>
                </div>
            )}
        </div>
    );
}