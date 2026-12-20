import { readFile, writeFile, mkdir } from 'node:fs/promises';

const INPUT = 'server/knowledge/text/model-tenancy-act-2021.txt';
const BODY_START = 'THE MODEL TENANCY ACT, 2021';
const SECTION_LINE = /^(?:\d{4}\s+)?(\d{1,2})\.\s+(.*)$/;

const text = await readFile(INPUT, 'utf8');
const lines = text.split('\n').map((line) => line.trim());

const bodyStart = lines.indexOf(BODY_START);
if (bodyStart === -1) {
  console.error(`Could not find "${BODY_START}" in the text.`);
  process.exit(1);
}

function parseTitles(tocLines) {
  const titles = {};
  let lastNumber = null;

  for (const line of tocLines) {
    const match = line.match(SECTION_LINE);
    if (match) {
      lastNumber = Number(match[1]);
      titles[lastNumber] = match[2];
    } else if (lastNumber !== null && !titles[lastNumber].endsWith('.')) {
      titles[lastNumber] += ' ' + line;
    }
  }
  return titles;
}

const titles = parseTitles(lines.slice(0, bodyStart));
const numbers = Object.keys(titles);

console.log(`Body starts at line ${bodyStart + 1}`);
console.log(`Titles found: ${numbers.length}`);
console.log('Section 11:', titles[11]);
console.log('Section 29:', titles[29]);
console.log('Last:', numbers.at(-1), titles[numbers.at(-1)]);

// Step 2: cut the body (line 75 up to THE FIRST SCHEDULE) into sections.
const FIRST_SCHEDULE = 'THE FIRST SCHEDULE';
const PAGE_LINE = /^Page \d+ of \d+$/;
const CHAPTER_LINE = /^CHAPTER [IVXL]+$/;

const firstSchedule = lines.indexOf(FIRST_SCHEDULE);
if (firstSchedule === -1) {
  console.error(`Could not find "${FIRST_SCHEDULE}" in the text.`);
  process.exit(1);
}

function parseSections(bodyLines, titles) {
  const sections = [];
  let current = null;
  let chapter = null;
  let readingChapterTitle = false;

  for (const line of bodyLines) {
    if (line === '' || PAGE_LINE.test(line)) continue;

    if (CHAPTER_LINE.test(line)) {
      chapter = { number: line, title: '' };
      readingChapterTitle = true;
      continue;
    }

    if (readingChapterTitle) {
      if (line === line.toUpperCase()) {
        chapter.title = (chapter.title + ' ' + line).trim();
        continue;
      }
      readingChapterTitle = false;
    }

    const match = line.match(SECTION_LINE);
    const expected = current ? current.number + 1 : 1;

    if (match && Number(match[1]) === expected) {
      current = {
        number: expected,
        title: titles[expected],
        chapter: chapter ? `${chapter.number} — ${chapter.title}` : null,
        lines: [match[2]],
      };
      sections.push(current);
      continue;
    }

    if (current) current.lines.push(line);
  }
  return sections;
}

const sections = parseSections(lines.slice(bodyStart, firstSchedule), titles);
console.log(`\nSections found: ${sections.length}`);

if (sections.length !== numbers.length) {
  const lastFound = sections.at(-1)?.number ?? 0;
  console.warn(`⚠️ Expected ${numbers.length} sections, found ${sections.length}. Look at where section ${lastFound + 1} starts.`);
}

const s11 = sections.find((s) => s.number === 11);
console.log(`Section 11 chapter: ${s11.chapter}`);
console.log('--- Section 11 text ---');
console.log(s11.lines.join('\n'));

const sizes = sections.map((s) => ({ number: s.number, chars: s.lines.join('\n').length }));
sizes.sort((a, b) => b.chars - a.chars);
console.log('\nBiggest sections:', sizes.slice(0, 3));

const SECOND_SCHEDULE = 'THE SECOND SCHEDULE';
const OUTPUT_DIR = 'server/knowledge/chunks';
const OUTPUT = `${OUTPUT_DIR}/model-tenancy-act-2021.json`;
const SOURCE = {
  act: 'Model Tenancy Act, 2021',
  jurisdiction: 'model',
  status: 'model',
};

const secondSchedule = lines.indexOf(SECOND_SCHEDULE);
if ( SECOND_SCHEDULE === -1 ){
    console.error(`Could not find "${SECOND_SCHEDULE}" in the text.`);
    process.exit(1);
} 
const scheduleLines = lines
 .slice(secondSchedule + 1)
 .filter((line) => line !== '' && !PAGE_LINE.test(line));

 const chunks = sections.map((s) => ({
  id: `mta-2021-s${s.number}`,
  ...SOURCE,
  section: `Section ${s.number}`,
  title: s.title.replace(/\.$/, ''),
  chapter: s.chapter,
  text: s.lines.join('\n'),
}));

chunks.push({
  id: 'mta-2021-sch2',
  ...SOURCE,
  section: 'Second Schedule',
  title: 'Repair and maintenance responsibilities',
  chapter: null,
  text: scheduleLines.join('\n'),
});

await mkdir(OUTPUT_DIR, { recursive: true });
await writeFile(OUTPUT, JSON.stringify(chunks, null, 2), 'utf8');
console.log(`\nSaved ${chunks.length} chunks to ${OUTPUT}`);