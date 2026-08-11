import { useId } from "react";
import type { MiniSpec } from "../content";

interface MiniBoardProps {
  spec: MiniSpec;
  className?: string;
  dark?: boolean; // 深底（墨色）还是浅底（木色）
}

/** 小型示意棋盘：用于棋形 / 禁手图谱 */
export default function MiniBoard({ spec, className = "", dark = false }: MiniBoardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const cells = spec.cells;
  const cell = 21;
  const pad = 17;
  const size = pad * 2 + (cells - 1) * cell;
  const px = (i: number) => pad + i * cell;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`mb${uid}b`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#5a5348" />
          <stop offset="45%" stopColor="#26211a" />
          <stop offset="100%" stopColor="#0e0b08" />
        </radialGradient>
        <radialGradient id={`mb${uid}w`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#efe9dc" />
          <stop offset="100%" stopColor="#c9c0ac" />
        </radialGradient>
      </defs>

      {/* 木质底 */}
      <rect width={size} height={size} rx="10" fill={dark ? "#2d2215" : "#e2bd75"} />
      <rect width={size} height={size} rx="10" fill={dark ? "#00000055" : "#8a5f2622"} />

      {/* 网格 */}
      {Array.from({ length: cells }).map((_, i) => (
        <g key={i} stroke={dark ? "#b98a3e" : "#6d4a1f"} strokeOpacity={dark ? 0.5 : 0.55} strokeWidth="1">
          <line x1={px(0)} y1={px(i)} x2={px(cells - 1)} y2={px(i)} />
          <line x1={px(i)} y1={px(0)} x2={px(i)} y2={px(cells - 1)} />
        </g>
      ))}
      <rect
        x={px(0)}
        y={px(0)}
        width={(cells - 1) * cell}
        height={(cells - 1) * cell}
        fill="none"
        stroke={dark ? "#c79b4a" : "#5d3f19"}
        strokeWidth="1.6"
        strokeOpacity="0.8"
      />

      {/* 连五线 */}
      {spec.line && (
        <line
          x1={px(spec.line[0][0])}
          y1={px(spec.line[0][1])}
          x2={px(spec.line[1][0])}
          y2={px(spec.line[1][1])}
          stroke="#c74423"
          strokeWidth="4.5"
          strokeLinecap="round"
          className="draw-line-short"
          opacity="0.9"
        />
      )}

      {/* 可成五的空点标记 */}
      {spec.markers?.map((m, i) => (
        <circle
          key={`m${i}`}
          cx={px(m.x)}
          cy={px(m.y)}
          r="4.2"
          fill="none"
          stroke="#5f9468"
          strokeWidth="2"
          opacity="0.95"
        />
      ))}

      {/* 棋子 */}
      {spec.stones.map((s, i) => (
        <g key={i} filter="drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.35))">
          <circle
            cx={px(s.x)}
            cy={px(s.y)}
            r="8.6"
            fill={s.c === 1 ? `url(#mb${uid}b)` : `url(#mb${uid}w)`}
            stroke={s.c === 1 ? "#000000" : "#9d9481"}
            strokeWidth="0.6"
          />
        </g>
      ))}

      {/* 禁手标记 */}
      {spec.forbid && (
        <g>
          <circle
            cx={px(spec.forbid.x)}
            cy={px(spec.forbid.y)}
            r="12.5"
            fill="none"
            stroke="#c74423"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <g stroke="#c74423" strokeWidth="3" strokeLinecap="round">
            <line
              x1={px(spec.forbid.x) - 6}
              y1={px(spec.forbid.y) - 6}
              x2={px(spec.forbid.x) + 6}
              y2={px(spec.forbid.y) + 6}
            />
            <line
              x1={px(spec.forbid.x) + 6}
              y1={px(spec.forbid.y) - 6}
              x2={px(spec.forbid.x) - 6}
              y2={px(spec.forbid.y) + 6}
            />
          </g>
        </g>
      )}
    </svg>
  );
}
