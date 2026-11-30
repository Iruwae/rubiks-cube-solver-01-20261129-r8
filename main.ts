import fs from 'node:fs';
import path from 'node:path';

const FACES = 'URFDLB';
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
const CF = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EF = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const BASIC = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];
const ROT_U = { cp: [1, 2, 3, 0, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [1, 2, 3, 0, 5, 6, 7, 4, 9, 10, 11, 8], eo: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1], fp: [0, 5, 1, 3, 2, 4] };
const ROT_R = { cp: [3, 2, 6, 7, 0, 1, 5, 4], co: [2, 1, 2, 1, 1, 2, 1, 2], ep: [11, 3, 10, 7, 8, 1, 9, 5, 0, 2, 6, 4], eo: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0], fp: [2, 1, 3, 5, 4, 0] };
const OPP = [3, 4, 5, 0, 1, 2];
const CANON = [0, 1, 2, 9, 10, 11, 6, 7, 8, 15, 16, 17, 3, 4, 5, 12, 13, 14];
const G1_MOVES = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16];
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600];

function solvedCube() {
  return { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
}
function cloneCube(c) {
  return { cp: c.cp.slice(), co: c.co.slice(), ep: c.ep.slice(), eo: c.eo.slice() };
}
function applyBasic(c, f) {
  const m = BASIC[f];
  const ncp = new Array(8); const nco = new Array(8);
  const nep = new Array(12); const neo = new Array(12);
  for (let i = 0; i < 8; i++) { ncp[i] = c.cp[m.cp[i]]; nco[i] = (c.co[m.cp[i]] + m.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { nep[i] = c.ep[m.ep[i]]; neo[i] = (c.eo[m.ep[i]] + m.eo[i]) % 2; }
  return { cp: ncp, co: nco, ep: nep, eo: neo };
}
function applyMove(c, m) {
  const f = Math.floor(m / 3);
  const times = (m % 3) + 1;
  let r = c;
  for (let i = 0; i < times; i++) r = applyBasic(r, f);
  return r;
}
function moveName(m) {
  return FACES[Math.floor(m / 3)] + ['', '2', "'"][m % 3];
}
function fromFacelets(s) {
  const fallback = solvedCube();
  if (typeof s !== 'string' || s.length !== 54) return fallback;
  for (let i = 0; i < 54; i++) if (FACES.indexOf(s[i]) < 0) return fallback;
  for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return fallback;
  const cp = new Array(8); const co = new Array(8);
  for (let i = 0; i < 8; i++) {
    let found = -1; let ori = 0;
    for (let o = 0; o < 3; o++) {
      if (s[CF[i][o]] === 'U' || s[CF[i][o]] === 'D') {
        const cols = s[CF[i][o]] + s[CF[i][(o + 1) % 3]] + s[CF[i][(o + 2) % 3]];
        const id = CORNER_COLOR.indexOf(cols);
        if (id >= 0) { found = id; ori = o; break; }
      }
    }
    if (found < 0) return fallback;
    cp[i] = found; co[i] = ori;
  }
  const ep = new Array(12); const eo = new Array(12);
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]]; const b = s[EF[i][1]];
    const fwd = EDGE_COLOR.indexOf(a + b);
    const rev = EDGE_COLOR.indexOf(b + a);
    if (fwd >= 0) { ep[i] = fwd; eo[i] = 0; }
    else if (rev >= 0) { ep[i] = rev; eo[i] = 1; }
    else return fallback;
  }
  return { cp, co, ep, eo };
}

function permToIndex(p) {
  const n = p.length;
  let idx = 0;
  for (let i = 0; i < n; i++) {
    let smaller = 0;
    for (let j = i + 1; j < n; j++) if (p[j] < p[i]) smaller++;
    idx += smaller * FACT[n - 1 - i];
  }
  return idx;
}
function indexToPerm(idx, n, out) {
  const avail = [];
  for (let i = 0; i < n; i++) avail.push(i);
  for (let i = 0; i < n; i++) {
    const f = FACT[n - 1 - i];
    const q = Math.floor(idx / f);
    idx -= q * f;
    out[i] = avail[q];
    avail.splice(q, 1);
  }
  return out;
}
function twistOf(co) {
  let t = 0;
  for (let i = 0; i < 7; i++) t = t * 3 + co[i];
  return t;
}
function flipOf(eo) {
  let f = 0;
  for (let i = 0; i < 11; i++) f = f * 2 + eo[i];
  return f;
}
function sliceOf(ep) {
  let idx = 0; let k = 4;
  for (let i = 11; i >= 0; i--) {
    if (ep[i] >= 8) { idx += comb(i, k); k--; }
  }
  return idx;
}
function comb(n, k) {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return Math.round(r);
}
function twistToCo(t, co) {
  let sum = 0;
  for (let i = 6; i >= 0; i--) { co[i] = t % 3; sum += co[i]; t = Math.floor(t / 3); }
  co[7] = (3 - (sum % 3)) % 3;
}
function flipToEo(f, eo) {
  let parity = 0;
  for (let i = 10; i >= 0; i--) { eo[i] = f % 2; parity ^= eo[i]; f = Math.floor(f / 2); }
  eo[11] = parity;
}
function sliceToEp(s, ep) {
  let rem = s; let k = 4;
  const isSlice = new Array(12).fill(false);
  for (let i = 11; i >= 0; i--) {
    const c = comb(i, k);
    if (rem >= c) { rem -= c; isSlice[i] = true; k--; }
  }
  let sId = 8; let uId = 0;
  for (let i = 0; i < 12; i++) {
    if (isSlice[i]) { ep[i] = sId++; } else { ep[i] = uId++; }
  }
}
function buildCoordMoveTables() {
  const twistMove = new Int32Array(2187 * 18);
  const flipMove = new Int32Array(2048 * 18);
  const sliceMove = new Int32Array(495 * 18);
  const co = new Array(8); const eo = new Array(12); const ep = new Array(12);
  for (let t = 0; t < 2187; t++) {
    twistToCo(t, co);
    for (let m = 0; m < 18; m++) {
      const mv = BASIC[Math.floor(m / 3)];
      const times = (m % 3) + 1;
      let cur = co.slice();
      for (let rep = 0; rep < times; rep++) {
        const nc = new Array(8);
        for (let i = 0; i < 8; i++) nc[i] = (cur[mv.cp[i]] + mv.co[i]) % 3;
        cur = nc;
      }
      twistMove[t * 18 + m] = twistOf(cur);
    }
  }
  for (let f = 0; f < 2048; f++) {
    flipToEo(f, eo);
    for (let m = 0; m < 18; m++) {
      const mv = BASIC[Math.floor(m / 3)];
      const times = (m % 3) + 1;
      let cur = eo.slice();
      for (let rep = 0; rep < times; rep++) {
        const ne = new Array(12);
        for (let i = 0; i < 12; i++) ne[i] = (cur[mv.ep[i]] + mv.eo[i]) % 2;
        cur = ne;
      }
      flipMove[f * 18 + m] = flipOf(cur);
    }
  }
  for (let s = 0; s < 495; s++) {
    sliceToEp(s, ep);
    for (let m = 0; m < 18; m++) {
      const mv = BASIC[Math.floor(m / 3)];
      const times = (m % 3) + 1;
      let cur = ep.slice();
      for (let rep = 0; rep < times; rep++) {
        const ne = new Array(12);
        for (let i = 0; i < 12; i++) ne[i] = cur[mv.ep[i]];
        cur = ne;
      }
      sliceMove[s * 18 + m] = sliceOf(cur);
    }
  }
  return { twistMove, flipMove, sliceMove };
}
function buildPruneTF(twistMove, flipMove) {
  const tf = new Int8Array(2187 * 2048).fill(-1);
  tf[0] = 0;
  const q = [0];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const tw = Math.floor(cur / 2048); const fl = cur % 2048;
    const d = tf[cur];
    for (let m = 0; m < 18; m++) {
      const ntw = twistMove[tw * 18 + m]; const nfl = flipMove[fl * 18 + m];
      const ni = ntw * 2048 + nfl;
      if (tf[ni] < 0) { tf[ni] = d + 1; q.push(ni); }
    }
  }
  return tf;
}
function buildPruneFS(flipMove, sliceMove) {
  const fs = new Int8Array(2048 * 495).fill(-1);
  fs[0 * 495 + 494] = 0;
  const q = [494];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const fl = Math.floor(cur / 495); const sl = cur % 495;
    const d = fs[cur];
    for (let m = 0; m < 18; m++) {
      const nfl = flipMove[fl * 18 + m]; const nsl = sliceMove[sl * 18 + m];
      const ni = nfl * 495 + nsl;
      if (fs[ni] < 0) { fs[ni] = d + 1; q.push(ni); }
    }
  }
  return fs;
}
function buildPruneTS(twistMove, sliceMove) {
  const ts = new Int8Array(2187 * 495).fill(-1);
  ts[0 * 495 + 494] = 0;
  const q = [494];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const tw = Math.floor(cur / 495); const sl = cur % 495;
    const d = ts[cur];
    for (let m = 0; m < 18; m++) {
      const ntw = twistMove[tw * 18 + m]; const nsl = sliceMove[sl * 18 + m];
      const ni = ntw * 495 + nsl;
      if (ts[ni] < 0) { ts[ni] = d + 1; q.push(ni); }
    }
  }
  return ts;
}

function buildPhase2Tables() {
  const cpMove = new Int32Array(40320 * 10);
  const epMove = new Int32Array(40320 * 10);
  const spMove = new Int32Array(24 * 10);
  const cp = new Array(8); const ep = new Array(12); const sp = new Array(4);
  const g1Full = G1_MOVES.map((m) => ({ face: Math.floor(m / 3), times: (m % 3) + 1 }));
  for (let i = 0; i < 40320; i++) {
    indexToPerm(i, 8, cp);
    for (let g = 0; g < 10; g++) {
      const { face, times } = g1Full[g];
      const mv = BASIC[face];
      let cur = cp.slice();
      for (let rep = 0; rep < times; rep++) {
        const nc = new Array(8);
        for (let j = 0; j < 8; j++) nc[j] = cur[mv.cp[j]];
        cur = nc;
      }
      cpMove[i * 10 + g] = permToIndex(cur);
    }
  }
  for (let i = 0; i < 40320; i++) {
    indexToPerm(i, 8, ep);
    for (let g = 0; g < 10; g++) {
      const { face, times } = g1Full[g];
      const mv = BASIC[face];
      let full = ep.concat([8, 9, 10, 11]);
      for (let rep = 0; rep < times; rep++) {
        const nf = new Array(12);
        for (let j = 0; j < 12; j++) nf[j] = full[mv.ep[j]];
        full = nf;
      }
      epMove[i * 10 + g] = permToIndex(full.slice(0, 8));
    }
  }
  for (let i = 0; i < 24; i++) {
    indexToPerm(i, 4, sp);
    for (let g = 0; g < 10; g++) {
      const { face, times } = g1Full[g];
      const mv = BASIC[face];
      let full = [0, 1, 2, 3, 4, 5, 6, 7].concat(sp.map((x) => x + 8));
      for (let rep = 0; rep < times; rep++) {
        const nf = new Array(12);
        for (let j = 0; j < 12; j++) nf[j] = full[mv.ep[j]];
        full = nf;
      }
      spMove[i * 10 + g] = permToIndex(full.slice(8).map((x) => x - 8));
    }
  }
  const prunCP = bfsPrune(cpMove, 40320, 10);
  const prunEP = bfsPrune(epMove, 40320, 10);
  const prunSP = bfsPrune(spMove, 24, 10);
  return { cpMove, epMove, spMove, prunCP, prunEP, prunSP };
}
function bfsPrune(moveTable, size, nMoves) {
  const pr = new Int8Array(size).fill(-1);
  pr[0] = 0;
  const q = [0];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const d = pr[cur];
    for (let g = 0; g < nMoves; g++) {
      const ni = moveTable[cur * nMoves + g];
      if (pr[ni] < 0) { pr[ni] = d + 1; q.push(ni); }
    }
  }
  return pr;
}
function makeSolver(T) {
  const { twistMove, flipMove, sliceMove, tf, fs, ts, cpMove, epMove, spMove, prunCP, prunEP, prunSP } = T;
  function h1(tw, fl, sl) {
    const a = tf[tw * 2048 + fl];
    const b = fs[fl * 495 + sl];
    const c = ts[tw * 495 + sl];
    return Math.max(a, b, c);
  }
  function h2(cp, ep, sp) {
    return Math.max(prunCP[cp], prunEP[ep], prunSP[sp]);
  }
  function phase2(cp0, ep0, sp0, bound, nodeCap) {
    let nodes = 0;
    const path = [];
    function dfs(cp, ep, sp, rem, prevFace) {
      if (rem === 0) return cp === 0 && ep === 0 && sp === 0;
      if (h2(cp, ep, sp) > rem) return false;
      for (let g = 0; g < 10; g++) {
        const mv = G1_MOVES[g];
        const face = Math.floor(mv / 3);
        if (face === prevFace) continue;
        if (face === OPP[prevFace] && face < prevFace) continue;
        if (++nodes > nodeCap) return null;
        path.push(mv);
        const r = dfs(cpMove[cp * 10 + g], epMove[ep * 10 + g], spMove[sp * 10 + g], rem - 1, face);
        if (r === null) return null;
        if (r) return true;
        path.pop();
      }
      return false;
    }
    for (let d = h2(cp0, ep0, sp0); d <= bound; d++) {
      path.length = 0;
      const r = dfs(cp0, ep0, sp0, d, -1);
      if (r === null) return null;
      if (r) return path.slice();
    }
    return null;
  }
  function phase1View(cube, bestLen, nodeCap, p2Cap, maxD1) {
    let nodes = 0;
    let best = null;
    const tw0 = twistOf(cube.co); const fl0 = flipOf(cube.eo); const sl0 = sliceOf(cube.ep);
    const path = [];
    function dfs(tw, fl, sl, rem, prevFace, d1) {
      if (rem === 0) {
        if (tw === 0 && fl === 0 && sl === 494) {
          let c = cloneCube(cube);
          for (const m of path) c = applyMove(c, m);
          const cp = permToIndex(c.cp);
          const ep = permToIndex(c.ep.slice(0, 8));
          const sp = permToIndex(c.ep.slice(8).map((x) => x - 8));
          const h = h2(cp, ep, sp);
          if (d1 + h < bestLen) {
            const tail = phase2(cp, ep, sp, bestLen - d1 - 1, p2Cap);
            if (tail) {
              const len = d1 + tail.length;
              if (len < bestLen) best = { len, moves: path.concat(tail) };
            }
          }
        }
        return false;
      }
      if (h1(tw, fl, sl) > rem) return false;
      for (const m of CANON) {
        const face = Math.floor(m / 3);
        if (face === prevFace) continue;
        if (face === OPP[prevFace] && face < prevFace) continue;
        if (++nodes > nodeCap) return true;
        path.push(m);
        const abort = dfs(twistMove[tw * 18 + m], flipMove[fl * 18 + m], sliceMove[sl * 18 + m], rem - 1, face, d1);
        path.pop();
        if (abort) return true;
      }
      return false;
    }
    const startH = h1(tw0, fl0, sl0);
    const limit = Math.min(maxD1, bestLen === Infinity ? maxD1 : bestLen - 1);
    for (let d1 = startH; d1 <= limit; d1++) {
      const abort = dfs(tw0, fl0, sl0, d1, -1, d1);
      if (abort) break;
      if (best) break;
    }
    return best;
  }
  return { h1, h2, phase2, phase1View };
}

function composeCubie(a, b) {
  const cp = new Array(8); const co = new Array(8);
  const ep = new Array(12); const eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[i] = a.cp[b.cp[i]]; co[i] = (a.co[b.cp[i]] + b.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[i] = a.ep[b.ep[i]]; eo[i] = (a.eo[b.ep[i]] + b.eo[i]) % 2; }
  const r = { cp, co, ep, eo };
  if (a.fp && b.fp) r.fp = a.fp.map((x) => b.fp[x]);
  return r;
}
function invertCubie(c) {
  const cp = new Array(8); const co = new Array(8);
  const ep = new Array(12); const eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[c.cp[i]] = i; co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[c.ep[i]] = i; eo[c.ep[i]] = c.eo[i]; }
  const r = { cp, co, ep, eo };
  if (c.fp) {
    const inv = new Array(6);
    for (let i = 0; i < 6; i++) inv[c.fp[i]] = i;
    r.fp = inv;
  }
  return r;
}
function allRotations() {
  const ident = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], fp: [0, 1, 2, 3, 4, 5] };
  const rots = [ident];
  const seen = new Set([permToIndex(ident.cp) + ':' + permToIndex(ident.ep)]);
  const q = [ident];
  while (q.length) {
    const cur = q.shift();
    for (const gen of [ROT_U, ROT_R]) {
      const next = composeCubie(cur, gen);
      const key = permToIndex(next.cp) + ':' + permToIndex(next.ep);
      if (!seen.has(key)) { seen.add(key); rots.push(next); q.push(next); }
    }
  }
  return rots;
}
function relabel(c, R) {
  return composeCubie(composeCubie(invertCubie(R), c), R);
}
function mapMovesBack(moves, invFp) {
  return moves.map((m) => invFp[Math.floor(m / 3)] * 3 + (m % 3));
}
function invertMoves(moves) {
  const out = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const m = moves[i];
    out.push(Math.floor(m / 3) * 3 + (2 - (m % 3)));
  }
  return out;
}
function solveCube(cube, solver) {
  const rots = allRotations();
  let best = null;
  let bestLen = Infinity;
  for (const R of rots) {
    const rel = relabel(cube, R);
    // relabel = R^-1 * C * R, so a solution S' for rel maps back as R * S' * R^-1:
    // each move face g maps through invFp[g].
    const invFp = invertCubie(R).fp;
    const v1 = solver.phase1View(rel, bestLen, 300000, 50000, 12);
    if (v1 && v1.len < bestLen) { bestLen = v1.len; best = { len: v1.len, moves: mapMovesBack(v1.moves, invFp) }; }
    const invRel = invertCubie(rel);
    const v2 = solver.phase1View(invRel, bestLen, 300000, 50000, 12);
    if (v2 && v2.len < bestLen) {
      bestLen = v2.len;
      best = { len: v2.len, moves: mapMovesBack(invertMoves(v2.moves), invFp) };
    }
  }
  return best;
}
function targetedPass(cube, solver, best) {
  const ident = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], fp: [0, 1, 2, 3, 4, 5] };
  const rel = relabel(cube, ident);
  const invFp = invertCubie(ident).fp;
  let bestLen = best ? best.len : Infinity;
  let out = best;
  const v1 = solver.phase1View(rel, bestLen, 5000000, 50000, 13);
  if (v1 && v1.len < bestLen) { bestLen = v1.len; out = { len: v1.len, moves: mapMovesBack(v1.moves, invFp) }; }
  const v2 = solver.phase1View(invertCubie(rel), bestLen, 5000000, 50000, 13);
  if (v2 && v2.len < bestLen) {
    bestLen = v2.len;
    out = { len: v2.len, moves: mapMovesBack(invertMoves(v2.moves), invFp) };
  }
  return out;
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const coord = buildCoordMoveTables();
  const tf = buildPruneTF(coord.twistMove, coord.flipMove);
  const fsT = buildPruneFS(coord.flipMove, coord.sliceMove);
  const ts = buildPruneTS(coord.twistMove, coord.sliceMove);
  const p2 = buildPhase2Tables();
  const solver = makeSolver({ twistMove: coord.twistMove, flipMove: coord.flipMove, sliceMove: coord.sliceMove, tf, fs: fsT, ts, cpMove: p2.cpMove, epMove: p2.epMove, spMove: p2.spMove, prunCP: p2.prunCP, prunEP: p2.prunEP, prunSP: p2.prunSP });
  const ids = [];
  for (let i = 1; i <= 10; i++) ids.push('i' + String(i).padStart(3, '0'));
  for (const id of ids) {
    const cubePath = path.join(inputDir, id, 'cube.txt');
    let s = '';
    try { s = fs.readFileSync(cubePath, 'utf8').trim(); } catch (e) { s = ''; }
    const cube = fromFacelets(s);
    let best = solveCube(cube, solver);
    if (best) best = targetedPass(cube, solver, best);
    let moves = best ? best.moves : [];
    let check = cloneCube(cube);
    for (const m of moves) check = applyMove(check, m);
    if (!(check.cp.every((v, i) => v === i) && check.co.every((v) => v === 0) && check.ep.every((v, i) => v === i) && check.eo.every((v) => v === 0))) {
      moves = [];
    }
    const outDir = path.join(outputDir, id);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'solution.txt'), moves.map(moveName).join(' '), 'utf8');
  }
}
main();
