import { describe, expect, it } from 'vitest';
import { zipFiles, unzipFiles, textOf, crc32 } from '../src/lib/services/zip.js';
import { contentSignature, idsToPrune, summarize } from '../src/lib/services/restorePoints.js';
import { normalizeState } from '../src/lib/data/entities.js';

describe('backup zip', () => {
  it('round-trips text and binary entries with UTF-8 names', () => {
    const bin = new Uint8Array(3000).map((_, i) => (i * 7) % 256);
    const zip = zipFiles([
      { name: 'data.json', data: '{"a":1}' },
      { name: 'files/x/Blätter ä.pdf', data: bin },
    ]);
    const out = unzipFiles(zip);
    expect(out.map((e) => e.name)).toEqual(['data.json', 'files/x/Blätter ä.pdf']);
    expect(textOf(out[0])).toBe('{"a":1}');
    expect(Array.from(out[1].data)).toEqual(Array.from(bin));
  });

  it('knows the CRC-32 of a known string and rejects damage', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    const zip = zipFiles([{ name: 'a.txt', data: 'hello world' }]);
    zip[35] ^= 0xff; // flip a byte of the content
    expect(() => unzipFiles(zip)).toThrow(/beschädigt/);
    expect(() => unzipFiles(new Uint8Array(10))).toThrow(/ZIP/);
  });
});

describe('restore points', () => {
  it('ignores settings bookkeeping in the signature but sees content changes', () => {
    const a = normalizeState({ notes: [{ id: 'n1', title: 'A', updatedAt: 1 }] });
    const b = { ...a, settings: { ...a.settings, changeCount: 9, updatedAt: 99 } };
    expect(contentSignature(a)).toBe(contentSignature(b));
    const c = { ...a, notes: [{ ...a.notes[0], updatedAt: 2 }] };
    expect(contentSignature(a)).not.toBe(contentSignature(c));
    expect(contentSignature({ ...a, tombstones: [{ collection: 'notes', id: 'x' }] })).not.toBe(contentSignature(a));
  });

  it('keeps the newest five', () => {
    const points = Array.from({ length: 7 }, (_, i) => ({ id: `p${i}`, createdAt: i }));
    expect(idsToPrune(points)).toEqual(['p1', 'p0']);
    expect(idsToPrune(points.slice(0, 3))).toEqual([]);
  });

  it('summarises counts', () => {
    expect(summarize(normalizeState({ homework: [{ id: 'h' }] }))).toMatchObject({ homework: 1, notes: 0 });
  });
});
