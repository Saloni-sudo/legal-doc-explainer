const CITATION_LINE = /^\d{1,3} of$/;
const LEADING_YEAR = /^\d{4}\.?\s*/;

 export function normalise(s) {
  return s.replace(/-/g, '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
}
function matchTitleAt(lines, start, titles) {
  if (lines[start].trim() === '') return -1;
  let joined = '';
  for (let end = start; end < lines.length; end++) {
    joined = normalise(`${joined} ${lines[end]}`);
        if (!titles.some((t) => t.startsWith(joined))) return -1;
            if (titles.includes(joined)) return end;
  }
  return -1;
}

export function cleanChunkText(text, rawTitles) {
  const titles = rawTitles.map(normalise);
  const lines = text.split('\n');
  const kept = [];
  const removed = [];

  for (let i = 0; i < lines.length; i++) {
    if (CITATION_LINE.test(lines[i].trim())) {
      removed.push(lines[i].trim());

const next = lines[i + 1];
 if (next !== undefined && LEADING_YEAR.test(next.trim())) {
    const rest = next.trim().replace(LEADING_YEAR, '');
     removed.push(next.trim().slice(0, 4));
        if (rest === '') i++;
        else lines[i + 1] = rest;
      }
      continue;
    }

const end = matchTitleAt(lines, i, titles);
    if (end !== -1) {
      removed.push(lines.slice(i, end + 1).join(' / '));
      i = end;
      continue;
    }

        kept.push(lines[i]);
  }
  return { text: kept.join('\n'), removed };
}

export function applyManualFixes(chunks, fixes){
    const result = chunks.map((c)=>({...c}));
    const appliedFixes = [];
    for(const fix of fixes){
        const count = result.reduce((n,c)=> n + c.text.split(fix.find).length-1,0);
         if (count !== 1) {
         console.warn(`⚠️  Fix for "${fix.title}" skipped: matched ${count} times, expected 1`);
         continue;
        }
       const target = result.find((c) => c.text.includes(fix.find));
      target.text = target.text.replace(fix.find, fix.replace);
      appliedFixes.push(fix);
  }
  return { chunks: result, appliedFixes };
}