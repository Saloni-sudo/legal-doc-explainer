import KeyTermCard from './KeyTermCard.jsx';

const LABELS = {
  rent: 'Monthly rent',
  securityDeposit: 'Security deposit',
  lockInPeriod: 'Lock-in period',
  noticePeriod: 'Notice period',
  rentIncrease: 'Rent increase',
  maintenanceCharges: 'Maintenance charges',
  repairs: 'Repairs',
};

const EMPTY = { value: null, sourceQuote: null, quoteFound: null };

export default function KeyTermsGrid({ terms }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
      {Object.entries(LABELS).map(([key, label]) => (
        <KeyTermCard key={key} label={label} term={terms[key] ?? EMPTY} />
      ))}
    </div>
  );
}