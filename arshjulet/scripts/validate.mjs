// Kontrollerar en .arshjulet.json på samma sätt som importen i Årshjulet. Kräver Node 18 eller senare, inga beroenden.
//
//   node scripts/validate.mjs <fil>
//
// Slutkod 0: filen kan importeras (anmärkningar kan finnas). Slutkod 1: filen kan inte importeras.
import { readFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';

const COLORS = ['blue', 'green', 'yellow', 'purple', 'orange', 'teal', 'pink', 'gray'];
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MAX = { name: 80, note: 500, categories: 8, activities: 200 };

const isObject = x => typeof x === 'object' && x !== null && !Array.isArray(x);
const text = x => (typeof x === 'string' ? x.trim() : '');

function readDate(x) {
  const m = /^(?:\d{4}-)?(\d{2})-(\d{2})$/.exec(text(x));
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  return month >= 1 && month <= 12 && day >= 1 && day <= DAYS[month - 1] ? { month, day } : null;
}

/** Ger { errors, warnings, summary }. Fel stoppar importen, anmärkningar bör rättas före överlämningen. */
export function validate(input) {
  const errors = [];
  const warnings = [];
  const done = (summary = '') => ({ errors, warnings, summary });

  if (Buffer.byteLength(input, 'utf8') > 1_000_000) {
    errors.push('Filen är för stor (högst 1 MB).');
    return done();
  }
  let raw;
  try {
    raw = JSON.parse(input.replace(/^\uFEFF/, ''));
  } catch (e) {
    errors.push(`Filen är inte giltig JSON: ${e.message}`);
    return done();
  }
  if (!isObject(raw) || raw.format !== 'arshjulet') errors.push('"format" ska vara "arshjulet".');
  else if (raw.version !== 1) errors.push('"version" ska vara 1.');
  const wheel = isObject(raw) ? raw.wheel : undefined;
  if (!isObject(wheel)) {
    errors.push('Fältet "wheel" saknas.');
    return done();
  }

  const long = (value, max, where) => {
    if (text(value).length > max) warnings.push(`${where} är längre än ${max} tecken och kortas.`);
  };
  if (text(wheel.title) === '') errors.push('"title" saknas.');
  long(wheel.title, MAX.name, 'Titeln');
  if (!Number.isInteger(wheel.year) || wheel.year < 2000 || wheel.year > 2100) errors.push('"year" ska vara ett heltal mellan 2000 och 2100.');
  const startMonth = wheel.startMonth === undefined ? 1 : wheel.startMonth;
  if (!Number.isInteger(startMonth) || startMonth < 1 || startMonth > 12) errors.push('"startMonth" ska vara ett heltal från 1 till 12.');
  const { categories, activities } = wheel;
  if (!Array.isArray(categories) || categories.length === 0) errors.push('"categories" saknas eller är tom.');
  if (!Array.isArray(activities)) errors.push('"activities" saknas.');
  if (!Array.isArray(categories) || !Array.isArray(activities)) return done();
  if (categories.length > MAX.categories) errors.push(`För många kategorier: högst ${MAX.categories}.`);
  if (activities.length > MAX.activities) errors.push(`För många aktiviteter: högst ${MAX.activities}.`);

  const ids = new Set();
  const colors = new Set();
  let hasOther = false;
  categories.forEach((c, i) => {
    const where = `Kategori ${i + 1}`;
    if (!isObject(c) || text(c.id) === '' || text(c.name) === '') return errors.push(`${where} saknar id eller namn.`);
    if (ids.has(text(c.id))) errors.push(`${where} har samma id som en annan kategori ("${text(c.id)}").`);
    ids.add(text(c.id));
    if (['övrigt', 'other'].includes(text(c.name).toLowerCase())) hasOther = true;
    if (!COLORS.includes(c.color)) warnings.push(`${where} har en okänd färg. Välj en av: ${COLORS.join(', ')}.`);
    else if (colors.has(c.color)) warnings.push(`${where} har samma färg som en annan kategori.`);
    colors.add(c.color);
    long(c.name, MAX.name, `${where}: namnet`);
  });

  activities.forEach((a, i) => {
    const where = isObject(a) && text(a.name) !== '' ? `Aktivitet ${i + 1} ("${text(a.name).slice(0, 40)}")` : `Aktivitet ${i + 1}`;
    if (!isObject(a) || text(a.name) === '') return errors.push(`${where} saknar namn.`);
    const start = readDate(a.start);
    if (!start) errors.push(`${where}: "start" ska vara ett datum som finns, skrivet MM-DD.`);
    const noEnd = a.end === undefined || a.end === null || a.end === '';
    const end = noEnd ? null : readDate(a.end);
    if (!noEnd && !end) errors.push(`${where}: "end" ska vara ett datum som finns, skrivet MM-DD.`);
    if (start && end && Number.isInteger(startMonth)) {
      const order = d => ((d.month - startMonth + 12) % 12) * 31 + d.day;
      if (order(end) < order(start)) warnings.push(`${where} slutar före den börjar i hjulet och ritas över hjulets början. Stämmer det?`);
    }
    if (!ids.has(text(a.categoryId))) {
      if (!hasOther && categories.length >= MAX.categories) errors.push(`${where} har en kategori som inte finns i listan.`);
      else warnings.push(`${where} har en okänd categoryId och läggs i Övrigt.`);
    }
    long(a.name, MAX.name, `${where}: namnet`);
    long(a.owner, MAX.name, `${where}: ansvarig`);
    long(a.note, MAX.note, `${where}: anteckningen`);
  });
  if (activities.length > 40) warnings.push(`${activities.length} aktiviteter gör hjulet svårläst. Överväg att slå ihop eller dela upp i två hjul.`);
  return done(`${activities.length} aktiviteter i ${categories.length} kategorier`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error('Ange en fil: node scripts/validate.mjs <fil>');
    process.exit(1);
  }
  const { errors, warnings, summary } = validate(readFileSync(file, 'utf8'));
  for (const e of errors) console.error(`FEL: ${e}`);
  for (const w of warnings) console.log(`ANMÄRKNING: ${w}`);
  if (errors.length > 0) process.exit(1);
  console.log(`OK: ${summary}${warnings.length > 0 ? `, ${warnings.length} att se över` : ''}`);
}
