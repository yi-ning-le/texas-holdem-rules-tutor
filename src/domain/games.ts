import { getLegalActions, type AnswerResult, type PokerAction } from "./actions";
import { card, compareHands, findBestFive, type Card, type EvaluatedHand } from "./poker";

export type HintLevel = "full" | "reduced" | "minimal";
export type Street = "翻牌前" | "翻牌" | "转牌" | "河牌" | "摊牌";

export type TableSnapshot = {
  street: Street;
  boardCount: number;
  pot: number;
  heroStack: number;
  opponentStack: number;
  toCall: number;
  actor: "你" | "对手";
};

export type PokerDecision = {
  id: string;
  title: string;
  goal: string;
  fact: string;
  expected: PokerAction;
  snapshot: TableSnapshot;
  success: string;
  nextPot: number;
  nextHeroStack: number;
};

export type GuidedHand = {
  id: string;
  title: string;
  hintLevel: HintLevel;
  holeCards: Card[];
  opponentCards: Card[];
  board: Card[];
  decisions: PokerDecision[];
  help: string;
  result: string;
};

export type DecisionFeedback = AnswerResult & {
  restartRequired?: boolean;
};

const foldHandBoard = [
  card("A", "♠"),
  card("K", "♥"),
  card("9", "♣"),
  card("4", "♦"),
  card("3", "♠"),
];
const checkCallBoard = [
  card("J", "♠"),
  card("4", "♦"),
  card("2", "♥"),
  card("10", "♣"),
  card("3", "♠"),
];
const strongBoard = [
  card("A", "♦"),
  card("Q", "♥"),
  card("6", "♣"),
  card("Q", "♣"),
  card("2", "♠"),
];

export const guidedHands: GuidedHand[] = [
  {
    id: "guided-fold",
    title: "第 1 手 · 及时弃牌",
    hintLevel: "full",
    holeCards: [card("7", "♣"), card("2", "♦")],
    opponentCards: [card("A", "♣"), card("J", "♦")],
    board: foldHandBoard,
    help: "你只有 7 高，公共牌也没有形成对子或听牌。面对下注时可以 Fold，不能 Check。",
    result: "你及时弃牌，只损失此前投入的 50 筹码。",
    decisions: [
      {
        id: "fold-facing-bet",
        title: "面对下注保护筹码",
        goal: "这手牌很弱，选择符合本手目标的行动。",
        fact: "对手下注 50；你需要投入 50 才能继续。",
        expected: "fold",
        snapshot: {
          street: "翻牌",
          boardCount: 3,
          pot: 150,
          heroStack: 450,
          opponentStack: 400,
          toCall: 50,
          actor: "你",
        },
        success: "Fold 合法且符合目标。你不再投入筹码，本手结束，底池由对手获得。",
        nextPot: 150,
        nextHeroStack: 450,
      },
    ],
  },
  {
    id: "guided-check-call",
    title: "第 2 手 · 先过牌再跟注",
    hintLevel: "reduced",
    holeCards: [card("Q", "♣"), card("J", "♣")],
    opponentCards: [card("10", "♥"), card("9", "♦")],
    board: checkCallBoard,
    help: "无人下注时 Check 不花筹码；对手随后下注 40，Call 需要补 40。",
    result: "河牌双方过牌，你的一对 J 赢得 140 底池。",
    decisions: [
      {
        id: "check-when-unopened",
        title: "无人下注时继续",
        goal: "不投入额外筹码，把行动交给对手。",
        fact: "翻牌圈当前无人下注，你面对的金额是 0。",
        expected: "check",
        snapshot: {
          street: "翻牌",
          boardCount: 3,
          pot: 60,
          heroStack: 470,
          opponentStack: 470,
          toCall: 0,
          actor: "你",
        },
        success: "Check 合法且不投入筹码：底池仍为 60，你的筹码仍为 470。随后发出转牌。",
        nextPot: 60,
        nextHeroStack: 470,
      },
      {
        id: "call-turn-bet",
        title: "面对下注继续",
        goal: "补齐对手下注，继续看到河牌。",
        fact: "对手在转牌下注 40；底池已从 60 变为 100。",
        expected: "call",
        snapshot: {
          street: "转牌",
          boardCount: 4,
          pot: 100,
          heroStack: 470,
          opponentStack: 430,
          toCall: 40,
          actor: "你",
        },
        success: "Call 40 后，你的筹码从 470 变为 430，底池从 100 变为 140。河牌双方过牌。",
        nextPot: 140,
        nextHeroStack: 430,
      },
    ],
  },
  {
    id: "guided-showdown",
    title: "第 3 手 · 强牌到摊牌",
    hintLevel: "minimal",
    holeCards: [card("A", "♠"), card("Q", "♠")],
    opponentCards: [card("Q", "♦"), card("6", "♦")],
    board: strongBoard,
    help: "你的最佳五张是 Q-Q-Q-A-A 葫芦。面对河牌下注不能 Check；Call 可以进入摊牌。",
    result: "你的 Q 带 A 葫芦胜过对手 Q 带 6 葫芦，赢得 240 底池。",
    decisions: [
      {
        id: "call-river-with-full-house",
        title: "完成最后一个决定",
        goal: "完成合法行动并进入摊牌。",
        fact: "河牌已发出，对手下注 60；当前轮到你。",
        expected: "call",
        snapshot: {
          street: "河牌",
          boardCount: 5,
          pot: 180,
          heroStack: 440,
          opponentStack: 380,
          toCall: 60,
          actor: "你",
        },
        success: "Call 60 后，你的筹码变为 380，底池变为 240，双方进入摊牌。",
        nextPot: 240,
        nextHeroStack: 380,
      },
    ],
  },
];

export const graduationGame = {
  holeCards: [card("A", "♣"), card("J", "♣")],
  opponentCards: [card("K", "♥"), card("K", "♦")],
  board: [card("J", "♦"), card("8", "♣"), card("2", "♠"), card("5", "♥"), card("3", "♦")],
  decisions: [
    {
      id: "graduation-preflop-call",
      title: "翻牌前面对加注",
      goal: "完成一个合法、可继续到摊牌的行动。",
      fact: "对手加注后，底池为 80；你需要补 40。",
      expected: "call",
      snapshot: {
        street: "翻牌前",
        boardCount: 0,
        pot: 80,
        heroStack: 480,
        opponentStack: 440,
        toCall: 40,
        actor: "你",
      },
      success: "Call 40 合法：你的筹码变为 440，底池变为 120，进入翻牌。",
      nextPot: 120,
      nextHeroStack: 440,
    },
    {
      id: "graduation-flop-call",
      title: "翻牌面对持续下注",
      goal: "完成第二个合法下注决定并进入摊牌。",
      fact: "对手在翻牌下注 50；底池已变为 170。",
      expected: "call",
      snapshot: {
        street: "翻牌",
        boardCount: 3,
        pot: 170,
        heroStack: 440,
        opponentStack: 390,
        toCall: 50,
        actor: "你",
      },
      success: "Call 50 合法：你的筹码变为 390，底池变为 220。转牌与河牌过牌，进入摊牌。",
      nextPot: 220,
      nextHeroStack: 390,
    },
  ] satisfies PokerDecision[],
  help: "面对下注不能 Check。Fold 合法，但会结束本手；本次结业目标要求完成合法流程直到摊牌。",
} as const;

function offTargetExplanation(action: PokerAction, expected: PokerAction): string {
  if (action === "fold") return "Fold 在规则上合法，但会立即结束本手，不符合继续完成本手目标。";
  if (action === "all-in") return "All-in 在规则上合法，但本场景不需要投入全部筹码。";
  if (action === "raise") return "Raise 在规则上合法，但会提高下注额，不符合当前固定练习目标。";
  if (action === "call") return "Call 在规则上合法，但当前目标不是跟注。";
  return `Check 在规则上合法，但本步目标是 ${expected}。`;
}

export function resolveDecision(
  decision: PokerDecision,
  action: PokerAction,
  requireShowdown = false,
): DecisionFeedback {
  if (
    !getLegalActions({
      pot: decision.snapshot.pot,
      stack: decision.snapshot.heroStack,
      toCall: decision.snapshot.toCall,
    }).includes(action)
  ) {
    return {
      kind: "illegal",
      explanation:
        decision.snapshot.toCall > 0
          ? `对手已经下注 ${decision.snapshot.toCall}，当前不能 Check。`
          : "当前无人下注，不能 Call；可以 Check 或选择其他合法行动。",
    };
  }

  if (action === decision.expected) {
    return {
      kind: "correct",
      explanation: decision.success,
      nextPot: decision.nextPot,
      nextStack: decision.nextHeroStack,
    };
  }

  return {
    kind: "legal-but-off-target",
    explanation: offTargetExplanation(action, decision.expected),
    restartRequired: requireShowdown && action === "fold",
  };
}

export function guidedShowdown(handIndex: number): {
  hero: EvaluatedHand;
  opponent: EvaluatedHand;
  result: -1 | 0 | 1;
} {
  const hand = guidedHands[handIndex]!;
  const hero = findBestFive([...hand.holeCards, ...hand.board]);
  const opponent = findBestFive([...hand.opponentCards, ...hand.board]);
  return { hero, opponent, result: compareHands(hero, opponent) };
}

export function graduationShowdown(): {
  hero: EvaluatedHand;
  opponent: EvaluatedHand;
  result: -1 | 0 | 1;
} {
  const hero = findBestFive([...graduationGame.holeCards, ...graduationGame.board]);
  const opponent = findBestFive([...graduationGame.opponentCards, ...graduationGame.board]);
  return { hero, opponent, result: compareHands(hero, opponent) };
}

export function graduationOutcome(legalFlowComplete: boolean): {
  result: "win" | "loss" | "tie";
  courseAchieved: boolean;
  reason: string;
} {
  const showdown = graduationShowdown().result;
  return {
    result: showdown === 0 ? "tie" : showdown > 0 ? "win" : "loss",
    courseAchieved: legalFlowComplete,
    reason: legalFlowComplete
      ? "已完成两个合法下注决定并进入摊牌；固定牌局输赢不影响规则流程达成。"
      : "尚未完成要求的合法流程。",
  };
}

export function gradeShowdownChoice(choice: "hero" | "opponent" | "tie"): AnswerResult {
  const result = graduationShowdown().result;
  const answer = result === 0 ? "tie" : result > 0 ? "hero" : "opponent";
  return choice === answer
    ? {
        kind: "correct",
        explanation: "判断正确。对手的一对 K 胜过你的一对 J；输赢不影响规则流程达成。",
      }
    : {
        kind: "incorrect",
        explanation: "再比较最佳五张：双方都是一对，对手的 K 对大于你的 J 对。",
      };
}

export function shouldShowGraduationComparison(
  step: number,
  feedback: AnswerResult | null,
): boolean {
  return step === 2 && (feedback?.kind === "correct" || feedback?.kind === "incorrect");
}
