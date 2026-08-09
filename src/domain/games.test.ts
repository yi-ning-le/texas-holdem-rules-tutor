import { describe, expect, test } from "bun:test";
import {
  gradeShowdownChoice,
  graduationGame,
  graduationOutcome,
  graduationShowdown,
  guidedHands,
  guidedShowdown,
  resolveDecision,
  shouldShowGraduationComparison,
} from "./games";

describe("第八章三手引导牌局", () => {
  test("三手提示由完整、减少到最少，且牌面均无重复", () => {
    expect(guidedHands.map(({ hintLevel }) => hintLevel)).toEqual(["full", "reduced", "minimal"]);
    expect(guidedHands.map(({ decisions }) => decisions.length)).toEqual([1, 2, 1]);
    for (const hand of guidedHands) {
      const cards = [...hand.holeCards, ...hand.opponentCards, ...hand.board];
      expect(new Set(cards.map(({ id }) => id)).size, hand.id).toBe(cards.length);
    }
  });

  test("每个固定决策前后底池与双方筹码总额守恒", () => {
    const decisions = [
      ...guidedHands.flatMap(({ decisions }) => decisions),
      ...graduationGame.decisions,
    ];
    for (const decision of decisions) {
      const before =
        decision.snapshot.pot + decision.snapshot.heroStack + decision.snapshot.opponentStack;
      const after = decision.nextPot + decision.nextHeroStack + decision.snapshot.opponentStack;
      expect(before, `${decision.id} before`).toBe(1000);
      expect(after, `${decision.id} after`).toBe(1000);
    }
  });

  test("第 1 手面对下注应弃牌，Check 非法，其他继续行动合法但偏离目标", () => {
    const decision = guidedHands[0]!.decisions[0]!;
    expect(resolveDecision(decision, "fold")).toMatchObject({
      kind: "correct",
      nextPot: 150,
      nextStack: 450,
    });
    expect(resolveDecision(decision, "check").kind).toBe("illegal");
    for (const action of ["call", "raise", "all-in"] as const)
      expect(resolveDecision(decision, action).kind, action).toBe("legal-but-off-target");
  });

  test("第 2 手先 Check，后 Call，并准确更新底池与筹码", () => {
    const [check, call] = guidedHands[1]!.decisions;
    expect(resolveDecision(check!, "check")).toMatchObject({
      kind: "correct",
      nextPot: 60,
      nextStack: 470,
    });
    expect(resolveDecision(check!, "call").kind).toBe("illegal");
    expect(resolveDecision(call!, "call")).toMatchObject({
      kind: "correct",
      nextPot: 140,
      nextStack: 430,
    });
    expect(resolveDecision(call!, "check").kind).toBe("illegal");
  });

  test("第 3 手跟注进入摊牌，最佳五张由规则引擎给出", () => {
    const decision = guidedHands[2]!.decisions[0]!;
    expect(resolveDecision(decision, "call")).toMatchObject({
      kind: "correct",
      nextPot: 240,
      nextStack: 380,
    });
    const showdown = guidedShowdown(2);
    expect(showdown.hero.name).toBe("葫芦");
    expect(showdown.opponent.name).toBe("葫芦");
    expect(showdown.hero.cards.map(({ id }) => id)).toEqual(["A♠", "Q♠", "A♦", "Q♥", "Q♣"]);
    expect(showdown.opponent.cards.map(({ id }) => id)).toEqual(["Q♦", "6♦", "Q♥", "6♣", "Q♣"]);
    expect(showdown.result).toBe(1);
  });
});

describe("独立结业牌局", () => {
  test("摊牌比较只在用户提交答案后展示", () => {
    expect(shouldShowGraduationComparison(2, null)).toBe(false);
    expect(
      shouldShowGraduationComparison(2, {
        kind: "incorrect",
        explanation: "wrong",
      }),
    ).toBe(true);
    expect(
      shouldShowGraduationComparison(2, {
        kind: "correct",
        explanation: "right",
      }),
    ).toBe(true);
    expect(
      shouldShowGraduationComparison(1, {
        kind: "incorrect",
        explanation: "stale",
      }),
    ).toBe(false);
  });

  test("两轮下注决策都可沿合法路径进入摊牌", () => {
    const [preflop, flop] = graduationGame.decisions;
    expect(resolveDecision(preflop!, "call", true)).toMatchObject({
      kind: "correct",
      nextPot: 120,
      nextStack: 440,
    });
    expect(resolveDecision(flop!, "call", true)).toMatchObject({
      kind: "correct",
      nextPot: 220,
      nextStack: 390,
    });
  });

  test("Fold 合法但要求重开，Check 面对下注为非法", () => {
    const decision = graduationGame.decisions[0]!;
    expect(resolveDecision(decision, "fold", true)).toMatchObject({
      kind: "legal-but-off-target",
      restartRequired: true,
    });
    expect(resolveDecision(decision, "check", true).kind).toBe("illegal");
    expect(resolveDecision(decision, "raise", true).kind).toBe("legal-but-off-target");
  });

  test("固定牌局结果为告负，但完成合法流程仍达成课程", () => {
    const showdown = graduationShowdown();
    expect(showdown.hero.name).toBe("一对");
    expect(showdown.opponent.name).toBe("一对");
    expect(showdown.opponent.cards.map(({ id }) => id)).toEqual(["K♥", "K♦", "J♦", "8♣", "5♥"]);
    expect(showdown.result).toBe(-1);
    expect(gradeShowdownChoice("hero").kind).toBe("incorrect");
    expect(gradeShowdownChoice("opponent").kind).toBe("correct");
    expect(graduationOutcome(true)).toMatchObject({ result: "loss", courseAchieved: true });
    expect(graduationOutcome(false)).toMatchObject({ result: "loss", courseAchieved: false });
  });
});
