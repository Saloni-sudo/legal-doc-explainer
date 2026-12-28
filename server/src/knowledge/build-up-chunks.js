import { readFile, writeFile } from 'node:fs/promises';

const INPUT = 'server/knowledge/raw/up-tenancy-act-2021.sections.json';
const OUTPUT = 'server/knowledge/chunks/up-tenancy-act-2021.clean.json';

const STRUCK_DOWN = [8, 9, 10, 38, 42]; 
const UNCLEAR = [21, 22]; 

const FIXES = [
  [1, 'Short title, extent, ', ''],
  [19, 'bchalf', 'behalf'],
];

function statusFor(section) {
  if (STRUCK_DOWN.includes(section)) return 'struck_down';
  if (UNCLEAR.includes(section)) return 'unclear';
  return 'in_force';
}

const sections = JSON.parse(await readFile(INPUT, 'utf8'));

const chunks = sections.map(({ section, title, text }) => {
  let clean = text.replaceAll('@span', '');

  for (const [number, wrong, right] of FIXES) {
    if (number !== section) continue;
    if (!clean.includes(wrong)) console.warn(`⚠️ fix not found in s${section}: ${wrong}`);
    clean = clean.replace(wrong, right);
  }

    return {
    id: `up-2021-s${section}`,
    act: 'Uttar Pradesh Regulation of Urban Premises Tenancy Act, 2021',
    jurisdiction: 'UP',
    status: statusFor(section),
    section: String(section),
    title,
    chapter: null,
    text: clean.trim(),
  };
});

await writeFile(OUTPUT, JSON.stringify(chunks, null, 2));

const count = (s) => chunks.filter((c) => c.status === s).length;
console.log('total:', chunks.length);
console.log('struck_down:', count('struck_down'), '| unclear:', count('unclear'), '| in_force:', count('in_force'));

