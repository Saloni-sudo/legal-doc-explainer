export default function keyTermsCard({ label, term }) {
    const notMentioned = term.value === null;

    return (
     <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: 12 }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#555' }}>{label}</h3>

      {notMentioned ? (
        <p style={{ margin: 0, color: '#888' }}>Not mentioned</p>
      ) : (
        <>
          <p style={{ margin: '0 0 8px', fontWeight: 'bold' }}>{term.value}</p>
          <blockquote style={{ margin: 0, fontSize: 13, color: '#555', fontStyle: 'italic' }}>
            "{term.sourceQuote}"
          </blockquote>
          {term.quoteFound === false && (
            <p style={{ margin: '8px 0 0', color: '#b45309', fontSize: 13 }}>
              ⚠️ This quote was not found in your PDF. Check the agreement yourself.
            </p>
          )}
        </>
      )}
    </div>
    );
}