import { card, type Card } from "../domain/poker";

export type Deal = {
  playerA?: Card[];
  playerB?: Card[];
  board?: Card[];
};

type ExerciseBase = {
  id: string;
  title: string;
  explanation: string;
  task: string;
  deal?: Deal;
};

export type ChoiceExercise = ExerciseBase & {
  kind: "choice";
  handExamples?: { label: string; cards: Card[] }[];
  options: { id: string; label: string }[];
  answer: string;
  correctExplanation: string;
  incorrectExplanation: string;
  showBestFive?: boolean;
};

export type CardSelectExercise = ExerciseBase & {
  kind: "card-select";
  cards?: Card[];
  holeCards?: Card[];
  boardCards?: Card[];
  answerIds: string[];
  correctExplanation: string;
};

export type SequenceExercise = ExerciseBase & {
  kind: "sequence";
  items: { id: string; label: string }[];
  answer: string[];
  correctExplanation: string;
};

export type SpecialExercise = ExerciseBase & {
  kind: "special";
  special:
    | "hole-cards"
    | "community-streets"
    | "table-parts"
    | "hand-groups"
    | "showdown"
    | "street-advance"
    | "call-action"
    | "action-glossary";
};

export type Exercise = ChoiceExercise | CardSelectExercise | SequenceExercise | SpecialExercise;

export type Chapter = {
  id: number;
  name: string;
  minutes: number;
  summary: string;
  exercises: Exercise[];
};

export const handGroups = [
  {
    label: "基础牌型",
    hands: [
      {
        rank: 1,
        name: "高牌",
        rule: "没有对子、顺子或同花",
        cards: [card("A", "♠"), card("J", "♦"), card("8", "♣"), card("5", "♥"), card("2", "♠")],
      },
      {
        rank: 2,
        name: "一对",
        rule: "两张相同点数",
        cards: [card("7", "♠"), card("7", "♥"), card("A", "♦"), card("K", "♣"), card("2", "♠")],
      },
      {
        rank: 3,
        name: "两对",
        rule: "两组不同点数的对子",
        cards: [card("J", "♠"), card("J", "♦"), card("4", "♣"), card("4", "♥"), card("9", "♠")],
      },
      {
        rank: 4,
        name: "三条",
        rule: "三张相同点数",
        cards: [card("8", "♠"), card("8", "♥"), card("8", "♦"), card("K", "♣"), card("2", "♥")],
      },
    ],
  },
  {
    label: "连续与组合",
    hands: [
      {
        rank: 5,
        name: "顺子",
        rule: "五张点数连续",
        cards: [card("9", "♠"), card("8", "♥"), card("7", "♦"), card("6", "♣"), card("5", "♠")],
      },
      {
        rank: 6,
        name: "同花",
        rule: "五张花色相同",
        cards: [card("A", "♥"), card("J", "♥"), card("8", "♥"), card("5", "♥"), card("2", "♥")],
      },
      {
        rank: 7,
        name: "葫芦",
        rule: "三条加一对",
        cards: [card("Q", "♠"), card("Q", "♥"), card("Q", "♦"), card("6", "♣"), card("6", "♥")],
      },
    ],
  },
  {
    label: "顶级牌型",
    hands: [
      {
        rank: 8,
        name: "四条",
        rule: "四张相同点数",
        cards: [card("9", "♠"), card("9", "♥"), card("9", "♦"), card("9", "♣"), card("A", "♠")],
      },
      {
        rank: 9,
        name: "同花顺",
        rule: "同花色的五张连续牌",
        cards: [card("9", "♣"), card("8", "♣"), card("7", "♣"), card("6", "♣"), card("5", "♣")],
      },
      {
        rank: 10,
        name: "皇家同花顺",
        rule: "同花色 A-K-Q-J-10",
        cards: [card("A", "♠"), card("K", "♠"), card("Q", "♠"), card("J", "♠"), card("10", "♠")],
      },
    ],
  },
] as const;

export const actionGlossary = [
  {
    id: "fold",
    name: "Fold · 弃牌",
    meaning: "放弃本手牌；任何轮到你行动时都合法。",
    effect: "你已弃牌，底池 150 归对手。",
    table: { opponent: "已下注 50", pot: 150, invested: 0, chips: 0, stack: 500, folded: true },
  },
  {
    id: "check",
    name: "Check · 过牌",
    meaning: "不投入筹码继续；仅当前无人下注时合法。",
    effect: "你过牌，行动交给对手。",
    table: { opponent: "无人下注", pot: 100, invested: 0, chips: 0, stack: 500, folded: false },
  },
  {
    id: "call",
    name: "Call · 跟注",
    meaning: "补齐到当前最高下注；面对下注且筹码足够时合法。",
    effect: "你跟注 50，当前底池 200。",
    table: { opponent: "已下注 50", pot: 200, invested: 50, chips: 1, stack: 450, folded: false },
  },
  {
    id: "raise",
    name: "Raise · 加注",
    meaning: "跟齐并提高下注；需满足最小加注和筹码条件。",
    effect: "你加注到 150，等待对手回应。",
    table: { opponent: "已下注 50", pot: 300, invested: 150, chips: 3, stack: 350, folded: false },
  },
  {
    id: "all-in",
    name: "All-in · 全押",
    meaning: "投入全部剩余筹码；筹码不足跟注时也可全押。",
    effect: "你已全押，等待对手回应；底池尚未结算。",
    table: { opponent: "已下注 50", pot: 650, invested: 500, chips: 5, stack: 0, folded: false },
  },
] as const;

const showdownBoard = [
  card("Q", "♠"),
  card("J", "♦"),
  card("10", "♣"),
  card("9", "♦"),
  card("2", "♣"),
];

const sceneOneHoleCards = [card("A", "♥"), card("K", "♣")];
const sceneOneBoard = [
  card("7", "♠"),
  card("J", "♥"),
  card("4", "♣"),
  card("Q", "♦"),
  card("2", "♠"),
];

export const chapters: Chapter[] = [
  {
    id: 1,
    name: "认识牌桌",
    minutes: 2,
    summary: "你已经认识底牌、公共牌、底池和庄家标记，也知道最终要从七张牌中选出最强五张。",
    exercises: [
      {
        id: "1-1",
        kind: "special",
        special: "hole-cards",
        title: "找到你的两张底牌",
        explanation: "每位玩家会得到两张底牌。只有你能看到自己的底牌。",
        task: "点击你的两张底牌。",
        deal: { playerA: sceneOneHoleCards },
      },
      {
        id: "1-2",
        kind: "special",
        special: "community-streets",
        title: "发出并识别公共牌",
        explanation: "翻牌发三张，转牌和河牌各发一张。所有玩家都可以使用公共牌。",
        task: "依次发牌，再点击全部五张公共牌。",
        deal: {
          playerA: sceneOneHoleCards,
          board: sceneOneBoard,
        },
      },
      {
        id: "1-3",
        kind: "special",
        special: "table-parts",
        title: "找到底池和庄家标记",
        explanation: "底池保存本手牌已投入的筹码。Button 标记庄家位置。",
        task: "依次点击底池和 Button，再查看七选五总结。",
        deal: { playerA: sceneOneHoleCards, board: sceneOneBoard },
      },
    ],
  },
  {
    id: 2,
    name: "认识牌型",
    minutes: 5,
    summary: "你已见过从高牌到皇家同花顺的十种牌型，并能把牌面和名称对应起来。",
    exercises: [
      {
        id: "2-1",
        kind: "special",
        special: "hand-groups",
        title: "分组认识十种牌型",
        explanation: "先看常见牌型，再看组合牌型和顶级牌型。牌型只看五张牌。",
        task: "依次查看三组牌型。",
      },
      {
        id: "2-2",
        kind: "choice",
        title: "牌面对应哪个名称？",
        explanation: "两张相同点数的牌组成一对，其余牌用于比较踢脚。",
        task: "选择这五张牌的牌型名称。",
        deal: {
          board: [card("7", "♠"), card("7", "♥"), card("A", "♦"), card("K", "♣"), card("2", "♠")],
        },
        options: [
          { id: "pair", label: "一对" },
          { id: "two-pair", label: "两对" },
          { id: "trips", label: "三条" },
        ],
        answer: "pair",
        correctExplanation: "两张 7 组成一对，A、K、2 是三张踢脚。",
        incorrectExplanation: "先数相同点数：这里只出现两张 7，没有第二组对子。",
      } as ChoiceExercise,
      {
        id: "2-3",
        kind: "choice",
        title: "哪个牌型更大？",
        explanation: "不同牌型先比较等级，不比较其中单张牌的点数。",
        task: "同花和葫芦相比，哪个更大？",
        handExamples: [
          {
            label: "同花",
            cards: [card("A", "♥"), card("J", "♥"), card("8", "♥"), card("5", "♥"), card("2", "♥")],
          },
          {
            label: "葫芦",
            cards: [card("Q", "♠"), card("Q", "♥"), card("Q", "♦"), card("6", "♣"), card("6", "♥")],
          },
        ],
        options: [
          { id: "flush", label: "同花" },
          { id: "full-house", label: "葫芦" },
          { id: "tie", label: "一样大" },
        ],
        answer: "full-house",
        correctExplanation: "葫芦由三条加一对组成，牌型等级高于同花。",
        incorrectExplanation: "牌型顺序中，葫芦排在同花之后、四条之前，所以葫芦更大。",
      },
      {
        id: "2-4",
        kind: "card-select",
        title: "选出目标顺子",
        explanation: "顺子由五张点数连续的牌组成，花色可以不同。",
        task: "从七张牌中选出 A-K-Q-J-10。",
        cards: [
          card("A", "♠"),
          card("K", "♦"),
          card("Q", "♣"),
          card("J", "♥"),
          card("10", "♠"),
          card("3", "♦"),
          card("2", "♣"),
        ],
        answerIds: ["A♠", "K♦", "Q♣", "J♥", "10♠"],
        correctExplanation: "A-K-Q-J-10 五张点数连续，组成 A 高顺子。",
      },
    ],
  },
  {
    id: 3,
    name: "比较牌型",
    minutes: 4,
    summary: "你会比较牌型等级、踢脚、两对与顺子，也知道花色没有大小、公共牌可能造成平局。",
    exercises: [
      {
        id: "3-1",
        kind: "special",
        special: "showdown",
        title: "谁赢得底池？",
        explanation: "比较双方用七张可用牌组成的最强五张牌。",
        task: "选择玩家 A、玩家 B 或平局。",
        deal: {
          playerA: [card("A", "♠"), card("K", "♠")],
          playerB: [card("9", "♥"), card("9", "♣")],
          board: showdownBoard,
        },
      },
      {
        id: "3-2",
        kind: "choice",
        title: "一对相同时比较踢脚",
        explanation: "双方都有一对 K，先比较未组成对子中最大的牌。",
        task: "谁的最佳五张更大？",
        deal: {
          playerA: [card("A", "♣"), card("K", "♥")],
          playerB: [card("Q", "♣"), card("K", "♦")],
          board: [card("K", "♠"), card("8", "♦"), card("5", "♣"), card("2", "♥"), card("3", "♣")],
        },
        options: [
          { id: "A", label: "玩家 A" },
          { id: "B", label: "玩家 B" },
          { id: "tie", label: "平局" },
        ],
        answer: "A",
        correctExplanation: "双方都是一对 K；玩家 A 的 A 踢脚大于玩家 B 的 Q 踢脚。",
        incorrectExplanation: "对子相同后要比较踢脚：A 大于 Q，所以玩家 A 获胜。",
        showBestFive: true,
      },
      {
        id: "3-3",
        kind: "choice",
        title: "两对先比较较大的对子",
        explanation: "两对先比最高的一对，再比第二对，最后才比踢脚。",
        task: "谁的两对更大？",
        deal: {
          playerA: [card("A", "♥"), card("K", "♦")],
          playerB: [card("A", "♦"), card("7", "♣")],
          board: [card("A", "♠"), card("K", "♣"), card("7", "♦"), card("2", "♥"), card("3", "♣")],
        },
        options: [
          { id: "A", label: "玩家 A" },
          { id: "B", label: "玩家 B" },
          { id: "tie", label: "平局" },
        ],
        answer: "A",
        correctExplanation: "双方最高对都是 A；玩家 A 的第二对 K 大于玩家 B 的第二对 7。",
        incorrectExplanation: "先比较两对中的高对 A，再比较低对：K 大于 7。",
        showBestFive: true,
      },
      {
        id: "3-4",
        kind: "choice",
        title: "A 也可以当作 1",
        explanation: "A 通常最大，但也能和 2、3、4、5 组成最小顺子。",
        task: "A-2-3-4-5 是什么？",
        deal: {
          board: [card("A", "♠"), card("2", "♥"), card("3", "♦"), card("4", "♣"), card("5", "♠")],
        },
        options: [
          { id: "straight", label: "5 高顺子" },
          { id: "high", label: "A 高牌" },
          { id: "invalid", label: "不能组成牌型" },
        ],
        answer: "straight",
        correctExplanation: "这里 A 当作 1，A-2-3-4-5 是 5 高顺子。",
        incorrectExplanation: "A 可以处在 2 的前面，因此这五张牌点数连续。",
      },
      {
        id: "3-5",
        kind: "choice",
        title: "同花不比较花色",
        explanation: "花色本身没有大小。如果最强五张都是公共牌，结果就是平局。",
        task: "公共牌已经组成 A 高同花，谁赢？",
        deal: {
          playerA: [card("2", "♣"), card("3", "♦")],
          playerB: [card("4", "♥"), card("5", "♣")],
          board: [card("A", "♠"), card("K", "♠"), card("Q", "♠"), card("J", "♠"), card("9", "♠")],
        },
        options: [
          { id: "A", label: "玩家 A" },
          { id: "B", label: "玩家 B" },
          { id: "tie", label: "平局" },
        ],
        answer: "tie",
        correctExplanation: "双方都使用五张公共牌组成同一个 A 高同花，因此平分底池。",
        incorrectExplanation: "黑桃不会胜过其他花色；双方最强五张完全相同，所以平局。",
        showBestFive: true,
      },
    ],
  },
  {
    id: 4,
    name: "牌局流程",
    minutes: 3,
    summary: "你已掌握翻牌前、翻牌、转牌、河牌和摊牌的顺序，以及各阶段公共牌数量。",
    exercises: [
      {
        id: "4-1",
        kind: "special",
        special: "street-advance",
        title: "推进一手牌局",
        explanation: "翻牌前没有公共牌；翻牌三张，转牌和河牌各一张，最后摊牌。",
        task: "点击继续，依次推进到摊牌。",
        deal: {
          board: [card("8", "♠"), card("K", "♥"), card("3", "♦"), card("J", "♣"), card("A", "♦")],
        },
      },
      {
        id: "4-2",
        kind: "sequence",
        title: "排列牌局阶段",
        explanation: "不用拖拽，按发生顺序依次选择阶段。",
        task: "从第一阶段开始依次点击。",
        items: [
          { id: "river", label: "河牌" },
          { id: "preflop", label: "翻牌前" },
          { id: "showdown", label: "摊牌" },
          { id: "flop", label: "翻牌" },
          { id: "turn", label: "转牌" },
        ],
        answer: ["preflop", "flop", "turn", "river", "showdown"],
        correctExplanation: "正确顺序是翻牌前、翻牌、转牌、河牌、摊牌。",
      },
      {
        id: "4-3",
        kind: "choice",
        title: "根据公共牌判断阶段",
        explanation: "三张公共牌是翻牌，第四张是转牌，第五张是河牌。",
        task: "桌面有四张公共牌，现在是什么阶段？",
        deal: { board: [card("8", "♠"), card("K", "♥"), card("3", "♦"), card("J", "♣")] },
        options: [
          { id: "flop", label: "翻牌" },
          { id: "turn", label: "转牌" },
          { id: "river", label: "河牌" },
        ],
        answer: "turn",
        correctExplanation: "第四张公共牌叫转牌，所以现在是转牌阶段。",
        incorrectExplanation: "数一数公共牌：三张之后新增的第四张就是转牌。",
      },
    ],
  },
  {
    id: 5,
    name: "玩家行动",
    minutes: 4,
    summary: "你会区分弃牌、过牌、跟注、加注和全押，也能判断面对下注时哪些行动合法。",
    exercises: [
      {
        id: "5-1",
        kind: "special",
        special: "call-action",
        title: "面对下注选择行动",
        explanation: "对手下注了 50。你想继续游戏，但不想增加下注额。",
        task: "选择符合目标的操作。",
      },
      {
        id: "5-2",
        kind: "choice",
        title: "无人下注时可以过牌",
        explanation: "本轮没人下注时，Check 不投入筹码并把行动交给下一位。",
        task: "你想继续但不下注，应选什么？",
        options: [
          { id: "fold", label: "Fold" },
          { id: "check", label: "Check" },
          { id: "call", label: "Call" },
        ],
        answer: "check",
        correctExplanation: "无人下注时可以 Check，继续留在牌局且不投入筹码。",
        incorrectExplanation: "Call 用于跟上已有下注；当前无人下注，所以应 Check。",
      },
      {
        id: "5-3",
        kind: "special",
        special: "action-glossary",
        title: "五种行动速查",
        explanation: "行动是否合法取决于当前下注与剩余筹码。先理解含义，再判断条件。",
        task: "依次查看 Fold、Check、Call、Raise、All-in。",
      },
    ],
  },
  {
    id: 6,
    name: "盲注与行动顺序",
    minutes: 3,
    summary: "你已认识 Button、SB 和 BB，并知道翻牌前后行动起点与一轮下注结束条件。",
    exercises: [
      {
        id: "6-1",
        kind: "choice",
        title: "Button、SB 与 BB",
        explanation: "Button 表示庄家位；顺时针下一位是 SB，再下一位是 BB。",
        task: "Button 左侧第一位是什么？",
        options: [
          { id: "button", label: "Button" },
          { id: "sb", label: "Small Blind" },
          { id: "bb", label: "Big Blind" },
        ],
        answer: "sb",
        correctExplanation: "Button 顺时针下一位先放 Small Blind，再下一位放 Big Blind。",
        incorrectExplanation: "从 Button 顺时针数第一位是 Small Blind。",
      },
      {
        id: "6-2",
        kind: "choice",
        title: "翻牌前谁先行动？",
        explanation: "盲注已经强制投入，翻牌前从 Big Blind 左侧第一位开始。",
        task: "选择翻牌前行动起点。",
        options: [
          { id: "button", label: "Button" },
          { id: "left-bb", label: "BB 左侧玩家" },
          { id: "sb", label: "Small Blind" },
        ],
        answer: "left-bb",
        correctExplanation: "翻牌前由 Big Blind 左侧仍在局中的第一位玩家先行动。",
        incorrectExplanation: "Button 通常不是翻牌前第一个行动；起点在 Big Blind 左侧。",
      },
      {
        id: "6-3",
        kind: "choice",
        title: "翻牌后谁先行动？",
        explanation: "翻牌后不再从 BB 左侧开始，而从 Button 左侧仍在局中的玩家开始。",
        task: "选择翻牌后的行动起点。",
        options: [
          { id: "left-button", label: "Button 左侧玩家" },
          { id: "button", label: "Button" },
          { id: "bb", label: "Big Blind" },
        ],
        answer: "left-button",
        correctExplanation: "翻牌后的每轮下注都从 Button 左侧仍在局中的第一位开始。",
        incorrectExplanation: "Button 通常较后行动；先从它左侧仍在局中的玩家开始。",
      },
      {
        id: "6-4",
        kind: "choice",
        title: "一轮下注何时结束？",
        explanation: "仍能行动的玩家都要有机会跟齐；其他玩家可以已经弃牌或全押。",
        task: "哪个条件表示本轮结束？",
        options: [
          { id: "one-action", label: "有人行动一次" },
          { id: "equal", label: "仍能行动者已跟齐；其他人已弃牌或全押" },
          { id: "button", label: "轮到 Button" },
        ],
        answer: "equal",
        correctExplanation: "仍能继续行动的玩家都已跟齐，其他玩家已经弃牌或全押时，本轮结束。",
        incorrectExplanation: "不能只看某一位玩家；要确认仍能行动者都已跟齐，其他人已弃牌或全押。",
      },
    ],
  },
  {
    id: 7,
    name: "最佳五张牌",
    minutes: 3,
    summary: "你已练习使用两张、一张或零张底牌组成最佳五张，知道德州扑克牌型永远恰好五张。",
    exercises: [
      {
        id: "7-1",
        kind: "card-select",
        title: "使用两张底牌",
        explanation: "底牌和公共牌没有固定使用数量，只选择能组成最强牌型的五张。",
        task: "选出 A-A-A-K-K 葫芦。",
        holeCards: [card("A", "♠"), card("A", "♥")],
        boardCards: [
          card("A", "♦"),
          card("K", "♣"),
          card("K", "♦"),
          card("2", "♠"),
          card("3", "♣"),
        ],
        answerIds: ["A♠", "A♥", "A♦", "K♣", "K♦"],
        correctExplanation: "两张 A 底牌与公共牌 A、K、K 组成 A 带 K 的葫芦。",
      },
      {
        id: "7-2",
        kind: "card-select",
        title: "只使用一张底牌",
        explanation: "只用一张底牌也完全合法，关键是选出最强五张。",
        task: "选出 A-K-Q-J-10 顺子。",
        holeCards: [card("A", "♠"), card("2", "♥")],
        boardCards: [
          card("K", "♣"),
          card("Q", "♦"),
          card("J", "♠"),
          card("10", "♣"),
          card("3", "♦"),
        ],
        answerIds: ["A♠", "K♣", "Q♦", "J♠", "10♣"],
        correctExplanation: "只使用 A♠ 一张底牌，加上四张公共牌组成 A 高顺子。",
      },
      {
        id: "7-3",
        kind: "card-select",
        title: "完全使用公共牌",
        explanation: "公共牌本身已经是最强五张时，可以完全不使用底牌。",
        task: "选出桌面的 A-K-Q-J-10 顺子。",
        holeCards: [card("2", "♠"), card("3", "♥")],
        boardCards: [
          card("A", "♣"),
          card("K", "♦"),
          card("Q", "♠"),
          card("J", "♥"),
          card("10", "♣"),
        ],
        answerIds: ["A♣", "K♦", "Q♠", "J♥", "10♣"],
        correctExplanation: "五张公共牌已经组成 A 高顺子，两张底牌都不需要使用。",
      },
    ],
  },
];

export const chapterEight = {
  id: 8,
  name: "引导实战",
  minutes: 6,
  summary:
    "你已完成三手提示逐步减少的确定性牌局，会根据当前下注选择合法行动并读懂筹码、底池和摊牌变化。",
} as const;

export const allChapterCards = [...chapters, { ...chapterEight, exercises: [] }];
