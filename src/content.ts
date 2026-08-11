/* 五子棋内容数据：棋形 / 禁手 / 规则 / 沿革 / 心法 / 术语 */

export interface MiniStone {
  x: number;
  y: number;
  c: 1 | 2;
}
export interface MiniSpec {
  cells: number;
  stones: MiniStone[];
  markers?: { x: number; y: number }[]; // 可继续成五的空点（玉色标记）
  line?: [[number, number], [number, number]]; // 连五线
  forbid?: { x: number; y: number }; // 禁手点
}

export interface ShapeItem {
  name: string;
  en: string;
  desc: string;
  threat: number; // 0-100
  threatLabel: string;
  tone: "cinnabar" | "wood" | "ink";
  spec: MiniSpec;
}

const B = (x: number, y: number): MiniStone => ({ x, y, c: 1 });
const W = (x: number, y: number): MiniStone => ({ x, y, c: 2 });

export const shapes: ShapeItem[] = [
  {
    name: "连五",
    en: "FIVE",
    desc: "横、竖、斜任一方向连成五子，即刻取胜——这是一切棋形的终点，也是所有进攻的目的。",
    threat: 100,
    threatLabel: "一击制胜",
    tone: "cinnabar",
    spec: {
      cells: 7,
      stones: [B(1, 3), B(2, 3), B(3, 3), B(4, 3), B(5, 3)],
      line: [
        [1, 3],
        [5, 3],
      ],
    },
  },
  {
    name: "活四",
    en: "OPEN FOUR",
    desc: "两端皆空的四连。下一步两点成五，对手无从防守，故棋谚云「活四无解」。",
    threat: 95,
    threatLabel: "无解杀棋",
    tone: "wood",
    spec: {
      cells: 7,
      stones: [B(1, 3), B(2, 3), B(3, 3), B(4, 3)],
      markers: [
        { x: 0, y: 3 },
        { x: 5, y: 3 },
      ],
    },
  },
  {
    name: "冲四",
    en: "FOUR",
    desc: "仅一端可成五的四连。虽是绝对先手、必迫使对方应一手，但单靠冲四不能直接取胜。",
    threat: 72,
    threatLabel: "绝对先手",
    tone: "ink",
    spec: {
      cells: 7,
      stones: [W(0, 3), B(1, 3), B(2, 3), B(3, 3), B(4, 3)],
      markers: [{ x: 5, y: 3 }],
    },
  },
  {
    name: "活三",
    en: "OPEN THREE",
    desc: "两端开阔的三连，再走一手即成活四。它是进攻的发动机，「逢活三，必有一应」。",
    threat: 58,
    threatLabel: "进攻引擎",
    tone: "ink",
    spec: {
      cells: 7,
      stones: [B(2, 3), B(3, 3), B(4, 3)],
      markers: [
        { x: 1, y: 3 },
        { x: 5, y: 3 },
      ],
    },
  },
  {
    name: "眠三",
    en: "SLEEP THREE",
    desc: "一端被堵的三连，只能冲出「冲四」。眠三是潜在的弹药，常在中盘被唤醒参战。",
    threat: 26,
    threatLabel: "潜在弹药",
    tone: "wood",
    spec: {
      cells: 7,
      stones: [B(2, 3), B(3, 3), B(4, 3), W(5, 3)],
      markers: [{ x: 1, y: 3 }],
    },
  },
  {
    name: "活二",
    en: "OPEN TWO",
    desc: "两头通透的二连，是棋局的种子。高手布局，争的就是这些看似不起眼的活二。",
    threat: 12,
    threatLabel: "布局种子",
    tone: "ink",
    spec: {
      cells: 7,
      stones: [B(3, 3), B(4, 3)],
      markers: [
        { x: 2, y: 3 },
        { x: 5, y: 3 },
      ],
    },
  },
];

export interface ForbidItem {
  name: string;
  en: string;
  desc: string;
  spec: MiniSpec;
}

export const forbids: ForbidItem[] = [
  {
    name: "三三禁手",
    en: "3×3",
    desc: "一子落下同时形成两个活三。黑方禁止，白方不受限。",
    spec: {
      cells: 7,
      stones: [B(2, 3), B(4, 3), B(3, 2), B(3, 4)],
      forbid: { x: 3, y: 3 },
    },
  },
  {
    name: "四四禁手",
    en: "4×4",
    desc: "一子落下同时形成两个四（含活四与冲四）。双四虽强，黑亦为禁。",
    spec: {
      cells: 7,
      stones: [B(1, 3), B(2, 3), B(4, 3), B(3, 1), B(3, 2), B(3, 4)],
      forbid: { x: 3, y: 3 },
    },
  },
  {
    name: "长连禁手",
    en: "OVERLINE",
    desc: "连成六子或以上。自由规则中长连亦算胜，连珠规则中黑方长连判负。",
    spec: {
      cells: 8,
      stones: [B(1, 3), B(2, 3), B(3, 3), B(4, 3), B(5, 3), B(6, 3)],
      forbid: { x: 3, y: 3 },
    },
  },
];

export interface RuleItem {
  no: string;
  title: string;
  desc: string;
  icon: "grid" | "stones" | "five" | "ban";
}

export const rules: RuleItem[] = [
  {
    no: "壹",
    title: "十五路盘 · 落子交叉点",
    desc: "标准棋盘为纵横各十五道线，共二百二十五个交叉点。棋子下在线与线的交点上，而非方格之内——这是它与井字棋一类游戏的根本分别。",
    icon: "grid",
  },
  {
    no: "贰",
    title: "黑先白后 · 一次一子",
    desc: "黑方执先，双方轮流各下一子，落子生根、不许悔动。先手之利巨大，故竞技规则另设开局限制与禁手以平衡胜负。",
    icon: "stones",
  },
  {
    no: "叁",
    title: "横竖斜 · 连五为胜",
    desc: "无论横向、纵向或斜向，先连成连续五子者立即获胜。若二百二十五点尽数下满仍无五连，则判和棋。",
    icon: "five",
  },
  {
    no: "肆",
    title: "黑有禁手 · 白棋无禁",
    desc: "连珠规则中，黑方禁下三三、四四与长连，触禁即负；白棋没有任何禁手，反可利用禁手「逼禁」取胜。",
    icon: "ban",
  },
];

export interface HistoryItem {
  era: string;
  year: string;
  title: string;
  desc: string;
  stone: 1 | 2;
}

export const history: HistoryItem[] = [
  {
    era: "上古",
    year: "传说时代",
    title: "棋戏同源",
    desc: "相传尧造围棋以教丹朱。五子棋规则至简——连五即胜，被认为与围棋同源共生，是先民最早的棋戏雏形之一。",
    stone: 1,
  },
  {
    era: "两汉",
    year: "约公元前2世纪",
    title: "格五见史",
    desc: "《汉书》载「格五」之戏，行棋相格、以连成势，被视为五子棋见于正史的最早踪迹，宫廷与民间皆有流传。",
    stone: 2,
  },
  {
    era: "唐宋以降",
    year: "公元7—19世纪",
    title: "民间连五",
    desc: "无专设棋具，借围棋盘与棋子即可对局，民间唤作「连五子」「五子连」，随商贸与遣使东传日本、朝鲜半岛。",
    stone: 1,
  },
  {
    era: "明治",
    year: "1899",
    title: "定名立规",
    desc: "日本正式定名「五目並べ」（Gomoku Narabe），随后发展出带禁手体系的「連珠」（Renju），竞技化自此启程。",
    stone: 2,
  },
  {
    era: "现代",
    year: "1988",
    title: "国际联盟",
    desc: "国际连珠联盟（RIF）于斯德哥尔摩创立，次年举办首届世界锦标赛，五子棋成为有统一规则的国际智力运动。",
    stone: 1,
  },
  {
    era: "计算机时代",
    year: "1993",
    title: "黑棋必胜",
    desc: "荷兰学者 Allis 以计算机证明：十五路自由规则下先手黑棋存在必胜策略。此后「三手交换」「五手两打」等平衡规则应运而生。",
    stone: 2,
  },
  {
    era: "当下",
    year: "2010s 至今",
    title: "人机共进",
    desc: "弈心（Yixin）等引擎棋力早已超越人类顶尖棋手；而五子棋因门槛低、变化深，仍是世界上最流行的入门棋类之一。",
    stone: 1,
  },
];

export interface TipItem {
  num: string;
  title: string;
  desc: string;
}

export const tips: TipItem[] = [
  {
    num: "壹",
    title: "开局抢占天元",
    desc: "首着落于棋盘中心 H8，辐射八方、效率最高。竞技开局多以天元起步，花月、浦月皆为经典必胜开局之名。",
  },
  {
    num: "贰",
    title: "活三冲四，先手连环",
    desc: "活三迫使对方挡一头，冲四更是绝对先手。进攻的要义不在一子之凶，而在让每一手都逼着对方应答，把先手串成链。",
  },
  {
    num: "叁",
    title: "一子双杀，四三为王",
    desc: "最高效的取胜方式是「双杀」：一子同时做出两个胜点（如冲四兼活三）。对手一手棋只能挡一处，另一处即成五。",
  },
  {
    num: "肆",
    title: "防守要防活二活三",
    desc: "等对方冲出活四再挡为时已晚。真正的好防守，是在对方活二、活三成形之前抢先卡位，并让自己的防守之子同时带有反击余味。",
  },
  {
    num: "伍",
    title: "记谱复盘，日拱一卒",
    desc: "以「列字母 + 行数字」（如 H8、I9）记录每一手，赛后复盘胜负关键处。棋力不在多下，而在每一局都留下可复盘的痕迹。",
  },
];

export interface GlossItem {
  term: string;
  def: string;
}

export const glossary: GlossItem[] = [
  { term: "天元", def: "棋盘正中心一点，十五路盘即 H8。" },
  { term: "连珠", def: "带禁手与开局制度的竞技五子棋，日文作 Renju。" },
  { term: "三手交换", def: "黑下三手后，白方有权选择交换执黑，抑制黑开局优势。" },
  { term: "五手两打", def: "黑第五手须提供两个候选点，由白方择一留下。" },
  { term: "花月 / 浦月", def: "两种经典开局定式，自由规则下已被证明黑必胜。" },
  { term: "逼禁", def: "白棋利用黑方禁手，迫使黑棋不得不下出禁手点而取胜。" },
];

export const marqueeTerms: string[] = [
  "连五为胜",
  "天元开局",
  "活三",
  "冲四",
  "活四无解",
  "一子双杀",
  "三三禁手",
  "四四禁手",
  "长连",
  "花月",
  "浦月",
  "三手交换",
  "五手两打",
  "落子无悔",
  "观棋不语",
];
