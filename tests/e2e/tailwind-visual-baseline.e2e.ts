import { expect, test, type Page } from "@playwright/test";
import { seedProgress } from "./helpers";

const screenshotOptions = { animations: "disabled" as const, caret: "hide" as const };

const lessonViews = [
  {
    chapter: 2,
    step: 1,
    title: "牌面对应哪个名称？",
    snapshot: "lesson-choice-correct.png",
    prepare: (page: Page) => page.getByRole("button", { name: "一对", exact: true }).click(),
  },
  {
    chapter: 7,
    step: 0,
    title: "使用两张底牌",
    snapshot: "lesson-best-five-selected.png",
    prepare: (page: Page) => page.getByRole("button", { name: "黑桃 A", exact: true }).click(),
  },
  {
    chapter: 4,
    step: 1,
    title: "排列牌局阶段",
    snapshot: "lesson-sequence-started.png",
    prepare: (page: Page) => page.getByRole("button", { name: "翻牌前", exact: true }).click(),
  },
  {
    chapter: 1,
    step: 0,
    title: "找到你的两张底牌",
    snapshot: "lesson-hole-cards.png",
    prepare: undefined,
  },
  {
    chapter: 1,
    step: 1,
    title: "发出并识别公共牌",
    snapshot: "lesson-community-cards-flop.png",
    prepare: (page: Page) => page.getByRole("button", { name: /继续发牌：翻牌/ }).click(),
  },
  {
    chapter: 1,
    step: 2,
    title: "找到底池和庄家标记",
    snapshot: "lesson-table-parts.png",
    prepare: undefined,
  },
  {
    chapter: 2,
    step: 0,
    title: "分组认识十种牌型",
    snapshot: "lesson-hand-groups-selected.png",
    prepare: (page: Page) => page.getByRole("button", { name: "连续与组合" }).click(),
  },
  {
    chapter: 4,
    step: 0,
    title: "推进一手牌局",
    snapshot: "lesson-street-progression.png",
    prepare: undefined,
  },
  {
    chapter: 5,
    step: 0,
    title: "面对下注选择行动",
    snapshot: "lesson-action-feedback.png",
    prepare: (page: Page) => page.getByRole("button", { name: /Fold/ }).click(),
  },
  {
    chapter: 5,
    step: 2,
    title: "五种行动速查",
    snapshot: "lesson-action-glossary.png",
    prepare: undefined,
  },
] as const;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
});

test("主要页面族保留当前桌面视觉基线", async ({ page }) => {
  const completed = [1, 2, 3, 4, 5, 6, 7, 8];

  await seedProgress(page, "/", { motionDisabled: true });
  await expect(page.getByRole("main")).toHaveScreenshot("page-home.png", screenshotOptions);

  await seedProgress(page, "/course", {
    completedChapters: [1],
    currentChapter: 2,
    currentStep: 1,
    motionDisabled: true,
  });
  await expect(page.getByRole("main")).toHaveScreenshot("page-course-map.png", screenshotOptions);

  await seedProgress(page, "/chapter/1/summary", {
    completedChapters: [1],
    motionDisabled: true,
  });
  await expect(page.getByRole("main")).toHaveScreenshot(
    "page-chapter-summary.png",
    screenshotOptions,
  );

  await seedProgress(page, "/guided", {
    completedChapters: completed.slice(0, 7),
    motionDisabled: true,
  });
  await expect(page.getByRole("main")).toHaveScreenshot("page-guided-game.png", screenshotOptions);

  await seedProgress(page, "/graduation", { completedChapters: completed, motionDisabled: true });
  await expect(page.getByRole("main")).toHaveScreenshot(
    "page-graduation-game.png",
    screenshotOptions,
  );
});

test("其余十种课程视图保留当前代表状态视觉基线", async ({ page }) => {
  for (const view of lessonViews) {
    await seedProgress(page, `/chapter/${view.chapter}`, {
      completedChapters: Array.from({ length: view.chapter - 1 }, (_, index) => index + 1),
      currentChapter: view.chapter,
      currentStep: view.step,
      motionDisabled: true,
    });
    await view.prepare?.(page);

    const heading = page.getByRole("heading", { name: view.title, exact: true });
    const visibleLesson = page.getByRole("main").locator("section").filter({ has: heading });
    await expect(visibleLesson).toHaveCount(1);
    await expect(visibleLesson).toHaveScreenshot(view.snapshot, screenshotOptions);
  }
});

test("高风险伪元素和动画保留当前计算样式", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await seedProgress(page, "/chapter/6", {
    completedChapters: [1, 2, 3, 4, 5],
    currentChapter: 6,
    motionDisabled: true,
  });

  await page.getByRole("button", { name: "Small Blind", exact: true }).click();
  const actionMarker = page.locator(".action-marker");
  await expect(actionMarker).toBeVisible();
  expect(
    await actionMarker.locator("..").evaluate((button) => getComputedStyle(button).boxShadow),
  ).toBe("rgba(242, 206, 100, 0.5) 0px 0px 0px 4px");
  const readAnimation = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          name: style.animationName,
          duration: style.animationDuration,
          delay: style.animationDelay,
        };
      });
  expect(await readAnimation(".action-marker")).toEqual({
    name: "action-marker-move",
    duration: "0.001s",
    delay: "0s",
  });

  await page.getByRole("button", { name: "打开规则帮助" }).click();
  const dialog = page.getByRole("dialog", { name: "规则速查" });
  expect(
    await dialog.evaluate((element) => {
      const style = getComputedStyle(element, "::backdrop");
      return { background: style.backgroundColor, filter: style.backdropFilter };
    }),
  ).toEqual({ background: "rgba(0, 0, 0, 0.78)", filter: "blur(3px)" });

  expect(
    await page.locator(".poker-table").evaluate((element) => {
      const style = getComputedStyle(element, "::after");
      return {
        position: style.position,
        inset: [style.top, style.right, style.bottom, style.left],
        border: [style.borderTopWidth, style.borderTopStyle, style.borderTopColor],
      };
    }),
  ).toEqual({
    position: "absolute",
    inset: ["9px", "9px", "9px", "9px"],
    border: ["1px", "dashed", "rgba(219, 180, 102, 0.3)"],
  });

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
    motionDisabled: true,
  });
  expect(await readAnimation(".deal-card")).toEqual({
    name: "deal-in",
    duration: "0.001s",
    delay: "0s",
  });
  await page.getByRole("button", { name: "玩家 A", exact: true }).click();
  expect(await readAnimation(".showdown-table .card-selected")).toEqual({
    name: "showdown-winner-card",
    duration: "0.001s",
    delay: "0s",
  });
});
