import {
  parseDecklistText,
  sanitizeCardName,
  validateDecklistFile,
  MAX_FILE_SIZE_BYTES,
  MAX_UNIQUE_CARDS,
} from '../utils/decklistParser';

describe('decklistParser', () => {
  it('parses Moxfield / ManaBox / Arena text format and aggregates duplicates', () => {
    const input = `
Commander
1 Atraxa, Praetors' Voice (2XM) 190 *F*

Mainboard
1 Sol Ring (CMM) 217 *F*
2x Sol Ring (LTC) 284
4 Lightning Bolt
Delver of Secrets // Insectile Aberration
// Comment line
Sideboard:
2 Counterspell (CMM) 81
`;

    const res = parseDecklistText(input);
    expect(res.format).toBe('text');
    expect(res.items).toEqual([
      { key: "atraxa, praetors' voice", name: "Atraxa, Praetors' Voice", quantity: 1 },
      { key: 'sol ring', name: 'Sol Ring', quantity: 3 },
      { key: 'lightning bolt', name: 'Lightning Bolt', quantity: 4 },
      {
        key: 'delver of secrets // insectile aberration',
        name: 'Delver of Secrets // Insectile Aberration',
        quantity: 1,
      },
      { key: 'counterspell', name: 'Counterspell', quantity: 2 },
    ]);
    expect(res.totalCopies).toBe(11);
  });

  it('parses Moxfield/ManaBox CSV with quoted commas in card names', () => {
    const csv = `Count,Tradelist Count,Name,Edition,Condition,Language,Foil
1,1,"Samut, Tyrant of Naktamun",dft,Near Mint,English,
4,0,Lightning Bolt,2xm,Near Mint,English,foil`;

    const res = parseDecklistText(csv);
    expect(res.format).toBe('csv');
    expect(res.items).toEqual([
      { key: 'samut, tyrant of naktamun', name: 'Samut, Tyrant of Naktamun', quantity: 1 },
      { key: 'lightning bolt', name: 'Lightning Bolt', quantity: 4 },
    ]);
  });

  it('sanitizes XSS and SQL injection tokens from card names', () => {
    const dirty = `<script>alert(1)</script>Sol Ring'; DROP TABLE products;--`;
    const cleaned = sanitizeCardName(dirty);
    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain(';');
    expect(cleaned).not.toContain('--');
    expect(cleaned).toContain('Sol Ring');
  });

  it('validates file extension and 512KB limit', () => {
    const badExt = new File(['abc'], 'deck.exe', { type: 'application/octet-stream' });
    expect(validateDecklistFile(badExt)).toContain('.txt o .csv');

    const bigContent = new Uint8Array(MAX_FILE_SIZE_BYTES + 10);
    const bigFile = new File([bigContent], 'huge.csv', { type: 'text/csv' });
    expect(validateDecklistFile(bigFile)).toContain('512 KB');

    const okFile = new File(['1 Sol Ring'], 'deck.txt', { type: 'text/plain' });
    expect(validateDecklistFile(okFile)).toBeNull();
  });

  it('caps unique cards to MAX_UNIQUE_CARDS', () => {
    const lines = Array.from({ length: MAX_UNIQUE_CARDS + 15 }, (_, i) => `1 Card_${i}`).join('\n');
    const res = parseDecklistText(lines);
    expect(res.items.length).toBe(MAX_UNIQUE_CARDS);
    expect(res.truncatedCount).toBe(15);
  });
});
