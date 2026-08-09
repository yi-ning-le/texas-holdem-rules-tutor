export const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"] as const;
export const suits = ["♠", "♥", "♦", "♣"] as const;

export type Rank = (typeof ranks)[number];
export type Suit = (typeof suits)[number];

export type Card = {
  id: string;
  rank: Rank;
  suit: Suit;
};

export type HandName =
  | "高牌"
  | "一对"
  | "两对"
  | "三条"
  | "顺子"
  | "同花"
  | "葫芦"
  | "四条"
  | "同花顺"
  | "皇家同花顺";

export type EvaluatedHand = {
  category: number;
  name: HandName;
  tiebreak: number[];
  cards: Card[];
};

const rankValues: Record<Rank, number> = {
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  "10": 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

const handNames: HandName[] = [
  "高牌",
  "一对",
  "两对",
  "三条",
  "顺子",
  "同花",
  "葫芦",
  "四条",
  "同花顺",
  "皇家同花顺",
];

export function card(rank: Rank, suit: Suit): Card {
  return { id: `${rank}${suit}`, rank, suit };
}

function getStraightHigh(values: number[]): number | null {
  const unique = [...new Set(values)].sort((a, b) => b - a);
  if (unique.length !== 5) return null;
  if (unique[0] === 14 && unique[1] === 5) return 5;
  return unique[0]! - unique[4]! === 4 ? unique[0]! : null;
}

export function evaluateFive(cards: Card[]): EvaluatedHand {
  if (cards.length !== 5) throw new Error("评估牌型时必须提供五张牌");

  const values = cards.map((item) => rankValues[item.rank]);
  const descending = values.toSorted((a, b) => b - a);
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);

  const groups = [...counts.entries()].toSorted(
    ([rankA, countA], [rankB, countB]) => countB - countA || rankB - rankA,
  );
  const flush = cards.every((item) => item.suit === cards[0]!.suit);
  const straightHigh = getStraightHigh(values);

  let category = 0;
  let tiebreak = descending;

  if (flush && straightHigh !== null) {
    category = straightHigh === 14 ? 9 : 8;
    tiebreak = [straightHigh];
  } else if (groups[0]![1] === 4) {
    category = 7;
    tiebreak = [groups[0]![0], groups[1]![0]];
  } else if (groups[0]![1] === 3 && groups[1]![1] === 2) {
    category = 6;
    tiebreak = [groups[0]![0], groups[1]![0]];
  } else if (flush) {
    category = 5;
  } else if (straightHigh !== null) {
    category = 4;
    tiebreak = [straightHigh];
  } else if (groups[0]![1] === 3) {
    category = 3;
    tiebreak = [
      groups[0]![0],
      ...groups
        .slice(1)
        .map(([rank]) => rank)
        .toSorted((a, b) => b - a),
    ];
  } else if (groups[0]![1] === 2 && groups[1]![1] === 2) {
    const pairValues = [groups[0]![0], groups[1]![0]].toSorted((a, b) => b - a);
    category = 2;
    tiebreak = [...pairValues, groups[2]![0]];
  } else if (groups[0]![1] === 2) {
    category = 1;
    tiebreak = [
      groups[0]![0],
      ...groups
        .slice(1)
        .map(([rank]) => rank)
        .toSorted((a, b) => b - a),
    ];
  }

  return { category, name: handNames[category]!, tiebreak, cards };
}

export function compareHands(left: EvaluatedHand, right: EvaluatedHand): -1 | 0 | 1 {
  if (left.category !== right.category) return left.category > right.category ? 1 : -1;
  const length = Math.max(left.tiebreak.length, right.tiebreak.length);
  for (let index = 0; index < length; index += 1) {
    const leftValue = left.tiebreak[index] ?? 0;
    const rightValue = right.tiebreak[index] ?? 0;
    if (leftValue !== rightValue) return leftValue > rightValue ? 1 : -1;
  }
  return 0;
}

export function findBestFive(cards: Card[]): EvaluatedHand {
  if (cards.length < 5 || cards.length > 7) throw new Error("最佳五张牌只支持五至七张可用牌");

  let best: EvaluatedHand | null = null;
  for (let a = 0; a < cards.length - 4; a += 1) {
    for (let b = a + 1; b < cards.length - 3; b += 1) {
      for (let c = b + 1; c < cards.length - 2; c += 1) {
        for (let d = c + 1; d < cards.length - 1; d += 1) {
          for (let e = d + 1; e < cards.length; e += 1) {
            const hand = evaluateFive([cards[a]!, cards[b]!, cards[c]!, cards[d]!, cards[e]!]);
            if (best === null || compareHands(hand, best) > 0) best = hand;
          }
        }
      }
    }
  }
  return best!;
}
