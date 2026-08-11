import { useEffect, useState } from "react";
import GomokuBoard from "./components/GomokuBoard";
import MiniBoard from "./components/MiniBoard";
import Reveal from "./components/Reveal";
import {
  shapes,
  forbids,
  rules,
  history,
  tips,
  glossary,
  marqueeTerms,
  type MiniSpec,
} from "./content";

/* ============ 自绘图标 ============ */

function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.7" />
      {[10, 16, 22].map((p) => (
        <g key={p} stroke="currentColor" strokeWidth="1" opacity="0.5">
          <line x1={p} y1={5} x2={p} y2={27} />
          <line x1={5} y1={p} x2={27} y2={p} />
        </g>
      ))}
      <circle cx="10" cy="10" r="4" fill="#e05a33" />
      <circle cx="16" cy="16" r="4" fill="#f2e9d6" />
      <circle cx="22" cy="22" r="4" fill="#0e0b08" stroke="#f2e9d6" strokeWidth="0.8" />
    </svg>
  );
}

function StoneDot({ color, className = "h-2.5 w-2.5" }: { color: 1 | 2; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill={color === 1 ? "#17120d" : "#efe9dc"} stroke={color === 1 ? "#8d7c5c" : "#a89e88"} strokeWidth="1" />
      <circle cx="7" cy="7" r="2.4" fill="#ffffff" opacity={color === 1 ? 0.18 : 0.8} />
    </svg>
  );
}

function IconGrid({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
      <path d="M4 10h24M4 16h24M4 22h24M10 4v24M16 4v24M22 4v24" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconStones({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
      <circle cx="11" cy="13" r="6.5" fill="currentColor" stroke="none" />
      <circle cx="21" cy="19" r="6.5" />
      <path d="M8.5 10.5c1-1.6 2.6-2.4 4-2.3" stroke="#17120d" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

function IconFive({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
      <path d="M5 27 27 5" strokeLinecap="round" opacity="0.55" />
      {[
        [7, 25],
        [12, 20],
        [16, 16],
        [20, 12],
        [25, 7],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.8" fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

function IconBan({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="11.5" />
      <path d="M8 24 24 8" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3" fill="currentColor" stroke="none" opacity="0.7" />
    </svg>
  );
}

const ruleIcons = {
  grid: IconGrid,
  stones: IconStones,
  five: IconFive,
  ban: IconBan,
} as const;

/* ============ 小节标题 ============ */

function SectionHead({
  eyebrow,
  title,
  note,
  dark = true,
  className = "",
}: {
  eyebrow: string;
  title: string;
  note?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={className}>
      <p
        className={`flex items-center gap-3 text-xs font-medium tracking-[0.42em] ${
          dark ? "text-wood-400" : "text-cinnabar-600"
        }`}
      >
        <span className="inline-block h-2.5 w-2.5 rotate-45 bg-cinnabar-500" />
        {eyebrow}
      </p>
      <h2
        className={`font-display mt-4 text-5xl leading-tight sm:text-6xl ${
          dark ? "text-bone-100" : "text-ink-900"
        }`}
      >
        {title}
      </h2>
      {note && (
        <p className={`mt-4 max-w-xl text-sm leading-relaxed sm:text-base ${dark ? "text-bone-300" : "text-ink-700"}`}>
          {note}
        </p>
      )}
    </Reveal>
  );
}

/* ============ 主组件 ============ */

const NAV_LINKS = [
  { href: "#play", label: "对局" },
  { href: "#about", label: "棋理" },
  { href: "#rules", label: "规则" },
  { href: "#shapes", label: "棋形" },
  { href: "#forbid", label: "禁手" },
  { href: "#history", label: "沿革" },
  { href: "#tips", label: "心法" },
];

const openingSpec: MiniSpec = {
  cells: 7,
  stones: [
    { x: 3, y: 3, c: 1 },
    { x: 4, y: 3, c: 2 },
    { x: 4, y: 4, c: 1 },
  ],
  markers: [{ x: 3, y: 3 }],
};

export default function App() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* 阅读进度 */}
      <div className="fixed left-0 top-0 z-[70] h-[3px] bg-cinnabar-500 transition-[width] duration-150" style={{ width: `${progress}%` }} />

      {/* 环境背景层 */}
      <div className="bg-board-grid pointer-events-none fixed inset-0 z-0" />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-ink-drift absolute -left-40 -top-40 h-[46rem] w-[46rem] rounded-full bg-wood-600/10 blur-3xl" />
        <div className="animate-ink-drift-2 absolute -right-52 top-1/3 h-[40rem] w-[40rem] rounded-full bg-cinnabar-700/10 blur-3xl" />
        <div className="animate-ink-drift absolute -bottom-52 left-1/4 h-[38rem] w-[38rem] rounded-full bg-wood-500/8 blur-3xl" />
      </div>
      <div className="bg-noise pointer-events-none fixed inset-0 z-[65] opacity-[0.05]" />

      {/* 顶栏 */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-bone-100/10 bg-ink-950/85 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
          <a href="#top" className="group flex items-center gap-3 text-wood-300">
            <LogoMark className="h-8 w-8 transition-transform duration-500 group-hover:rotate-90" />
            <span className="font-display text-2xl leading-none text-bone-100">五子棋</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.32em] text-bone-400 sm:block">GOMOKU</span>
          </a>
          <div className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative text-sm tracking-widest text-bone-300 transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-cinnabar-400 after:transition-all after:duration-300 hover:text-wood-200 hover:after:w-full"
              >
                {l.label}
              </a>
            ))}
          </div>
          <a
            href="#play"
            className="border border-cinnabar-500/70 px-4 py-1.5 text-sm text-cinnabar-300 transition-all duration-300 hover:bg-cinnabar-500 hover:text-bone-100 hover:shadow-[0_6px_24px_rgba(199,68,35,0.4)]"
          >
            来一局
          </a>
        </nav>
      </header>

      <main id="top" className="relative z-10">
        {/* ============ 开篇：棋盘先行 ============ */}
        <section id="play" className="relative scroll-mt-24 px-5 pb-16 pt-28 sm:px-8 lg:pb-24 lg:pt-32">
          <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[1.02fr_1fr] lg:gap-10">
            {/* 左：题字 */}
            <div className="relative">
              <span className="font-display pointer-events-none absolute -left-10 -top-24 hidden select-none text-[22rem] leading-none text-wood-400/6 xl:block">弈</span>

              <div className="animate-fade-up flex items-center gap-4" style={{ animationDelay: "80ms" }}>
                <span className="vertical-zh font-display hidden text-lg text-wood-400 sm:block">连五为胜</span>
                <span className="hidden h-24 w-px bg-wood-500/40 sm:block" />
                <div>
                  <p className="flex items-center gap-2.5 text-xs font-medium tracking-[0.4em] text-wood-400">
                    <span className="inline-block h-2 w-2 rotate-45 bg-cinnabar-500" />
                    中国传统棋类 · 双人对弈
                  </p>
                  <h1 className="font-display mt-5 text-[clamp(5rem,12vw,9.5rem)] leading-[0.95] text-bone-100">
                    五<span className="text-wood-300">子</span>棋
                  </h1>
                </div>
              </div>

              <div className="animate-fade-up mt-7 max-w-xl" style={{ animationDelay: "220ms" }}>
                <p className="text-[13px] font-semibold tracking-[0.5em] text-cinnabar-400">
                  GOMOKU <span className="text-bone-500">—</span> FIVE IN A ROW
                </p>
                <p className="mt-5 text-base leading-relaxed text-bone-300 sm:text-lg">
                  黑白两色，轮流落子；横竖斜任一方向<strong className="text-bone-100">先连成五子者胜</strong>。
                  三分钟学会规则，一辈子下不透变化——这是世界上最古老的棋戏之一，
                  也是纸上课间与世锦赛并列的智力运动。
                </p>
              </div>

              <div className="animate-fade-up mt-8 flex flex-wrap gap-2.5" style={{ animationDelay: "340ms" }}>
                {["15×15 标准盘", "225 个交叉点", "黑先白后", "连五为胜"].map((t) => (
                  <span
                    key={t}
                    className="cursor-default border border-bone-100/15 px-3.5 py-1.5 text-sm text-bone-300 transition-all duration-300 hover:border-wood-400 hover:bg-wood-400/10 hover:text-wood-200"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="animate-fade-up mt-10 hidden items-center gap-3 lg:flex" style={{ animationDelay: "460ms" }}>
                <span className="animate-bob inline-block text-cinnabar-400">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 4v16m0 0-6-6m6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="text-xs tracking-[0.3em] text-bone-500">右侧棋盘正在自动演示 · 点一下即可接管</p>
              </div>
            </div>

            {/* 右：活棋盘 */}
            <div className="animate-fade-up relative flex justify-center lg:justify-end" style={{ animationDelay: "180ms" }}>
              <span className="font-display absolute -right-4 -top-9 z-10 rotate-12 select-none border-2 border-cinnabar-500 px-3 py-2 text-2xl leading-none text-cinnabar-400">
                对弈
              </span>
              <GomokuBoard />
            </div>
          </div>
        </section>

        {/* ============ 走马灯 ============ */}
        <div className="marquee-mask relative z-10 overflow-hidden border-y border-wood-500/25 bg-ink-900/80 py-4">
          <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
            {[...marqueeTerms, ...marqueeTerms].map((t, i) => (
              <span key={i} className="flex items-center gap-8">
                <span className="font-display text-2xl text-bone-300">{t}</span>
                <StoneDot color={(i % 2 === 0 ? 1 : 2) as 1 | 2} />
              </span>
            ))}
          </div>
        </div>

        {/* ============ 棋理 ============ */}
        <section id="about" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[420px_1fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHead
                eyebrow="棋理 · THE GAME"
                title="何谓五子棋"
                note="一种两人对弈的纯策略棋类：规则简单到孩子能懂，变化深到计算机穷举不尽。"
              />
              <Reveal delay={120}>
                <div className="mt-10 flex items-end gap-5">
                  <div className="border-2 border-cinnabar-600 bg-cinnabar-600/10 p-4 text-center shadow-[0_10px_30px_rgba(158,51,24,0.25)]">
                    <p className="font-display text-4xl leading-none text-cinnabar-400">黑白</p>
                    <p className="font-display mt-1 text-4xl leading-none text-cinnabar-400">之间</p>
                  </div>
                  <p className="text-xs leading-relaxed text-bone-500">
                    古人以黑白喻昼夜阴阳，
                    <br />
                    方寸木盘即是一方天地。
                  </p>
                </div>
              </Reveal>
            </div>

            <div>
              <Reveal>
                <p className="max-w-2xl text-base leading-loose text-bone-200 sm:text-lg">
                  对局在纵横各十五道线的棋盘上进行，棋子落在<strong className="text-wood-300">线与线的交叉点</strong>上。
                  黑方先行，双方一次一子、落子生根。无论是横向、纵向还是斜向，
                  谁先让五枚己方棋子<strong className="text-wood-300">连成不间断的一线</strong>，谁就立即获胜。
                </p>
              </Reveal>
              <Reveal delay={100}>
                <p className="mt-6 max-w-2xl text-base leading-loose text-bone-300">
                  它有许多名字：中国古籍里的「格五」，日本的「五目並べ」（Gomoku），
                  以及带禁手与开局制度的竞技形态「连珠」（Renju）。规则三分钟可学会，
                  但二百二十五个点、每点三种状态，意味着约 10<sup>107</sup> 种局面——
                  <em className="not-italic text-bone-100">远超可观测宇宙中原子的数量</em>。
                </p>
              </Reveal>

              <div className="mt-12 grid grid-cols-2 gap-px border border-bone-100/10 bg-bone-100/10 lg:grid-cols-4">
                {[
                  { big: "15×15", small: "标准棋盘道数", en: "BOARD" },
                  { big: "225", small: "个交叉落子点", en: "POINTS" },
                  { big: "10¹⁰⁷", small: "种可能局面（3²²⁵）", en: "STATES" },
                  { big: "1993", small: "年先手必胜获证", en: "SOLVED" },
                ].map((s, i) => (
                  <Reveal key={s.big} delay={i * 90} className="group bg-ink-900 p-6 transition-colors duration-500 hover:bg-ink-800 sm:p-8">
                    <p className="text-[10px] font-semibold tracking-[0.3em] text-bone-500 transition-colors duration-300 group-hover:text-cinnabar-400">{s.en}</p>
                    <p className="font-display mt-3 text-4xl text-bone-100 transition-transform duration-500 group-hover:-translate-y-1 sm:text-5xl">{s.big}</p>
                    <p className="mt-2 text-xs leading-relaxed text-bone-400">{s.small}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ 规则 ============ */}
        <section id="rules" className="relative scroll-mt-24 overflow-hidden bg-wood-300 px-5 py-24 text-ink-900 sm:px-8 lg:py-32">
          <span className="font-display pointer-events-none absolute -right-8 top-8 select-none text-[16rem] leading-none text-wood-500/25">规</span>
          <div className="relative mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1fr_360px] lg:gap-20">
            <div>
              <SectionHead
                dark={false}
                eyebrow="规则 · RULES"
                title="四条，就够了"
                note="五子棋可能是世界上规则最少的正式棋类——核心只有四句话。"
              />

              <div className="mt-14">
                {rules.map((r, i) => {
                  const Icon = ruleIcons[r.icon];
                  return (
                    <Reveal key={r.no} delay={i * 80} className="group flex gap-6 border-t border-ink-900/15 py-8 transition-colors duration-500 last:border-b hover:bg-wood-200/70 sm:gap-10 sm:px-4">
                      <p className="font-display w-14 shrink-0 text-5xl text-cinnabar-600/85 transition-transform duration-500 group-hover:-translate-y-1 sm:text-6xl">{r.no}</p>
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <h3 className="text-xl font-bold tracking-wide sm:text-2xl">{r.title}</h3>
                          <span className="text-wood-700 opacity-60 transition-all duration-500 group-hover:translate-x-1 group-hover:text-cinnabar-600 group-hover:opacity-100">
                            <Icon />
                          </span>
                        </div>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-700 sm:text-base">{r.desc}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>

            {/* 坐标说明 */}
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal delay={150} className="border border-ink-900/20 bg-ink-900 p-7 text-bone-100 shadow-[0_24px_60px_rgba(45,34,21,0.4)]">
                <p className="font-display text-3xl text-wood-300">盘面坐标</p>
                <div className="mt-5 flex justify-center">
                  <MiniBoard spec={openingSpec} dark className="w-52" />
                </div>
                <ul className="mt-6 space-y-3 text-sm leading-relaxed text-bone-300">
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-cinnabar-400" />
                    列以字母 A–O 记，行以数字 1–15 记，正中心 H8 称作<strong className="text-bone-100">天元</strong>。
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-cinnabar-400" />
                    五个星位小点是盘面地标，开局第一手按惯例落于天元。
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-cinnabar-400" />
                    记谱只写坐标，如 H8→I9，复盘与棋谱交流皆赖于此。
                  </li>
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============ 棋形图谱 ============ */}
        <section id="shapes" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-7xl">
            <SectionHead
              eyebrow="棋形 · PATTERNS"
              title="认得这六种形状"
              note="棋形是五子棋的词汇量。从活二到连五，每升一级，对方「必须应答」的紧迫程度就高一分——这条威胁刻度，就是进攻的语法。"
            />

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {shapes.map((s, i) => {
                const toneCls =
                  s.tone === "cinnabar"
                    ? "border-cinnabar-500/40 bg-cinnabar-600 text-bone-100"
                    : s.tone === "wood"
                      ? "border-wood-500/40 bg-wood-300 text-ink-900"
                      : "border-bone-100/12 bg-ink-800 text-bone-100";
                const big = i === 0;
                return (
                  <Reveal
                    key={s.name}
                    delay={(i % 4) * 90}
                    className={`lift group border ${toneCls} p-6 ${big ? "sm:col-span-2 lg:row-span-2" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className={`text-[10px] font-semibold tracking-[0.3em] ${s.tone === "wood" ? "text-wood-700" : s.tone === "cinnabar" ? "text-bone-200/80" : "text-bone-500"}`}>
                          {s.en}
                        </p>
                        <h3 className={`font-display mt-1 ${big ? "text-6xl" : "text-4xl"}`}>{s.name}</h3>
                      </div>
                      <span
                        className={`shrink-0 border px-2 py-1 text-[11px] tracking-widest transition-colors duration-300 ${
                          s.tone === "wood"
                            ? "border-ink-900/30 text-ink-700 group-hover:border-cinnabar-600 group-hover:text-cinnabar-600"
                            : "border-bone-100/25 text-bone-300 group-hover:border-cinnabar-400 group-hover:text-cinnabar-300"
                        }`}
                      >
                        {s.threatLabel}
                      </span>
                    </div>

                    <MiniBoard
                      spec={s.spec}
                      dark={s.tone === "ink"}
                      className={`mx-auto my-5 transition-transform duration-500 group-hover:scale-[1.04] ${big ? "w-full max-w-[260px]" : "w-36 sm:w-40"}`}
                    />

                    <p className={`text-sm leading-relaxed ${s.tone === "wood" ? "text-ink-700" : "text-bone-300"}`}>{s.desc}</p>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-[11px] tracking-widest">
                        <span className={s.tone === "wood" ? "text-wood-700" : "text-bone-400"}>威胁值</span>
                        <span className={s.tone === "wood" ? "text-cinnabar-600 font-bold" : "text-cinnabar-300 font-bold"}>{s.threat}</span>
                      </div>
                      <div className={`mt-1.5 h-1.5 overflow-hidden ${s.tone === "wood" ? "bg-ink-900/15" : "bg-bone-100/10"}`}>
                        <div
                          className="meter-fill h-full bg-cinnabar-500"
                          style={{ ["--w" as never]: `${s.threat}%` }}
                        />
                      </div>
                    </div>
                  </Reveal>
                );
              })}

              {/* 图例 + 邀请卡 */}
              <Reveal delay={120} className="lift flex flex-col justify-between border border-dashed border-bone-100/25 bg-transparent p-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.3em] text-bone-500">LEGEND · 图例</p>
                  <ul className="mt-4 space-y-3 text-sm text-bone-300">
                    <li className="flex items-center gap-3">
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-ink-950 ring-1 ring-bone-400" /> 黑子
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-bone-100" /> 白子
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-jade-400" /> 可成五的空点
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="font-display inline-block text-lg leading-none text-cinnabar-400">╳</span> 禁手点
                    </li>
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={200} className="lift group relative overflow-hidden border border-wood-500/40 bg-ink-800 p-6 sm:col-span-2 lg:col-span-1">
                <span className="font-display pointer-events-none absolute -bottom-8 -right-3 select-none text-[9rem] leading-none text-wood-400/10 transition-transform duration-700 group-hover:-translate-y-3">试</span>
                <p className="text-[10px] font-semibold tracking-[0.3em] text-bone-500">TRY IT · 上手</p>
                <p className="font-display mt-3 text-4xl leading-snug text-wood-300">纸上谈兵，不如落子一试</p>
                <p className="mt-3 text-sm leading-relaxed text-bone-300">回到顶部的活棋盘，试着做出一个「活三」，再把它养成「活四」。</p>
                <a
                  href="#play"
                  className="mt-6 inline-flex items-center gap-2 border border-cinnabar-500 px-5 py-2.5 text-sm text-cinnabar-300 transition-all duration-300 hover:bg-cinnabar-500 hover:text-bone-100 hover:shadow-[0_8px_28px_rgba(199,68,35,0.4)]"
                >
                  回到棋盘
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 19V5m0 0-6 6m6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============ 禁手 ============ */}
        <section id="forbid" className="relative scroll-mt-24 overflow-hidden bg-wood-300 px-5 py-24 text-ink-900 sm:px-8 lg:py-32">
          <span className="font-display pointer-events-none absolute -left-6 bottom-0 select-none text-[15rem] leading-none text-wood-500/25">禁</span>
          <div className="relative mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead
                dark={false}
                eyebrow="禁手 · FORBIDDEN MOVES"
                title="先手太强，所以有了禁手"
                note="1993 年黑棋必胜被证明后，竞技规则给执黑的先手加了三道枷锁——这三种形状，黑棋不许下出来。"
              />
              <Reveal delay={150}>
                <div className="border-2 border-cinnabar-600 px-5 py-3 text-center">
                  <p className="font-display text-3xl leading-none text-cinnabar-600">仅限黑方</p>
                  <p className="mt-1 text-[11px] tracking-[0.3em] text-ink-700">白棋无任何禁手</p>
                </div>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {forbids.map((f, i) => (
                <Reveal key={f.name} delay={i * 110} className={`lift group relative border border-ink-900/25 bg-ink-900 p-7 text-bone-100 shadow-[0_20px_50px_rgba(45,34,21,0.35)] ${i === 1 ? "md:translate-y-6" : ""}`}>
                  <span className="font-display absolute right-4 top-4 rotate-6 border-2 border-cinnabar-500 px-2.5 py-1.5 text-xl leading-none text-cinnabar-400 opacity-80 transition-transform duration-500 group-hover:rotate-0 group-hover:opacity-100">
                    禁
                  </span>
                  <p className="text-[10px] font-semibold tracking-[0.3em] text-bone-500">{f.en}</p>
                  <h3 className="font-display mt-1 text-4xl text-bone-100">{f.name}</h3>
                  <MiniBoard spec={f.spec} dark className="mx-auto my-6 w-44 transition-transform duration-500 group-hover:scale-[1.05]" />
                  <p className="text-sm leading-relaxed text-bone-300">{f.desc}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120} className="mt-16 border-t-2 border-ink-900/20 pt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                <p className="font-display shrink-0 text-3xl text-cinnabar-600">反客为主的「逼禁」</p>
                <p className="max-w-3xl text-sm leading-relaxed text-ink-700 sm:text-base">
                  禁手是枷锁，也是武器——白棋可以故意给黑棋「做」出一个不得不应的位置，
                  让黑棋下一手除了禁手点之外无处可去。这种以规则反杀先手的战术，
                  是连珠攻防里最锋利的一章。
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ============ 沿革 ============ */}
        <section id="history" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-5xl">
            <SectionHead
              eyebrow="沿革 · HISTORY"
              title="从格五到世界锦标赛"
              note="两千年间，它从正史里的一行注脚，走成了有国际组织、有世界大赛、被数学严格证明的智力运动。"
            />

            <div className="relative mt-16">
              <span className="absolute bottom-4 left-[13px] top-2 w-px bg-gradient-to-b from-wood-500/70 via-bone-100/20 to-cinnabar-500/60 sm:left-[21px]" />
              <div className="space-y-12">
                {history.map((h, i) => (
                  <Reveal key={h.title} delay={(i % 2) * 90} className="group relative grid grid-cols-[28px_1fr] gap-6 sm:grid-cols-[44px_1fr] sm:gap-10">
                    {/* 棋子节点 */}
                    <span
                      className={`relative z-10 mt-1 inline-block h-[27px] w-[27px] rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-125 sm:h-[43px] sm:w-[43px] ${
                        h.stone === 1
                          ? "bg-[radial-gradient(circle_at_35%_30%,#5a5348,#0e0b08_70%)]"
                          : "bg-[radial-gradient(circle_at_35%_30%,#ffffff,#c9c0ac_75%)]"
                      }`}
                    />
                    <div className="lift border border-bone-100/10 bg-ink-850/80 p-6 transition-colors duration-500 group-hover:border-wood-500/40 sm:p-8">
                      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                        <span className="font-display text-3xl text-wood-300 sm:text-4xl">{h.era}</span>
                        <span className="text-xs font-semibold tracking-[0.25em] text-cinnabar-400">{h.year}</span>
                      </div>
                      <h3 className="mt-2 text-xl font-bold text-bone-100 sm:text-2xl">{h.title}</h3>
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-bone-300 sm:text-base">{h.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ 心法 + 术语 ============ */}
        <section id="tips" className="relative scroll-mt-24 overflow-hidden border-t border-bone-100/10 bg-ink-900/60 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[400px_1fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHead
                eyebrow="心法 · STRATEGY"
                title="入门五诀"
                note="五子棋的战术千变万化，但入门阶段记住这五句，足以从「会下」走到「会想」。"
              />
              <Reveal delay={150}>
                <div className="mt-10 inline-block rotate-[-6deg] border-[3px] border-cinnabar-600 bg-cinnabar-600/10 px-6 py-5 text-center shadow-[0_16px_44px_rgba(158,51,24,0.3)] transition-transform duration-500 hover:rotate-0">
                  <p className="font-display text-5xl leading-tight text-cinnabar-400">心法</p>
                  <p className="mt-1 text-[10px] tracking-[0.5em] text-bone-400">STRATEGY</p>
                </div>
              </Reveal>
            </div>

            <div>
              {tips.map((t, i) => (
                <Reveal key={t.num} delay={(i % 3) * 80} className="group flex gap-7 border-b border-bone-100/10 py-8 transition-all duration-500 first:border-t hover:translate-x-2 hover:border-wood-500/40 hover:bg-ink-800/60 sm:px-5">
                  <span className="font-display shrink-0 text-6xl leading-none text-wood-500/60 transition-colors duration-500 group-hover:text-cinnabar-400 sm:text-7xl">
                    {t.num}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-bone-100 sm:text-xl">{t.title}</h3>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-bone-300 sm:text-base">{t.desc}</p>
                  </div>
                </Reveal>
              ))}

              {/* 术语小典 */}
              <div className="mt-20">
                <Reveal>
                  <p className="flex items-center gap-3 text-xs font-medium tracking-[0.42em] text-wood-400">
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-cinnabar-500" />
                    术语小典 · GLOSSARY
                  </p>
                </Reveal>
                <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {glossary.map((g, i) => (
                    <Reveal key={g.term} delay={(i % 3) * 80} className="lift group border border-bone-100/10 bg-ink-850 p-5 hover:border-wood-500/50">
                      <p className="font-display text-3xl text-bone-100 transition-colors duration-300 group-hover:text-wood-300">
                        {g.term}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-bone-400">{g.def}</p>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============ 页脚 ============ */}
      <footer className="relative z-10 overflow-hidden border-t border-bone-100/10 bg-ink-950 px-5 pb-10 pt-20 sm:px-8">
        <span className="font-display pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[22vw] leading-none text-bone-100/[0.035]">
          五子棋
        </span>
        <div className="relative mx-auto grid max-w-7xl gap-12 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3 text-wood-300">
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-3xl text-bone-100">五子棋</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone-400">
              黑白之间，方寸乾坤。这一页是一次小小的引路：
              愿你在二百二十五个交叉点里，找到自己的那条五连。
            </p>
            <div className="mt-7 inline-block rotate-[-7deg] border-2 border-cinnabar-600 px-4 py-3">
              <p className="font-display text-2xl leading-none text-cinnabar-400">落子无悔</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.35em] text-bone-500">本页导航</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-bone-300 transition-colors duration-300 hover:text-wood-300">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.35em] text-bone-500">观棋札记</p>
            <p className="font-display mt-5 text-2xl leading-relaxed text-bone-200">
              胜固欣然，
              <br />
              败亦可喜。
            </p>
            <p className="mt-3 text-xs text-bone-500">—— 苏轼《观棋》引意</p>
          </div>
        </div>
        <div className="relative mx-auto mt-16 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-bone-100/10 pt-6 text-[11px] tracking-wider text-bone-500">
          <span>五子棋文化小志 · 页面棋盘支持双人 / 人机 / 演示三种模式</span>
          <span className="flex items-center gap-2">
            <StoneDot color={1} className="h-3 w-3" />
            <StoneDot color={2} className="h-3 w-3" />
            黑先白后 · 连五为胜
          </span>
        </div>
      </footer>
    </div>
  );
}
