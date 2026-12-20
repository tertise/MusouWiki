export type Seg = { t: "same" | "add" | "del"; v: string };

function lcs<T>(a: T[], b: T[]): [number, number][] {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs: [number, number][] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

function diffTokens(a: string[], b: string[]): Seg[] {
  const out: Seg[] = [];
  const push = (t: Seg["t"], v: string) => {
    const last = out[out.length - 1];
    if (last && last.t === t) last.v += v; else out.push({ t, v });
  };
  let i = 0, j = 0;
  for (const [pi, pj] of lcs(a, b)) {
    while (i < pi) push("del", a[i++]);
    while (j < pj) push("add", b[j++]);
    push("same", a[i]); i++; j++;
  }
  while (i < a.length) push("del", a[i++]);
  while (j < b.length) push("add", b[j++]);
  return out;
}

const words = (s: string) => s.match(/\s+|[^\s]+/g) ?? [];

export type Row = { kind: "same" | "add" | "del" | "mod"; segs: Seg[] };

/** 블록 단위로 비교하고, 바뀐 블록 안에서는 단어 단위로 어디가 바뀌었는지 표시 */
export function diffBlocks(prev: string[], next: string[]): Row[] {
  const rows: Row[] = [];
  let i = 0, j = 0;
  const flush = (pi: number, pj: number) => {
    const dels = prev.slice(i, pi), adds = next.slice(j, pj);
    const k = Math.max(dels.length, adds.length);
    for (let x = 0; x < k; x++) {
      const d = dels[x], a = adds[x];
      if (d !== undefined && a !== undefined) rows.push({ kind: "mod", segs: diffTokens(words(d), words(a)) });
      else if (d !== undefined) rows.push({ kind: "del", segs: [{ t: "del", v: d }] });
      else rows.push({ kind: "add", segs: [{ t: "add", v: a! }] });
    }
  };
  for (const [pi, pj] of lcs(prev, next)) {
    flush(pi, pj);
    rows.push({ kind: "same", segs: [{ t: "same", v: prev[pi] }] });
    i = pi + 1; j = pj + 1;
  }
  flush(prev.length, next.length);
  return rows;
}
