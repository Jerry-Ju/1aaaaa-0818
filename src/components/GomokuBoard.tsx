import { useEffect, useMemo, useRef, useState } from "react";

/* ============ 基础常量与算法 ============ */

const N = 15;
const CELL = 40;
const PAD = 26;
const SIZE = PAD * 2 + (N - 1) * CELL;

type Cell = 0 | 1 | 2; // 0 空 / 1 黑 / 2 白
type Mode = "pvp" | "ai" | "demo";
interface Move {
  i: number;
  c: Cell;
}

const idx = (x: number, y: number) => y * N + x;
const inBoard = (x: number, y: number) => x >= 0 && x < N && y >= 0 && y < N;
const COLS = "ABCDEFGHIJKLMNO";

const DIRS: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];

function checkWin(b: Cell[], x: number, y: number): { cells: number[]; a: [number, number]; b: [number, number] } | null {
  const c = b[idx(x, y)];
  if (!c) return null;
  for (const [dx, dy] of DIRS) {
    const line: [number, number][] = [[x, y]];
    for (const s of [1, -1]) {
      let nx = x + dx * s;
      let ny = y + dy * s;
      while (inBoard(nx, ny) && b[idx(nx, ny)] === c) {
        line.push([nx, ny]);
        nx += dx * s;
        ny += dy * s;
      }
    }
    if (line.length >= 5) {
      const sorted = line.sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]));
      return {
        cells: line.map(([px, py]) => idx(px, py)),
        a: sorted[0],
        b: sorted[sorted.length - 1],
      };
    }
  }
  return null;
}

/* 贪心评估：对某空点在四方向上的连子形状打分 */
function shapeScore(len: number, open: number): number {
  if (len >= 5) return 1_000_000;
  if (open === 0) return 0;
  if (len === 4) return open === 2 ? 160_000 : 16_000;
  if (len === 3) return open === 2 ? 13_000 : 900;
  if (len === 2) return open === 2 ? 450 : 60;
  return open === 2 ? 26 : 6;
}

function pointScore(b: Cell[], x: number, y: number, c: Cell): number {
  let total = 0;
  for (const [dx, dy] of DIRS) {
    let len = 1;
    let open = 0;
    for (const s of [1, -1]) {
      let nx = x + dx * s;
      let ny = y + dy * s;
      while (inBoard(nx, ny) && b[idx(nx, ny)] === c) {
        len++;
        nx += dx * s;
        ny += dy * s;
      }
      if (inBoard(nx, ny) && b[idx(nx, ny)] === 0) open++;
    }
    total += shapeScore(len, open);
  }
  return total;
}

function bestMove(b: Cell[], me: Cell): number {
  const opp: Cell = me === 1 ? 2 : 1;
  const near = new Set<number>();
  b.forEach((v, i) => {
    if (!v) return;
    const x = i % N;
    const y = Math.floor(i / N);
    for (let dx = -2; dx <= 2; dx++)
      for (let dy = -2; dy <= 2; dy++) {
        const nx = x + dx;
        const ny = y + dy;
        if (inBoard(nx, ny) && b[idx(nx, ny)] === 0) near.add(idx(nx, ny));
      }
  });
  const cands = near.size ? Array.from(near) : [idx(7, 7)];
  let best = -1;
  let bestScore = -Infinity;
  for (const i of cands) {
    const x = i % N;
    const y = Math.floor(i / N);
    const atk = pointScore(b, x, y, me);
    const def = pointScore(b, x, y, opp);
    const center = (7 - Math.abs(x - 7)) + (7 - Math.abs(y - 7));
    const s = atk + def * 0.92 + center * 4 + Math.random() * 2;
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  }
  return best;
}

/* 演示剧本：黑棋斜线成五 */
const DEMO_SCRIPT: [number, number][] = [
  [7, 7],
  [7, 8],
  [8, 8],
  [6, 8],
  [9, 9],
  [8, 6],
  [10, 10],
  [6, 9],
  [11, 11],
];

const STAR_POINTS: [number, number][] = [
  [3, 3],
  [11, 3],
  [3, 11],
  [11, 11],
  [7, 7],
];

/* ============ 组件 ============ */

export default function GomokuBoard() {
  const empty = () => Array(N * N).fill(0) as Cell[];

  const [board, setBoard] = useState<Cell[]>(empty);
  const [hist, setHist] = useState<Move[]>([]);
  const [mode, setMode] = useState<Mode>("demo");
  const [winner, setWinner] = useState<Cell>(0);
  const [winLine, setWinLine] = useState<{ a: [number, number]; b: [number, number] } | null>(null);
  const [winSet, setWinSet] = useState<Set<number>>(new Set());
  const [hover, setHover] = useState<number | null>(null);
  const [showNums, setShowNums] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [runId, setRunId] = useState(0);

  const boardRef = useRef(board);
  const histRef = useRef(hist);
  const winnerRef = useRef<Cell>(0);

  const turn: Cell = hist.length % 2 === 0 ? 1 : 2;

  const orderMap = useMemo(() => {
    const m = new Map<number, number>();
    hist.forEach((mv, i) => m.set(mv.i, i + 1));
    return m;
  }, [hist]);

  const px = (i: number) => PAD + i * CELL;

  function place(i: number) {
    const b = boardRef.current;
    const h = histRef.current;
    if (b[i] || winnerRef.current) return;
    const c: Cell = h.length % 2 === 0 ? 1 : 2;
    const nb = [...b];
    nb[i] = c;
    const nh = [...h, { i, c }];
    boardRef.current = nb;
    histRef.current = nh;
    setBoard(nb);
    setHist(nh);
    const win = checkWin(nb, i % N, Math.floor(i / N));
    if (win) {
      winnerRef.current = c;
      setWinner(c);
      setWinLine({ a: win.a, b: win.b });
      setWinSet(new Set(win.cells));
    }
  }

  function clearAll() {
    boardRef.current = empty();
    histRef.current = [];
    winnerRef.current = 0;
    setBoard(empty());
    setHist([]);
    setWinner(0);
    setWinLine(null);
    setWinSet(new Set());
    setHover(null);
  }

  function handleReset() {
    clearAll();
    if (mode === "demo") setRunId((r) => r + 1);
  }

  function handleUndo() {
    if (mode === "demo" || histRef.current.length === 0 || thinking) return;
    const h = histRef.current;
    const steps = mode === "ai" && h.length >= 2 && h[h.length - 1].c === 2 ? 2 : 1;
    const nh = h.slice(0, h.length - steps);
    const nb = empty();
    nh.forEach((mv) => (nb[mv.i] = mv.c));
    boardRef.current = nb;
    histRef.current = nh;
    winnerRef.current = 0;
    setBoard(nb);
    setHist(nh);
    setWinner(0);
    setWinLine(null);
    setWinSet(new Set());
  }

  function switchMode(m: Mode) {
    if (m === mode) return;
    clearAll();
    setMode(m);
    if (m === "demo") setRunId((r) => r + 1);
  }

  function onCellClick(i: number) {
    if (mode === "demo") {
      setMode("pvp"); // 接管对局
      return;
    }
    place(i);
  }

  /* 演示循环 */
  useEffect(() => {
    if (mode !== "demo") return;
    let cancelled = false;
    let t = 0;
    let step = 0;
    const tick = () => {
      if (cancelled) return;
      if (step < DEMO_SCRIPT.length) {
        place(idx(DEMO_SCRIPT[step][0], DEMO_SCRIPT[step][1]));
        step++;
        t = window.setTimeout(tick, 680);
      } else {
        t = window.setTimeout(() => {
          if (cancelled) return;
          clearAll();
          step = 0;
          t = window.setTimeout(tick, 600);
        }, 3400);
      }
    };
    t = window.setTimeout(tick, 700);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, runId]);

  /* 人机：白方自动应答 */
  useEffect(() => {
    if (mode !== "ai" || winner || turn !== 2) {
      setThinking(false);
      return;
    }
    setThinking(true);
    const t = window.setTimeout(() => {
      const mv = bestMove(boardRef.current, 2);
      if (mv >= 0) place(mv);
      setThinking(false);
    }, 560);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, winner, turn, hist]);

  const ghostVisible =
    hover !== null && !winner && mode !== "demo" && !board[hover] && !(mode === "ai" && turn === 2);

  const statusText = winner
    ? `${winner === 1 ? "黑" : "白"}方五连制胜`
    : mode === "demo"
      ? "演示中 · 点击棋盘接管对局"
      : thinking
        ? "白方思考中…"
        : mode === "ai"
          ? "你执黑先行，点击落子"
          : `轮到${turn === 1 ? "黑" : "白"}方落子`;

  const modeBtn = (m: Mode, label: string) => (
    <button
      key={m}
      onClick={() => switchMode(m)}
      className={`px-3 py-1.5 text-sm transition-all duration-300 border ${
        mode === m
          ? "bg-cinnabar-500 border-cinnabar-500 text-bone-100 shadow-[0_4px_18px_rgba(199,68,35,0.35)]"
          : "border-bone-100/15 text-bone-300 hover:border-wood-400 hover:text-wood-200"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="relative w-full max-w-[620px]">
      {/* 控制卡片 */}
      <div className="relative border border-wood-500/30 bg-ink-850/90 shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-sm">
        {/* 四角铜饰 */}
        {["top-0 left-0 border-t-2 border-l-2", "top-0 right-0 border-t-2 border-r-2", "bottom-0 left-0 border-b-2 border-l-2", "bottom-0 right-0 border-b-2 border-r-2"].map(
          (c) => (
            <span key={c} className={`pointer-events-none absolute h-5 w-5 border-wood-400 ${c}`} />
          ),
        )}

        {/* 顶栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bone-100/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl text-wood-300">对局</span>
            <span className="h-4 w-px bg-bone-100/15" />
            <div className="flex gap-1.5">
              {modeBtn("pvp", "双人")}
              {modeBtn("ai", "人机")}
              {modeBtn("demo", "演示")}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-bone-400">
            <span>第 {hist.length} 手</span>
            <button
              onClick={() => setShowNums((v) => !v)}
              className={`border px-2 py-1 transition-colors duration-300 ${
                showNums
                  ? "border-wood-400 text-wood-300"
                  : "border-bone-100/15 text-bone-400 hover:border-wood-400/60 hover:text-wood-200"
              }`}
            >
              手数
            </button>
          </div>
        </div>

        {/* 状态行 */}
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full ${
                winner
                  ? winner === 1
                    ? "bg-ink-950 ring-1 ring-bone-300"
                    : "bg-bone-100"
                  : turn === 1
                    ? "bg-ink-950 ring-1 ring-bone-300 animate-pulse-soft"
                    : "bg-bone-100 animate-pulse-soft"
              }`}
            />
            <p className="text-sm font-medium tracking-wide text-bone-200">{statusText}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleUndo}
              disabled={mode === "demo" || hist.length === 0 || thinking}
              className="border border-bone-100/15 px-3 py-1.5 text-sm text-bone-300 transition-all duration-300 hover:border-wood-400 hover:text-wood-200 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-bone-100/15 disabled:hover:text-bone-300"
            >
              悔棋
            </button>
            <button
              onClick={handleReset}
              className="border border-bone-100/15 px-3 py-1.5 text-sm text-bone-300 transition-all duration-300 hover:border-cinnabar-400 hover:text-cinnabar-300"
            >
              新局
            </button>
          </div>
        </div>

        {/* 棋盘 */}
        <div className="relative px-3 pb-3 sm:px-5 sm:pb-5" onMouseLeave={() => setHover(null)}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="block h-auto w-full select-none"
            role="img"
            aria-label="十五路五子棋棋盘"
          >
            <defs>
              <linearGradient id="gbWood" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ecc87f" />
                <stop offset="45%" stopColor="#dfb566" />
                <stop offset="100%" stopColor="#c8944a" />
              </linearGradient>
              <radialGradient id="gbBlack" cx="35%" cy="28%" r="80%">
                <stop offset="0%" stopColor="#6b655a" />
                <stop offset="40%" stopColor="#2b261e" />
                <stop offset="100%" stopColor="#0c0a07" />
              </radialGradient>
              <radialGradient id="gbWhite" cx="35%" cy="28%" r="80%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f1ebdd" />
                <stop offset="100%" stopColor="#c4bba6" />
              </radialGradient>
              <filter id="gbShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="2.4" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.4" />
              </filter>
            </defs>

            {/* 木盘 */}
            <rect x="1" y="1" width={SIZE - 2} height={SIZE - 2} rx="6" fill="url(#gbWood)" stroke="#7c5527" strokeWidth="2" />
            {/* 木纹 */}
            {[0.12, 0.28, 0.41, 0.57, 0.7, 0.85].map((f, i) => (
              <path
                key={i}
                d={`M0 ${SIZE * f} Q ${SIZE * 0.3} ${SIZE * f - 9}, ${SIZE * 0.55} ${SIZE * f + 5} T ${SIZE} ${SIZE * f - 4}`}
                stroke="#8a5f26"
                strokeOpacity="0.14"
                strokeWidth={i % 2 ? 2.4 : 1.4}
                fill="none"
              />
            ))}

            {/* 坐标 */}
            {Array.from({ length: N }).map((_, i) => (
              <g key={`c${i}`} fill="#6d4a1f" fontSize="11" fontFamily="var(--font-body)" fontWeight={500}>
                <text x={px(i)} y={PAD - 11} textAnchor="middle">{COLS[i]}</text>
                <text x={PAD - 12} y={px(i) + 4} textAnchor="end">{N - i}</text>
              </g>
            ))}

            {/* 网格 */}
            <g stroke="#5c3f1c" strokeWidth="1" strokeOpacity="0.62">
              {Array.from({ length: N }).map((_, i) => (
                <g key={i}>
                  <line x1={px(0)} y1={px(i)} x2={px(N - 1)} y2={px(i)} />
                  <line x1={px(i)} y1={px(0)} x2={px(i)} y2={px(N - 1)} />
                </g>
              ))}
            </g>
            <rect
              x={px(0)}
              y={px(0)}
              width={(N - 1) * CELL}
              height={(N - 1) * CELL}
              fill="none"
              stroke="#4c3212"
              strokeWidth="2.2"
            />
            {STAR_POINTS.map(([x, y]) => (
              <circle key={`s${x}${y}`} cx={px(x)} cy={px(y)} r="3.6" fill="#4c3212" />
            ))}

            {/* 幽灵子 */}
            {ghostVisible && hover !== null && (
              <circle
                cx={px(hover % N)}
                cy={px(Math.floor(hover / N))}
                r="16"
                fill={turn === 1 ? "#17120d" : "#f1ebdd"}
                opacity="0.38"
              />
            )}

            {/* 棋子 */}
            {board.map((c, i) => {
              if (!c) return null;
              const x = i % N;
              const y = Math.floor(i / N);
              const isLast = hist.length > 0 && hist[hist.length - 1].i === i;
              const inWin = winSet.has(i);
              const order = orderMap.get(i);
              return (
                <g key={i} className="stone-drop" filter="url(#gbShadow)">
                  <circle
                    cx={px(x)}
                    cy={px(y)}
                    r="16.5"
                    fill={c === 1 ? "url(#gbBlack)" : "url(#gbWhite)"}
                    stroke={c === 1 ? "#000000" : "#a89e88"}
                    strokeWidth="0.8"
                    style={inWin ? { filter: "drop-shadow(0 0 7px rgba(199,68,35,0.85))" } : undefined}
                  />
                  {showNums && order !== undefined && (
                    <text
                      x={px(x)}
                      y={px(y)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={order > 99 ? 10 : 12}
                      fontWeight={700}
                      fill={c === 1 ? "#d8c9a4" : "#3a3226"}
                      fontFamily="var(--font-body)"
                    >
                      {order}
                    </text>
                  )}
                  {!showNums && isLast && !winner && (
                    <circle cx={px(x)} cy={px(y)} r="4" fill={c === 1 ? "#e05a33" : "#c74423"} />
                  )}
                </g>
              );
            })}

            {/* 胜利连线 */}
            {winLine &&
              (() => {
                const len =
                  Math.hypot(
                    px(winLine.b[0]) - px(winLine.a[0]),
                    px(winLine.b[1]) - px(winLine.a[1]),
                  ) + 2;
                return (
                  <line
                    x1={px(winLine.a[0])}
                    y1={px(winLine.a[1])}
                    x2={px(winLine.b[0])}
                    y2={px(winLine.b[1])}
                    stroke="#c74423"
                    strokeWidth="5"
                    strokeLinecap="round"
                    opacity="0.92"
                    className="draw-line"
                    style={{ strokeDasharray: len, strokeDashoffset: len }}
                  />
                );
              })()}

            {/* 点击热区 */}
            {board.map((c, i) => {
              const x = i % N;
              const y = Math.floor(i / N);
              return (
                <rect
                  key={`h${i}`}
                  x={px(x) - CELL / 2}
                  y={px(y) - CELL / 2}
                  width={CELL}
                  height={CELL}
                  fill="transparent"
                  className={c || winner ? "" : "cursor-pointer"}
                  onClick={() => onCellClick(i)}
                  onMouseEnter={() => setHover(i)}
                />
              );
            })}
          </svg>

          {/* 胜负印章 */}
          {winner && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="animate-stamp border-[3px] border-cinnabar-500 bg-ink-950/80 px-7 py-4 text-center shadow-[0_18px_60px_rgba(0,0,0,0.6)]">
                <p className="font-display text-4xl leading-tight text-cinnabar-400">
                  {winner === 1 ? "黑" : "白"}方胜
                </p>
                <p className="mt-1 text-xs tracking-[0.35em] text-bone-300">五 连 制 胜</p>
              </div>
            </div>
          )}
        </div>

        {/* 底注 */}
        <div className="flex items-center justify-between border-t border-bone-100/10 px-5 py-3 text-[11px] tracking-wider text-bone-500">
          <span>自由规则 · 十五路 · 长连亦胜</span>
          <span className="font-display text-sm text-wood-400/80">落子无悔</span>
        </div>
      </div>
    </div>
  );
}
