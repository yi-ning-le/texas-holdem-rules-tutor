import { describe, expect, test } from "bun:test";
import { answerTeachingAction, getLegalActions } from "./actions";
import {
  card,
  compareHands,
  evaluateFive,
  findBestFive,
  type Card,
  type Rank,
  type Suit,
} from "./poker";

function hand(labels: string): Card[] {
  return labels
    .split(" ")
    .map((label) => card(label.slice(0, -1) as Rank, label.slice(-1) as Suit));
}

describe("五张牌评估", () => {
  test.each([
    ["A♠ K♠ Q♠ J♠ 10♠", "皇家同花顺", 9],
    ["9♥ 8♥ 7♥ 6♥ 5♥", "同花顺", 8],
    ["A♠ A♥ A♦ A♣ 2♠", "四条", 7],
    ["K♠ K♥ K♦ 3♣ 3♠", "葫芦", 6],
    ["A♦ J♦ 8♦ 4♦ 2♦", "同花", 5],
    ["9♠ 8♥ 7♦ 6♣ 5♠", "顺子", 4],
    ["Q♠ Q♥ Q♦ 7♣ 2♠", "三条", 3],
    ["J♠ J♥ 4♦ 4♣ A♠", "两对", 2],
    ["10♠ 10♥ A♦ 7♣ 2♠", "一对", 1],
    ["A♠ J♥ 8♦ 5♣ 2♠", "高牌", 0],
  ])("%s 识别为%s", (labels, name, category) => {
    expect(evaluateFive(hand(labels))).toMatchObject({ name, category });
  });

  test("A 可以作为 A2345 顺子的低端", () => {
    expect(evaluateFive(hand("A♠ 2♥ 3♦ 4♣ 5♠"))).toMatchObject({ name: "顺子", tiebreak: [5] });
  });
});

describe("同牌型比较", () => {
  test("一对先比对子，再比踢脚", () => {
    expect(
      compareHands(evaluateFive(hand("K♠ K♥ A♦ 8♣ 3♠")), evaluateFive(hand("K♦ K♣ Q♠ J♥ 9♦"))),
    ).toBe(1);
  });

  test("两对先比较较大的对子", () => {
    expect(
      compareHands(evaluateFive(hand("A♠ A♥ 2♦ 2♣ 3♠")), evaluateFive(hand("K♦ K♣ Q♠ Q♥ A♦"))),
    ).toBe(1);
  });

  test("顺子只比较最高牌", () => {
    expect(
      compareHands(evaluateFive(hand("10♠ 9♥ 8♦ 7♣ 6♠")), evaluateFive(hand("9♦ 8♣ 7♠ 6♥ 5♦"))),
    ).toBe(1);
  });

  test("同花逐张比较且花色本身没有大小", () => {
    expect(
      compareHands(evaluateFive(hand("A♠ J♠ 8♠ 4♠ 2♠")), evaluateFive(hand("A♥ 10♥ 8♥ 4♥ 2♥"))),
    ).toBe(1);
  });

  test("五张牌数值相同则平局", () => {
    expect(
      compareHands(evaluateFive(hand("A♠ K♥ Q♦ J♣ 9♠")), evaluateFive(hand("A♥ K♦ Q♣ J♠ 9♥"))),
    ).toBe(0);
  });
});

describe("七选五", () => {
  test("从七张牌的 21 种组合中找出最佳五张", () => {
    const best = findBestFive(hand("A♠ K♠ Q♠ J♦ 10♣ 9♦ 2♣"));
    expect(best.name).toBe("顺子");
    expect(best.cards.map(({ rank }) => rank).toSorted()).toEqual(["10", "A", "J", "K", "Q"]);
  });

  test("需求指定场景中玩家 A 的顺子击败玩家 B 的三条", () => {
    const board = hand("Q♠ J♦ 10♣ 9♦ 2♣");
    const playerA = findBestFive([...hand("A♠ K♠"), ...board]);
    const playerB = findBestFive([...hand("9♥ 9♣"), ...board]);
    expect(playerA.name).toBe("顺子");
    expect(playerB.name).toBe("三条");
    expect(compareHands(playerA, playerB)).toBe(1);
  });
});

describe("行动教学反馈", () => {
  const context = { pot: 100, stack: 500, toCall: 50 };

  test("当前合法行动不包括 Check", () => {
    expect(getLegalActions(context)).toEqual(["fold", "call", "raise", "all-in"]);
  });

  test.each([
    ["fold", "legal-but-off-target"],
    ["check", "illegal"],
    ["raise", "legal-but-off-target"],
  ] as const)("%s 返回 %s", (action, kind) => {
    expect(answerTeachingAction(action, context).kind).toBe(kind);
  });

  test("Call 50 正确并把底池变为 200", () => {
    expect(answerTeachingAction("call", context)).toMatchObject({
      kind: "correct",
      nextPot: 200,
      nextStack: 450,
    });
  });
});
