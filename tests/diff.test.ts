import { describe, expect, it } from 'vitest';
import { diffLines, diffStats, splitOutputLines } from '@/services/execution/diff';

describe('splitOutputLines', () => {
  it('treats CRLF and LF the same and drops trailing blank lines', () => {
    expect(splitOutputLines('a\r\nb\r\n\r\n')).toEqual(['a', 'b']);
    expect(splitOutputLines('a\nb\n')).toEqual(['a', 'b']);
    expect(splitOutputLines('')).toEqual([]);
  });

  it('ignores trailing spaces and tabs on each line', () => {
    expect(splitOutputLines('x  \ny\t\n')).toEqual(['x', 'y']);
  });
});

describe('diffLines', () => {
  it('marks identical output as all same', () => {
    const rows = diffLines('1\n2\n3\n', '1\n2\n3\n');
    expect(rows.map((r) => r.kind)).toEqual(['same', 'same', 'same']);
    expect(rows[1]).toMatchObject({ expected: '2', actual: '2', expectedLine: 2, actualLine: 2 });
  });

  it('treats trailing whitespace and CRLF differences as unchanged', () => {
    const rows = diffLines('1\n2\n', '1 \r\n2\r\n');
    expect(rows.every((r) => r.kind === 'same')).toBe(true);
  });

  it('reports an extra line as added', () => {
    const rows = diffLines('1\n2\n', '1\n2\n3\n');
    expect(rows.map((r) => r.kind)).toEqual(['same', 'same', 'added']);
    expect(rows[2]).toMatchObject({ actual: '3', actualLine: 3 });
    expect(rows[2]!.expected).toBeUndefined();
  });

  it('reports a missing line as removed', () => {
    const rows = diffLines('1\n2\n3\n', '1\n3\n');
    expect(rows.map((r) => r.kind)).toEqual(['same', 'removed', 'same']);
    expect(rows[1]).toMatchObject({ expected: '2', expectedLine: 2 });
    expect(rows[1]!.actual).toBeUndefined();
    expect(rows[2]).toMatchObject({ expected: '3', expectedLine: 3, actualLine: 2 });
  });

  it('pairs a replaced line as changed', () => {
    const rows = diffLines('sum = 10\n', 'sum = 11\n');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: 'changed', expected: 'sum = 10', actual: 'sum = 11', expectedLine: 1, actualLine: 1 });
  });

  it('handles empty expected or actual output', () => {
    const nothingExpected = diffLines('', 'hello\n');
    expect(nothingExpected.map((r) => r.kind)).toEqual(['added']);
    const nothingActual = diffLines('hello\n', '');
    expect(nothingActual.map((r) => r.kind)).toEqual(['removed']);
    expect(diffLines('', '')).toEqual([]);
  });

  it('handles an insertion and a removal in the middle', () => {
    const rows = diffLines('a\nb\nc\nd\ne\n', 'a\nb\nx\nc\ne\nf\n');
    const kinds = rows.map((r) => r.kind);
    expect(kinds).toContain('added');
    expect(kinds).toContain('removed');
    // Every expected line appears once, in order.
    expect(rows.filter((r) => r.kind !== 'added').map((r) => r.expected)).toEqual(['a', 'b', 'c', 'd', 'e']);
    // Every actual line appears once, in order.
    expect(rows.filter((r) => r.kind !== 'removed').map((r) => r.actual)).toEqual(['a', 'b', 'x', 'c', 'e', 'f']);
  });

  it('falls back to a positional compare for very large outputs without throwing', () => {
    const big = (prefix: string) => Array.from({ length: 2500 }, (_, i) => `${prefix}${i}`).join('\n');
    const rows = diffLines(big('a'), big('a'));
    expect(rows).toHaveLength(2500);
    expect(rows.every((r) => r.kind === 'same')).toBe(true);

    const changedRows = diffLines(big('a'), big('b'));
    expect(changedRows).toHaveLength(2500);
    expect(changedRows.every((r) => r.kind === 'changed')).toBe(true);
  });

  it('preserves line counts in stats', () => {
    const rows = diffLines('1\n2\n3\n', '1\n3\n4\n');
    const stats = diffStats(rows);
    expect(stats.expectedLines).toBe(3);
    expect(stats.actualLines).toBe(3);
    expect(stats.firstDifference).toBeDefined();
    expect(stats.firstDifference!.kind).not.toBe('same');
  });
});
