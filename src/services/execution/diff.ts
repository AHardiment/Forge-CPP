/**
 * Line diff for program output.
 *
 * The judge compares outputs after normalising line endings and ignoring
 * trailing spaces/tabs on each line, so the diff uses the same normalisation:
 * CRLF becomes LF, trailing spaces/tabs are dropped, and trailing blank lines
 * are ignored. A learner never sees a "difference" that the judge ignores.
 *
 * Small outputs use an exact longest-common-subsequence diff. Very large
 * outputs fall back to a positional comparison so the UI stays responsive.
 */

export type DiffRowKind = 'same' | 'added' | 'removed' | 'changed';

export interface DiffRow {
  kind: DiffRowKind;
  /** Expected line (present for same, changed and removed). */
  expected?: string;
  /** Line the program printed (present for same, changed and added). */
  actual?: string;
  /** 1-based line number in the expected output. */
  expectedLine?: number;
  /** 1-based line number in the actual output. */
  actualLine?: number;
}

export interface DiffStats {
  unchanged: number;
  changed: number;
  removed: number;
  added: number;
  expectedLines: number;
  actualLines: number;
  firstDifference?: DiffRow;
}

/** Above these limits the exact LCS table is skipped for a positional compare. */
const MAX_LCS_LINES = 2000;
const MAX_LCS_CELLS = 4_000_000;

/**
 * Split program output into comparable lines.
 * CR and CRLF become LF; trailing spaces/tabs per line and trailing blank
 * lines are removed, matching the judge's normalisation.
 */
export function splitOutputLines(text: string): string[] {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''));
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

interface Op {
  type: 'same' | 'removed' | 'added';
  text: string;
  expectedLine?: number;
  actualLine?: number;
}

function lcsOps(expected: string[], actual: string[]): Op[] {
  const n = expected.length;
  const m = actual.length;
  const width = m + 1;
  const table = new Uint32Array((n + 1) * width);

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (expected[i] === actual[j]) {
        table[i * width + j] = table[(i + 1) * width + j + 1]! + 1;
      } else {
        const down = table[(i + 1) * width + j]!;
        const right = table[i * width + j + 1]!;
        table[i * width + j] = down >= right ? down : right;
      }
    }
  }

  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (expected[i] === actual[j]) {
      ops.push({ type: 'same', text: expected[i]!, expectedLine: i + 1, actualLine: j + 1 });
      i++;
      j++;
    } else if (table[(i + 1) * width + j]! >= table[i * width + j + 1]!) {
      ops.push({ type: 'removed', text: expected[i]!, expectedLine: i + 1 });
      i++;
    } else {
      ops.push({ type: 'added', text: actual[j]!, actualLine: j + 1 });
      j++;
    }
  }
  while (i < n) {
    ops.push({ type: 'removed', text: expected[i]!, expectedLine: i + 1 });
    i++;
  }
  while (j < m) {
    ops.push({ type: 'added', text: actual[j]!, actualLine: j + 1 });
    j++;
  }
  return ops;
}

function positionalOps(expected: string[], actual: string[]): Op[] {
  const ops: Op[] = [];
  const max = Math.max(expected.length, actual.length);
  for (let i = 0; i < max; i++) {
    const e = expected[i];
    const a = actual[i];
    if (e !== undefined && a !== undefined) {
      ops.push(
        e === a
          ? { type: 'same', text: e, expectedLine: i + 1, actualLine: i + 1 }
          : { type: 'removed', text: e, expectedLine: i + 1 },
      );
      if (e !== a) ops.push({ type: 'added', text: a, actualLine: i + 1 });
    } else if (e !== undefined) {
      ops.push({ type: 'removed', text: e, expectedLine: i + 1 });
    } else if (a !== undefined) {
      ops.push({ type: 'added', text: a, actualLine: i + 1 });
    }
  }
  return ops;
}

/**
 * Pair each run of removed/added lines positionally: a removed line followed
 * by an added line becomes one `changed` row, so the UI can show them together.
 */
function opsToRows(ops: Op[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let index = 0;
  while (index < ops.length) {
    const op = ops[index]!;
    if (op.type === 'same') {
      rows.push({
        kind: 'same',
        expected: op.text,
        actual: op.text,
        expectedLine: op.expectedLine,
        actualLine: op.actualLine,
      });
      index++;
      continue;
    }
    const removed: Op[] = [];
    const added: Op[] = [];
    while (index < ops.length && ops[index]!.type !== 'same') {
      const current = ops[index]!;
      if (current.type === 'removed') removed.push(current);
      else added.push(current);
      index++;
    }
    const pairs = Math.min(removed.length, added.length);
    for (let k = 0; k < pairs; k++) {
      rows.push({
        kind: 'changed',
        expected: removed[k]!.text,
        actual: added[k]!.text,
        expectedLine: removed[k]!.expectedLine,
        actualLine: added[k]!.actualLine,
      });
    }
    for (let k = pairs; k < removed.length; k++) {
      rows.push({ kind: 'removed', expected: removed[k]!.text, expectedLine: removed[k]!.expectedLine });
    }
    for (let k = pairs; k < added.length; k++) {
      rows.push({ kind: 'added', actual: added[k]!.text, actualLine: added[k]!.actualLine });
    }
  }
  return rows;
}

/**
 * Compare expected output with actual output line by line.
 * Every expected line appears in order; every actual line appears in order.
 */
export function diffLines(expected: string, actual: string): DiffRow[] {
  const expectedLines = splitOutputLines(expected);
  const actualLines = splitOutputLines(actual);
  const tooLarge =
    expectedLines.length > MAX_LCS_LINES ||
    actualLines.length > MAX_LCS_LINES ||
    (expectedLines.length + 1) * (actualLines.length + 1) > MAX_LCS_CELLS;
  const ops = tooLarge ? positionalOps(expectedLines, actualLines) : lcsOps(expectedLines, actualLines);
  return opsToRows(ops);
}

/** Count the diff rows and find the first line that differs. */
export function diffStats(rows: DiffRow[]): DiffStats {
  const stats: DiffStats = { unchanged: 0, changed: 0, removed: 0, added: 0, expectedLines: 0, actualLines: 0 };
  for (const row of rows) {
    if (row.kind === 'same') stats.unchanged++;
    else if (row.kind === 'changed') stats.changed++;
    else if (row.kind === 'removed') stats.removed++;
    else stats.added++;

    if (row.kind !== 'added') stats.expectedLines++;
    if (row.kind !== 'removed') stats.actualLines++;
    if (!stats.firstDifference && row.kind !== 'same') stats.firstDifference = row;
  }
  return stats;
}
