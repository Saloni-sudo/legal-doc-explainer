export function normalise(text) {
  return text.replace(/\s+/g, ' ').trim();
}

export function quoteAppears(quote, agreementText) {
  if (typeof quote !== 'string' || quote.length === 0) return false;
  return normalise(agreementText).includes(normalise(quote));
}