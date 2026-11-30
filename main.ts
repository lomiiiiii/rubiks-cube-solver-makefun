import fs from "node:fs";
import path from "node:path";

const CORNER_FACELETS = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EDGE_FACELETS = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14],
];
const CORNER_COLORS = [
  [0, 1, 2], [0, 2, 4], [0, 4, 5], [0, 5, 1],
  [3, 2, 1], [3, 4, 2], [3, 5, 4], [3, 1, 5],
];
const EDGE_COLORS = [
  [0, 1], [0, 2], [0, 4], [0, 5],
  [3, 1], [3, 2], [3, 4], [3, 5],
  [2, 1], [2, 4], [5, 4], [5, 1],
];
const BASE_MOVES = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

const FACE_NAMES = ["U", "R", "F", "D", "L", "B"];
const POW_NAMES = ["", "2", "'"];
const MOVE_NAMES = [];
for (let f = 0; f < 6; f++) for (let p = 0; p < 3; p++) MOVE_NAMES.push(FACE_NAMES[f] + POW_NAMES[p]);

const P2_MOVES = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const P2_FACE = [0, 0, 0, 1, 2, 3, 3, 3, 4, 5];

function mulCube(a, b) {
  const cp = new Array(8), co = new Array(8);
  for (let i = 0; i < 8; i++) { const p = b.cp[i]; cp[i] = a.cp[p]; co[i] = (a.co[p] + b.co[i]) % 3; }
  const ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 12; i++) { const p = b.ep[i]; ep[i] = a.ep[p]; eo[i] = a.eo[p] ^ b.eo[i]; }
  return { cp, co, ep, eo };
}

function invCube(a) {
  const cp = new Array(8), co = new Array(8);
  for (let i = 0; i < 8; i++) { const p = a.cp[i]; cp[p] = i; co[p] = (3 - a.co[i]) % 3; }
  const ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 12; i++) { const p = a.ep[i]; ep[p] = i; eo[p] = a.eo[i]; }
  return { cp, co, ep, eo };
}

const MOVES18 = new Array(18);
for (let f = 0; f < 6; f++) {
  let m = BASE_MOVES[f]; MOVES18[f * 3] = m;
  m = mulCube(m, BASE_MOVES[f]); MOVES18[f * 3 + 1] = m;
  m = mulCube(m, BASE_MOVES[f]); MOVES18[f * 3 + 2] = m;
}

function faceletsToCubie(str) {
  const f = new Uint8Array(54);
  const centerColor = [str[4], str[13], str[22], str[31], str[40], str[49]];
  const colorMap = new Map();
  for (let i = 0; i < 6; i++) colorMap.set(centerColor[i], i);
  for (let i = 0; i < 54; i++) {
    const c = colorMap.get(str[i]);
    if (c === undefined) throw new Error(`Invalid facelet char '${str[i]}' at ${i}`);
    f[i] = c;
  }
  const cp = new Array(8), co = new Array(8);
  for (let i = 0; i < 8; i++) {
    const cf = CORNER_FACELETS[i];
    let ori = 0;
    for (; ori < 3; ori++) { const col = f[cf[ori]]; if (col === 0 || col === 3) break; }
    const col1 = f[cf[(ori + 1) % 3]], col2 = f[cf[(ori + 2) % 3]];
    let found = -1;
    for (let j = 0; j < 8; j++) { if (col1 === CORNER_COLORS[j][1] && col2 === CORNER_COLORS[j][2]) { found = j; break; } }
    if (found < 0) throw new Error(`Invalid corner at ${i}`);
    cp[i] = found; co[i] = ori % 3;
  }
  const ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 12; i++) {
    const ef = EDGE_FACELETS[i], c0 = f[ef[0]], c1 = f[ef[1]];
    let found = -1, ori = 0;
    for (let j = 0; j < 12; j++) {
      if (c0 === EDGE_COLORS[j][0] && c1 === EDGE_COLORS[j][1]) { found = j; ori = 0; break; }
      if (c0 === EDGE_COLORS[j][1] && c1 === EDGE_COLORS[j][0]) { found = j; ori = 1; break; }
    }
    if (found < 0) throw new Error(`Invalid edge at ${i}`);
    ep[i] = found; eo[i] = ori;
  }
  return { cp, co, ep, eo };
}

function cubieToFacelets(cube) {
  const f = new Array(54);
  for (let i = 0; i < 6; i++) f[i * 9 + 4] = FACE_NAMES[i];
  for (let i = 0; i < 8; i++) {
    const p = cube.cp[i], o = cube.co[i];
    for (let k = 0; k < 3; k++) f[CORNER_FACELETS[i][(k + o) % 3]] = FACE_NAMES[CORNER_COLORS[p][k]];
  }
  for (let i = 0; i < 12; i++) {
    const p = cube.ep[i], o = cube.eo[i];
    for (let k = 0; k < 2; k++) f[EDGE_FACELETS[i][(k + o) % 2]] = FACE_NAMES[EDGE_COLORS[p][k]];
  }
  return f.join("");
}

function buildAxisRotations() {
  const facePos = new Array(54);
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3) - 1, c = (i % 3) - 1;
    facePos[0 + i] = [c, 1, r, 0, 1, 0];
    facePos[9 + i] = [1, -r, -c, 1, 0, 0];
    facePos[18 + i] = [c, -r, 1, 0, 0, 1];
    facePos[27 + i] = [c, -1, -r, 0, -1, 0];
    facePos[36 + i] = [-1, -r, c, -1, 0, 0];
    facePos[45 + i] = [-c, -r, -1, 0, 0, -1];
  }
  const posToIdx = new Map();
  for (let i = 0; i < 54; i++) posToIdx.set(facePos[i].join(","), i);
  const perm1 = new Uint8Array(54), perm2 = new Uint8Array(54);
  for (let i = 0; i < 54; i++) {
    const [x, y, z, nx, ny, nz] = facePos[i];
    perm1[i] = posToIdx.get([y, z, x, ny, nz, nx].join(","));
    perm2[i] = posToIdx.get([z, x, y, nz, nx, ny].join(","));
  }
  const colorMap1 = { U: "R", R: "F", F: "U", D: "L", L: "B", B: "D" };
  const colorMap2 = { U: "F", R: "U", F: "R", D: "B", L: "D", B: "L" };
  function rotateFacelets(str, perm, cmap) {
    const out = new Array(54);
    for (let i = 0; i < 54; i++) out[perm[i]] = cmap[str[i]];
    return out.join("");
  }
  return {
    axes: [
      { transformFacelets: (s) => s, unmapFace: [0, 1, 2, 3, 4, 5] },
      { transformFacelets: (s) => rotateFacelets(s, perm1, colorMap1), unmapFace: [2, 0, 1, 5, 3, 4] },
      { transformFacelets: (s) => rotateFacelets(s, perm2, colorMap2), unmapFace: [1, 2, 0, 4, 5, 3] },
    ],
  };
}

const AXIS_INFO = buildAxisRotations();
const CNK = Array.from({ length: 13 }, () => new Int32Array(5));
for (let n = 0; n <= 12; n++) {
  CNK[n][0] = 1;
  for (let k = 1; k <= 4 && k <= n; k++) CNK[n][k] = CNK[n - 1][k - 1] + CNK[n - 1][k];
}

function getTwist(co) { let v = 0; for (let i = 0; i < 7; i++) v = v * 3 + co[i]; return v; }
function setTwist(co, v) {
  let parity = 0;
  for (let i = 6; i >= 0; i--) { const d = v % 3; co[i] = d; parity += d; v = (v - d) / 3; }
  co[7] = (3 - (parity % 3)) % 3;
}
function getFlip(eo) { let v = 0; for (let i = 0; i < 11; i++) v = (v << 1) | eo[i]; return v; }
function setFlip(eo, v) {
  let parity = 0;
  for (let i = 10; i >= 0; i--) { const d = v & 1; eo[i] = d; parity ^= d; v >>= 1; }
  eo[11] = parity;
}
function getSlice(ep) {
  let a = 0, x = 0;
  for (let j = 11; j >= 0; j--) if (ep[j] >= 8) { a += CNK[11 - j][x + 1]; x++; }
  return a;
}
function setSlice(ep, a) {
  let x = 4;
  for (let j = 0; j < 12; j++) ep[j] = 0;
  for (let j = 0; j < 12; j++) {
    const c = CNK[11 - j][x];
    if (a >= c) { ep[j] = 8 + (4 - x); a -= c; x--; if (x === 0) break; }
  }
}

const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
function getPerm(arr, n, offset) {
  let idx = 0;
  for (let i = 0; i < n; i++) {
    let smaller = 0; const v = arr[offset + i];
    for (let j = i + 1; j < n; j++) if (arr[offset + j] < v) smaller++;
    idx = idx * (n - i) + smaller;
  }
  return idx;
}
function setPerm(arr, n, offset, idx) {
  const avail = [];
  for (let i = 0; i < n; i++) avail.push(offset + i);
  for (let i = 0; i < n; i++) {
    const f = FACT[n - 1 - i], q = Math.floor(idx / f);
    idx %= f; arr[offset + i] = avail[q]; avail.splice(q, 1);
  }
}

const N_TWIST = 2187, N_FLIP = 2048, N_SLICE = 495, N_CP = 40320, N_UDEP = 40320, N_SP = 24;
let twistMove, flipMove, sliceMove, cpMove18, cpMove10, udepMove10, spMove10;
let prunTwistSlice, prunFlipSlice, prunCpSp, prunUdepSp;

function buildPrunTable2D(nA, nB, moveA, moveB, nMoves) {
  const total = nA * nB, dist = new Uint8Array(total);
  dist.fill(255); dist[0] = 0;
  let depth = 0, done = 1;
  while (done < total) {
    const nextDepth = depth + 1; let added = 0;
    for (let idx = 0; idx < total; idx++) {
      if (dist[idx] !== depth) continue;
      const a = (idx / nB) | 0, b = idx - a * nB, baseA = a * nMoves, baseB = b * nMoves;
      for (let m = 0; m < nMoves; m++) {
        const nIdx = moveA[baseA + m] * nB + moveB[baseB + m];
        if (dist[nIdx] === 255) { dist[nIdx] = nextDepth; added++; }
      }
    }
    if (added === 0) break;
    done += added; depth = nextDepth;
  }
  return dist;
}

function initTables() {
  twistMove = new Uint16Array(N_TWIST * 18);
  const co = new Array(8), co2 = new Array(8);
  for (let i = 0; i < N_TWIST; i++) {
    setTwist(co, i);
    for (let m = 0; m < 18; m++) {
      const mv = MOVES18[m];
      for (let k = 0; k < 8; k++) co2[k] = (co[mv.cp[k]] + mv.co[k]) % 3;
      twistMove[i * 18 + m] = getTwist(co2);
    }
  }
  flipMove = new Uint16Array(N_FLIP * 18);
  const eo = new Array(12), eo2 = new Array(12);
  for (let i = 0; i < N_FLIP; i++) {
    setFlip(eo, i);
    for (let m = 0; m < 18; m++) {
      const mv = MOVES18[m];
      for (let k = 0; k < 12; k++) eo2[k] = eo[mv.ep[k]] ^ mv.eo[k];
      flipMove[i * 18 + m] = getFlip(eo2);
    }
  }
  sliceMove = new Uint16Array(N_SLICE * 18);
  const ep = new Array(12), ep2 = new Array(12);
  for (let i = 0; i < N_SLICE; i++) {
    setSlice(ep, i);
    for (let m = 0; m < 18; m++) {
      const mv = MOVES18[m];
      for (let k = 0; k < 12; k++) ep2[k] = ep[mv.ep[k]];
      sliceMove[i * 18 + m] = getSlice(ep2);
    }
  }
  cpMove18 = new Uint16Array(N_CP * 18);
  cpMove10 = new Uint16Array(N_CP * 10);
  const cp = new Array(8), cp2 = new Array(8);
  for (let i = 0; i < N_CP; i++) {
    setPerm(cp, 8, 0, i);
    for (let m = 0; m < 18; m++) {
      const mv = MOVES18[m];
      for (let k = 0; k < 8; k++) cp2[k] = cp[mv.cp[k]];
      cpMove18[i * 18 + m] = getPerm(cp2, 8, 0);
    }
    for (let j = 0; j < 10; j++) cpMove10[i * 10 + j] = cpMove18[i * 18 + P2_MOVES[j]];
  }
  udepMove10 = new Uint16Array(N_UDEP * 10);
  const udep = new Array(8), udep2 = new Array(8);
  for (let i = 0; i < N_UDEP; i++) {
    setPerm(udep, 8, 0, i);
    for (let j = 0; j < 10; j++) {
      const mv = MOVES18[P2_MOVES[j]];
      for (let k = 0; k < 8; k++) udep2[k] = udep[mv.ep[k]];
      udepMove10[i * 10 + j] = getPerm(udep2, 8, 0);
    }
  }
  spMove10 = new Uint8Array(N_SP * 10);
  const sp = new Array(12), sp2 = new Array(12);
  for (let i = 0; i < N_SP; i++) {
    setPerm(sp, 4, 8, i);
    for (let j = 0; j < 10; j++) {
      const mv = MOVES18[P2_MOVES[j]];
      for (let k = 8; k < 12; k++) sp2[k] = sp[mv.ep[k]];
      spMove10[i * 10 + j] = getPerm(sp2, 4, 8);
    }
  }
  prunTwistSlice = buildPrunTable2D(N_TWIST, N_SLICE, twistMove, sliceMove, 18);
  prunFlipSlice = buildPrunTable2D(N_FLIP, N_SLICE, flipMove, sliceMove, 18);
  prunCpSp = buildPrunTable2D(N_CP, N_SP, cpMove10, spMove10, 10);
  prunUdepSp = buildPrunTable2D(N_UDEP, N_SP, udepMove10, spMove10, 10);
}

function isSkipFace(prevFace, face) { return face === prevFace || (prevFace >= 3 && face === prevFace - 3); }
function invMove(m) { const f = (m / 3) | 0; return f * 3 + (2 - (m - f * 3)); }

function solveCube(facelets, perOrientBudget) {
  const solvedStr = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";
  if (facelets === solvedStr) return "";
  const states = [];
  for (let ax = 0; ax < 3; ax++) {
    const rotStr = AXIS_INFO.axes[ax].transformFacelets(facelets);
    const cubie = faceletsToCubie(rotStr), inv = invCube(cubie);
    for (let isInv = 0; isInv < 2; isInv++) {
      const c = isInv ? inv : cubie;
      states.push({ ax, isInv, twist: getTwist(c.co), flip: getFlip(c.eo), slice: getSlice(c.ep), cp: getPerm(c.cp, 8, 0), ep: c.ep, nodesUsed: 0 });
    }
  }
  let bestLen = 30, bestMoves = null, curSt = null, curLimit = 0;
  const p1Moves = new Int8Array(32), p2Moves = new Int8Array(32), tmpEp = new Int8Array(12), tmpEp2 = new Int8Array(12);

  function recordSolution(st, d1, d2) {
    const total = d1 + d2;
    if (total >= bestLen) return;
    const seq = new Array(total);
    for (let i = 0; i < d1; i++) seq[i] = p1Moves[i];
    for (let i = 0; i < d2; i++) seq[d1 + i] = P2_MOVES[p2Moves[i]];
    let finalSeq = seq;
    if (st.isInv) {
      finalSeq = new Array(total);
      for (let i = 0; i < total; i++) finalSeq[i] = invMove(seq[total - 1 - i]);
    }
    const unmap = AXIS_INFO.axes[st.ax].unmapFace, mapped = new Array(total);
    for (let i = 0; i < total; i++) { const m = finalSeq[i], f = (m / 3) | 0; mapped[i] = unmap[f] * 3 + (m - f * 3); }
    bestLen = total; bestMoves = mapped;
  }

  function searchP2(cp, udep, sp, depth, prevFace) {
    if (depth === 0) return cp === 0 && udep === 0 && sp === 0;
    const baseCp = cp * 10, baseUdep = udep * 10, baseSp = sp * 10, nextDepth = depth - 1;
    for (let j = 0; j < 10; j++) {
      const face = P2_FACE[j];
      if (isSkipFace(prevFace, face)) continue;
      curSt.nodesUsed++;
      const nSp = spMove10[baseSp + j], nCp = cpMove10[baseCp + j];
      if (prunCpSp[nCp * N_SP + nSp] > nextDepth) continue;
      const nUdep = udepMove10[baseUdep + j];
      if (prunUdepSp[nUdep * N_SP + nSp] > nextDepth) continue;
      p2Moves[depth] = j;
      if (searchP2(nCp, nUdep, nSp, nextDepth, face)) return true;
      if (bestMoves !== null && curSt.nodesUsed >= curLimit) return false;
    }
    return false;
  }

  function solveP2ForState(st, d1, cp, lastFace) {
    const initEp = st.ep;
    for (let k = 0; k < 12; k++) tmpEp[k] = initEp[k];
    for (let i = 0; i < d1; i++) {
      const mvEp = MOVES18[p1Moves[i]].ep;
      for (let k = 0; k < 12; k++) tmpEp2[k] = tmpEp[mvEp[k]];
      for (let k = 0; k < 12; k++) tmpEp[k] = tmpEp2[k];
    }
    const udep = getPerm(tmpEp, 8, 0), sp = getPerm(tmpEp, 4, 8);
    const minD2 = Math.max(prunCpSp[cp * N_SP + sp], prunUdepSp[udep * N_SP + sp]);
    const maxD2 = bestLen - 1 - d1;
    if (minD2 > maxD2) return;
    const capD2 = Math.min(maxD2, 14);
    for (let d2 = minD2; d2 <= capD2; d2++) {
      if (d1 + d2 >= bestLen) break;
      if (searchP2(cp, udep, sp, d2, lastFace)) {
        const ordered = new Int8Array(d2);
        for (let i = 0; i < d2; i++) ordered[i] = p2Moves[d2 - i];
        for (let i = 0; i < d2; i++) p2Moves[i] = ordered[i];
        recordSolution(st, d1, d2);
        break;
      }
      if (bestMoves !== null && curSt.nodesUsed >= curLimit) break;
    }
  }

  function searchP1(st, twist, flip, slice, cp, depth, maxDepth, prevFace) {
    if (bestMoves !== null && st.nodesUsed >= curLimit) return;
    if (maxDepth >= bestLen) return;
    if (depth === maxDepth) {
      if (twist === 0 && flip === 0 && slice === 0) solveP2ForState(st, maxDepth, cp, prevFace);
      return;
    }
    const rem = maxDepth - depth, baseT = twist * 18, baseF = flip * 18, baseS = slice * 18, baseCp = cp * 18, nextRem = rem - 1;
    for (let m = 0; m < 18; m++) {
      const face = (m / 3) | 0;
      if (isSkipFace(prevFace, face)) continue;
      if (nextRem === 0 && (face === 0 || face === 3 || m === 4 || m === 7 || m === 13 || m === 16)) continue;
      st.nodesUsed++;
      const nS = sliceMove[baseS + m], nT = twistMove[baseT + m];
      if (prunTwistSlice[nT * N_SLICE + nS] > nextRem) continue;
      const nF = flipMove[baseF + m];
      if (prunFlipSlice[nF * N_SLICE + nS] > nextRem) continue;
      p1Moves[depth] = m;
      searchP1(st, nT, nF, nS, cpMove18[baseCp + m], depth + 1, maxDepth, face);
      if (bestMoves !== null && st.nodesUsed >= curLimit) return;
      if (maxDepth >= bestLen) return;
    }
  }

  for (let d1 = 0; d1 <= 12; d1++) {
    if (d1 >= bestLen) break;
    let anyActive = false;
    for (let s = 0; s < 6; s++) {
      const st = states[s];
      if (bestMoves !== null && st.nodesUsed >= perOrientBudget) continue;
      const h1 = Math.max(prunTwistSlice[st.twist * N_SLICE + st.slice], prunFlipSlice[st.flip * N_SLICE + st.slice]);
      if (h1 > d1) { anyActive = true; continue; }
      anyActive = true; curSt = st; curLimit = perOrientBudget;
      searchP1(st, st.twist, st.flip, st.slice, st.cp, 0, d1, -1);
      if (d1 >= bestLen) break;
    }
    if (!anyActive && bestMoves !== null) break;
  }
  if (bestMoves === null) throw new Error("Failed to find solution");
  return bestMoves.map((m) => MOVE_NAMES[m]).join(" ");
}

function verifySolution(facelets, solStr) {
  let c = faceletsToCubie(facelets);
  if (solStr.trim().length > 0) {
    for (const tok of solStr.trim().split(/\s+/)) {
      const idx = MOVE_NAMES.indexOf(tok);
      if (idx < 0) return false;
      c = mulCube(c, MOVES18[idx]);
    }
  }
  return cubieToFacelets(c) === "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";
}

function main() {
  initTables();
  const inputRoot = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputRoot = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const PER_ORIENT_BUDGET = 6_000_000;
  let ids = [];
  if (fs.existsSync(inputRoot)) {
    ids = fs.readdirSync(inputRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(inputRoot, d.name, "cube.txt")))
      .map((d) => d.name).sort();
  }
  fs.mkdirSync(outputRoot, { recursive: true, mode: 0o755 });
  try { fs.chmodSync(outputRoot, 0o755); } catch {}
  for (const id of ids) {
    const facelets = fs.readFileSync(path.join(inputRoot, id, "cube.txt"), "utf8").trim();
    const sol = solveCube(facelets, PER_ORIENT_BUDGET);
    if (!verifySolution(facelets, sol)) throw new Error(`Self-verification failed for ${id}`);
    const outDir = path.join(outputRoot, id);
    fs.mkdirSync(outDir, { recursive: true, mode: 0o755 });
    try { fs.chmodSync(outDir, 0o755); } catch {}
    const outFile = path.join(outDir, "solution.txt");
    fs.writeFileSync(outFile, sol + "\n", { encoding: "utf8", mode: 0o644 });
    try { fs.chmodSync(outFile, 0o644); } catch {}
  }
}

main();
