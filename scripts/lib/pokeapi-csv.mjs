export const CSV_BASE =
  'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv';
export const USER_AGENT =
  'PokedexGuias/1.0 (+https://pokedex-guias.vercel.app)';

export const SPANISH_LANGUAGE_ID = '7';
export const ENGLISH_LANGUAGE_ID = '9';

/**
 * Parser CSV mínimo con soporte de comillas, comas y saltos de línea dentro
 * de campos. Los CSV de PokeAPI incluyen textos multilínea y comillas dobles.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      field = '';
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((value) => value !== '')) rows.push(row);
  }

  if (rows.length === 0) return [];

  const [header, ...values] = rows;
  return values.map((valuesRow) =>
    Object.fromEntries(
      header.map((column, index) => [column.replace(/^\uFEFF/, ''), valuesRow[index] ?? ''])
    )
  );
}

export async function fetchCsv(name) {
  const response = await fetch(`${CSV_BASE}/${name}.csv`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    throw new Error(`${name}.csv respondió ${response.status}`);
  }
  return parseCsv(await response.text());
}

export function cleanText(value) {
  return (value ?? '')
    .replace(/\u00ad/g, '')
    .replace(/\f/g, ' ')
    .replace(/\r/g, ' ')
    .replace(/\n+/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export function humanizeIdentifier(identifier) {
  return identifier
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function toIntOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}
