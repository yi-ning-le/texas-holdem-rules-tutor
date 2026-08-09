import { describe, expect, test } from "bun:test";
import { sanitizeProgress, sequentialChapterPrefix } from "./progress";

describe("持久化进度校验", () => {
  test("完成章节只信任从第一章开始的连续前缀", () => {
    expect(sequentialChapterPrefix([1, 2, 4, 8])).toEqual([1, 2]);
    expect(sequentialChapterPrefix([8, 7, 6, 5, 4, 3, 2, 1])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(sequentialChapterPrefix([2, 3])).toEqual([]);
  });

  test("越界牌局步骤回到安全值", () => {
    expect(
      sanitizeProgress({
        currentChapter: 99,
        currentStep: -2,
        completedChapters: [1, 2, 4],
        guidedHand: 1,
        guidedDecision: 99,
        graduationStep: 99,
        graduationCompleted: false,
        courseAchieved: true,
      }),
    ).toMatchObject({
      currentChapter: 1,
      currentStep: 0,
      completedChapters: [1, 2],
      guidedHand: 1,
      guidedDecision: 0,
      graduationStep: 0,
      graduationCompleted: false,
      courseAchieved: false,
    });
  });

  test("伪造的完成步骤不能绕过第八章或结业结果", () => {
    expect(
      sanitizeProgress({
        completedChapters: [1, 2, 3, 4, 5, 6, 7],
        guidedHand: 3,
        graduationStep: 3,
        graduationCompleted: true,
        graduationResult: "损坏",
        courseAchieved: true,
      }),
    ).toMatchObject({
      guidedHand: 0,
      graduationStep: 0,
      graduationCompleted: false,
      graduationResult: null,
      courseAchieved: false,
    });
  });

  test("未顺序完成第八章时不能伪造结业完成", () => {
    expect(
      sanitizeProgress({
        completedChapters: [],
        graduationStep: 3,
        graduationCompleted: true,
        graduationResult: "loss",
        courseAchieved: true,
      }),
    ).toMatchObject({
      completedChapters: [],
      graduationStep: 0,
      graduationCompleted: false,
      graduationResult: null,
      courseAchieved: false,
    });
  });

  test("损坏对象与错误次数被安全清洗", () => {
    expect(sanitizeProgress(null)).toEqual({});
    expect(
      sanitizeProgress({
        errors: { 玩家行动: 2.9, 负数: -1, 字符: "3", 无限: Number.POSITIVE_INFINITY },
        completedChapters: "1,2,3",
      }),
    ).toMatchObject({ errors: { 玩家行动: 2 }, completedChapters: [] });
  });
});
