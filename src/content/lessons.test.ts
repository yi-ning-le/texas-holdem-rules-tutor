import { describe, expect, test } from "bun:test";
import { compareHands, evaluateFive, findBestFive, type Card } from "../domain/poker";
import {
  actionGlossary,
  allChapterCards,
  chapterEight,
  chapters,
  handGroups,
  type Deal,
} from "./lessons";

function dealCards(deal: Deal): Card[] {
  return [...(deal.playerA ?? []), ...(deal.playerB ?? []), ...(deal.board ?? [])];
}

function selectionCards(
  exercise: Extract<(typeof chapters)[number]["exercises"][number], { kind: "card-select" }>,
): Card[] {
  return exercise.cards ?? [...(exercise.holeCards ?? []), ...(exercise.boardCards ?? [])];
}

describe("课程内容完整性", () => {
  const exercises = chapters.flatMap((chapter) => chapter.exercises);

  test("前七章恰好包含 25 个唯一练习", () => {
    expect(chapters).toHaveLength(7);
    expect(exercises).toHaveLength(25);
    expect(new Set(exercises.map(({ id }) => id)).size).toBe(25);
  });

  test("课程地图包含八章名称和预计时间", () => {
    expect(allChapterCards).toHaveLength(8);
    expect(allChapterCards.map(({ minutes }) => minutes)).toEqual([2, 5, 4, 3, 4, 3, 3, 6]);
    expect(allChapterCards.every(({ name }) => name.length > 0)).toBe(true);
    expect(chapterEight.summary).not.toContain("下一阶段");
  });

  test("十种牌型与五种行动都完整且唯一", () => {
    const hands = handGroups.flatMap((group) => group.hands.map(({ name }) => name));
    expect(hands).toHaveLength(10);
    expect(new Set(hands).size).toBe(10);
    expect(actionGlossary.map(({ id }) => id)).toEqual([
      "fold",
      "check",
      "call",
      "raise",
      "all-in",
    ]);
  });

  test("十种牌型示例按等级由弱到强且牌面正确", () => {
    const ranks: number[] = [];
    for (const group of handGroups) {
      for (const hand of group.hands) {
        ranks.push(hand.rank);
        expect(hand.cards, hand.name).toHaveLength(5);
        expect(evaluateFive([...hand.cards]).name, hand.name).toBe(hand.name);
      }
    }
    expect(ranks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  test("所有固定牌局内部都没有重复牌", () => {
    for (const exercise of exercises) {
      if (exercise.deal) {
        const ids = dealCards(exercise.deal).map(({ id }) => id);
        expect(new Set(ids).size, exercise.id).toBe(ids.length);
      }
      if (exercise.kind === "card-select") {
        const cards = selectionCards(exercise);
        expect(new Set(cards.map(({ id }) => id)).size, exercise.id).toBe(cards.length);
      }
    }
  });

  test("第一章总结复用前一步的两张底牌和五张公共牌", () => {
    const community = chapters[0]!.exercises.find(({ id }) => id === "1-2")!;
    const summary = chapters[0]!.exercises.find(({ id }) => id === "1-3")!;
    const communityIds = dealCards(community.deal!).map(({ id }) => id);
    const summaryIds = dealCards(summary.deal!).map(({ id }) => id);
    expect(summaryIds).toEqual(communityIds);
    expect(summaryIds).toHaveLength(7);
    expect(new Set(summaryIds).size).toBe(7);
  });

  test("第六章前三题都有明确且不同的牌桌座位答案", () => {
    const positions = chapters[5]!.exercises.slice(0, 3);
    expect(positions.map(({ id }) => id)).toEqual(["6-1", "6-2", "6-3"]);
    for (const exercise of positions) {
      if (exercise.kind !== "choice") throw new Error(`${exercise.id} 必须是座位选择题`);
      expect(new Set(exercise.options.map(({ id }) => id)).size).toBe(exercise.options.length);
      expect(
        exercise.options.some(({ id }) => id === exercise.answer),
        exercise.id,
      ).toBe(true);
    }
  });

  test("所有选择、排序与选牌练习都有可达答案", () => {
    for (const exercise of exercises) {
      if (exercise.kind === "choice") {
        expect(
          exercise.options.some(({ id }) => id === exercise.answer),
          exercise.id,
        ).toBe(true);
      } else if (exercise.kind === "sequence") {
        expect(exercise.answer.toSorted(), exercise.id).toEqual(
          exercise.items.map(({ id }) => id).toSorted(),
        );
      } else if (exercise.kind === "card-select") {
        const available = new Set(selectionCards(exercise).map(({ id }) => id));
        expect(exercise.answerIds).toHaveLength(5);
        expect(
          exercise.answerIds.every((id) => available.has(id)),
          exercise.id,
        ).toBe(true);
      }
    }
  });

  test("所有最佳五张选牌答案都由规则内核验证", () => {
    for (const exercise of exercises.filter((item) => item.kind === "card-select")) {
      if (exercise.kind !== "card-select") continue;
      const cards = selectionCards(exercise);
      const selected = cards.filter(({ id }) => exercise.answerIds.includes(id));
      expect(compareHands(evaluateFive(selected), findBestFive(cards)), exercise.id).toBe(0);
    }
  });

  test("第七章明确分为两张底牌和五张公共牌，并分别使用 2/1/0 张底牌", () => {
    const exercises = chapters[6]!.exercises;
    expect(exercises.map(({ id }) => id)).toEqual(["7-1", "7-2", "7-3"]);
    exercises.forEach((exercise, index) => {
      if (exercise.kind !== "card-select") throw new Error(`${exercise.id} 必须是选牌练习`);
      expect(exercise.holeCards, exercise.id).toHaveLength(2);
      expect(exercise.boardCards, exercise.id).toHaveLength(5);
      const cards = selectionCards(exercise);
      expect(new Set(cards.map(({ id }) => id)).size, exercise.id).toBe(7);
      const holeIds = new Set(exercise.holeCards!.map(({ id }) => id));
      expect(exercise.answerIds.filter((id) => holeIds.has(id)).length, exercise.id).toBe(
        2 - index,
      );
      const answer = cards.filter(({ id }) => exercise.answerIds.includes(id));
      expect(compareHands(evaluateFive(answer), findBestFive(cards)), exercise.id).toBe(0);
    });
  });

  test("固定胜负题的答案与规则内核一致", () => {
    const comparisons = exercises.filter(
      (exercise) => exercise.kind === "choice" && exercise.showBestFive,
    );
    for (const exercise of comparisons) {
      if (
        exercise.kind !== "choice" ||
        !exercise.deal?.playerA ||
        !exercise.deal.playerB ||
        !exercise.deal.board
      )
        continue;
      const handA = findBestFive([...exercise.deal.playerA, ...exercise.deal.board]);
      const handB = findBestFive([...exercise.deal.playerB, ...exercise.deal.board]);
      const result = compareHands(handA, handB);
      expect(exercise.answer, exercise.id).toBe(result === 0 ? "tie" : result > 0 ? "A" : "B");
    }

    const showdown = exercises.find(({ id }) => id === "3-1")!;
    const deal = showdown.deal!;
    expect(
      compareHands(
        findBestFive([...deal.playerA!, ...deal.board!]),
        findBestFive([...deal.playerB!, ...deal.board!]),
      ),
    ).toBe(1);
  });

  test("A2345 与公共牌平局题目由规则内核验证", () => {
    const wheel = exercises.find(({ id }) => id === "3-4")!;
    expect(evaluateFive(wheel.deal!.board!)).toMatchObject({ name: "顺子", tiebreak: [5] });

    const tie = exercises.find(({ id }) => id === "3-5")!;
    const deal = tie.deal!;
    expect(
      compareHands(
        findBestFive([...deal.playerA!, ...deal.board!]),
        findBestFive([...deal.playerB!, ...deal.board!]),
      ),
    ).toBe(0);
  });
});
