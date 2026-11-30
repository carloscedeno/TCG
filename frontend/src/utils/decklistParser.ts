export const MAX_FILE_SIZE_BYTES = 512 * 1024; // 512 KB
export const MAX_UNIQUE_CARDS = 250;
export const MAX_CARD_NAME_LENGTH = 140;

export interface ParsedDeckItem {
  key: string;
  name: string;
  quantity: number;
}

export interface ParsedDecklistResult {
  items: ParsedDeckItem[];
  format: 'csv' | 'text';
  totalLines: number;
  totalCopies: number;
  truncatedCount: number;
  ignoredLines: number;
}

const SECTION_HEADERS = new Set([
  'commander',
  'commanders',
  'companion',
  'companions',
  'mainboard',
  'main deck',
  'main',
  'deck',
  'sideboard',
  'maybeboard',
  'considering',
  'lands',
  'creatures',
  'instants',
  'sorceries',
  'artifacts',
  'enchantments',
  'planeswalkers',
  'battles',
  'other',
  'tokens',
  'signature spells',
  'about',
]);

/**
 * Strips HTML tags, control characters, SQL comment/statement tokens, and trailing set/foil metadata.
 */
export function sanitizeCardName(raw: string): string {
  if (!raw) return '';

  let cleaned = String(raw)
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove control characters
    .replace(/[\x00-\x1F\x7F]/g, ' ')
    // Remove SQL comment/statement delimiters
    .replace(/--|\/\*|\*\/|;/g, ' ')
    // Remove Archidekt / Moxfield inline tags like ^Have,#37d67a^ or #!Tag
    .replace(/\^[^^]*\^/g, '')
    .replace(/\s+#[^\s]+/g, '')
    .trim();

  // Strip surrounding quotes if present
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Strip trailing finish markers: *F*, *E*, *A*, (F), (FE)
  cleaned = cleaned.replace(/\s+(?:\*[A-Za-z]+\*|\((?:F|FE|Foil|Etched)\))$/gi, '').trim();

  // Strip Moxfield/Arena/ManaBox trailing "(SET) 123p *F*" or "(SET) 123" or "[SET]"
  cleaned = cleaned
    .replace(/\s+\([A-Za-z0-9]{2,8}\)(?:\s+[A-Za-z0-9-]+)?(?:\s+\*[A-Za-z]+\*)?$/i, '')
    .replace(/\s+\[[A-Za-z0-9]{2,8}\](?:\s+[A-Za-z0-9-]+)?$/i, '')
    .trim();

  // Strip trailing finish markers again in case they preceded or followed differently
  cleaned = cleaned.replace(/\s+(?:\*[A-Za-z]+\*|\((?:F|FE|Foil|Etched)\))$/gi, '').trim();

  // Normalize internal whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  if (cleaned.length > MAX_CARD_NAME_LENGTH) {
    cleaned = cleaned.slice(0, MAX_CARD_NAME_LENGTH).trim();
  }

  return cleaned;
}

export function normalizeCardLookupKey(name: string): string {
  return name.trim().toLowerCase();
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectCsvHeader(firstLine: string): { delimiter: string; nameIdx: number; qtyIdx: number } | null {
  const delimiters = [',', '\t', ';', '|'];
  for (const delimiter of delimiters) {
    const cols = parseCsvLine(firstLine, delimiter).map((c) => c.toLowerCase().replace(/^"|"$/g, '').trim());
    if (cols.length < 2) continue;

    const nameIdx = cols.findIndex((c) =>
      c === 'name' || c === 'card name' || c === 'card' || c === 'nombre'
    );
    if (nameIdx === -1) continue;

    const qtyIdx = cols.findIndex((c) =>
      c === 'count' || c === 'quantity' || c === 'qty' || c === 'tradelist count' || c === 'cantidad'
    );

    return { delimiter, nameIdx, qtyIdx };
  }
  return null;
}

export function validateDecklistFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.txt') && !lower.endsWith('.csv')) {
    return 'Solo se permiten archivos .txt o .csv.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'El archivo supera el límite máximo permitido de 512 KB.';
  }
  return null;
}

export function parseDecklistText(rawText: string): ParsedDecklistResult {
  if (!rawText || typeof rawText !== 'string') {
    return { items: [], format: 'text', totalLines: 0, totalCopies: 0, truncatedCount: 0, ignoredLines: 0 };
  }

  const lines = rawText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { items: [], format: 'text', totalLines: 0, totalCopies: 0, truncatedCount: 0, ignoredLines: 0 };
  }

  const map = new Map<string, ParsedDeckItem>();
  let ignoredLines = 0;
  let truncatedCount = 0;

  const csvHeader = detectCsvHeader(lines[0]);
  if (csvHeader) {
    for (let i = 1; i < lines.length; i++) {
      const cells = parseCsvLine(lines[i], csvHeader.delimiter);
      const rawName = cells[csvHeader.nameIdx] || '';
      const cleanName = sanitizeCardName(rawName);
      if (!cleanName) {
        ignoredLines++;
        continue;
      }

      const rawQty = csvHeader.qtyIdx >= 0 ? parseInt(cells[csvHeader.qtyIdx] || '1', 10) : 1;
      const qty = Number.isFinite(rawQty) && rawQty > 0 ? Math.min(rawQty, 999) : 1;
      const key = normalizeCardLookupKey(cleanName);

      const existing = map.get(key);
      if (existing) {
        existing.quantity = Math.min(999, existing.quantity + qty);
      } else if (map.size < MAX_UNIQUE_CARDS) {
        map.set(key, { key, name: cleanName, quantity: qty });
      } else {
        truncatedCount++;
      }
    }

    const items = Array.from(map.values());
    return {
      items,
      format: 'csv',
      totalLines: lines.length - 1,
      totalCopies: items.reduce((sum, item) => sum + item.quantity, 0),
      truncatedCount,
      ignoredLines,
    };
  }

  // Plain text parser (Moxfield, MTG Arena, ManaBox, MTGO)
  for (const line of lines) {
    if (line.startsWith('//') || line.startsWith('#')) {
      ignoredLines++;
      continue;
    }

    const headerCandidate = line.replace(/:$/, '').toLowerCase();
    if (SECTION_HEADERS.has(headerCandidate)) {
      ignoredLines++;
      continue;
    }

    const qtyMatch = line.match(/^(?:SB:\s*)?(?:(\d+)\s*[xX]?\s+)?(.+)$/);
    if (!qtyMatch) {
      ignoredLines++;
      continue;
    }

    const qty = qtyMatch[1] ? Math.min(Math.max(1, parseInt(qtyMatch[1], 10)), 999) : 1;
    const cleanName = sanitizeCardName(qtyMatch[2]);

    if (!cleanName || SECTION_HEADERS.has(cleanName.toLowerCase())) {
      ignoredLines++;
      continue;
    }

    const key = normalizeCardLookupKey(cleanName);
    const existing = map.get(key);
    if (existing) {
      existing.quantity = Math.min(999, existing.quantity + qty);
    } else if (map.size < MAX_UNIQUE_CARDS) {
      map.set(key, { key, name: cleanName, quantity: qty });
    } else {
      truncatedCount++;
    }
  }

  const items = Array.from(map.values());
  return {
    items,
    format: 'text',
    totalLines: lines.length,
    totalCopies: items.reduce((sum, item) => sum + item.quantity, 0),
    truncatedCount,
    ignoredLines,
  };
}
