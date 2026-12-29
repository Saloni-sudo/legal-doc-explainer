export function normalise(text) {
  return text.replace(/\s+/g, ' ').trim();
}

// remove ALL spaces and line breaks, only for comparing
function squash(text) {
  return text.replace(/\s+/g, '');
}

export function quoteAppears(quote, text) {
  if (!quote) return false;
  const needle = squash(quote);
  if (needle === '') return false; // every string includes ''
  return squash(text).includes(needle); // YOUR TURN
}