import { expect, test, type Locator, type Page } from "@playwright/test";
import { assertNoHorizontalOverflow, assertSingleLineText, seedProgress } from "./helpers";

type Viewport = { width: number; height: number };

const mobileViewports: Viewport[] = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
];

async function expectContained(page: Page, locator: Locator) {
  const viewport = page.viewportSize()!;
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-1);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
}

async function expectUsableControl(page: Page, locator: Locator) {
  await expect(locator).toBeVisible();
  await expect(locator).toBeEnabled();
  await locator.scrollIntoViewIfNeeded();
  await expectContained(page, locator);
  const box = await locator.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(-1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
}

type FeedbackVisual = { background: string; border: string; color: string; strong: string };

async function feedbackVisual(page: Page, label: string, previous: FeedbackVisual[] = []) {
  const feedback = page.getByRole("status");
  await expect(feedback.locator("strong")).toHaveText(label);
  const read = () =>
    feedback.evaluate((element) => {
      const style = getComputedStyle(element);
      const strongStyle = getComputedStyle(element.querySelector("strong")!);
      return {
        background: style.backgroundColor,
        border: style.borderTopColor,
        color: style.color,
        strong: strongStyle.color,
      };
    });
  await expect
    .poll(async () => {
      const { background } = await read();
      return background !== "transparent" && background !== "rgba(0, 0, 0, 0)";
    })
    .toBe(true);
  await expect
    .poll(async () => {
      const { color, strong } = await read();
      return strong !== color;
    })
    .toBe(true);
  await expect
    .poll(async () => {
      const current = JSON.stringify(await read());
      return previous.every((visual) => JSON.stringify(visual) !== current);
    })
    .toBe(true);
  return read();
}

test("home actions and lesson header change at the 759/760 boundary", async ({ page }) => {
  for (const width of [759, 760]) {
    await page.setViewportSize({ width, height: 844 });
    await seedProgress(page, "/", { currentStep: 1 });
    await assertNoHorizontalOverflow(page);

    const [continueButton, restartButton] = [
      page.getByRole("link", { name: "继续学习" }),
      page.getByRole("button", { name: "重新开始" }),
    ];
    await expectUsableControl(page, continueButton);
    await expectUsableControl(page, restartButton);
    const [continueBox, restartBox] = await Promise.all([
      continueButton.boundingBox(),
      restartButton.boundingBox(),
    ]);
    if (width === 759) expect(restartBox!.y).toBeGreaterThan(continueBox!.y);
    else expect(restartBox!.x).toBeGreaterThan(continueBox!.x);

    await seedProgress(page, "/chapter/1", { currentChapter: 1 });
    const header = page.locator(".lesson-header");
    if (width === 759) {
      await expect(header.locator(".brand-full")).toBeHidden();
      await expect(header.locator(".brand-back")).toBeVisible();
      await expect(header.locator(".progress-label")).toBeHidden();
    } else {
      await expect(header.locator(".brand-full")).toBeVisible();
      await expect(header.locator(".brand-back")).toBeHidden();
      await expect(header.locator(".progress-label")).toBeVisible();
    }
  }
});

test("lesson and summary actions change from stacked to side-by-side at the 999/1000 boundary", async ({
  page,
}) => {
  for (const width of [999, 1000]) {
    await page.setViewportSize({ width, height: 844 });
    await seedProgress(page, "/chapter/1", { currentChapter: 1 });
    await assertNoHorizontalOverflow(page);
    const [tableBox, coachBox] = await Promise.all([
      page.locator(".poker-table").boundingBox(),
      page.locator(".coach-panel").boundingBox(),
    ]);
    expect(tableBox).not.toBeNull();
    expect(coachBox).not.toBeNull();
    if (width === 999) expect(coachBox!.y).toBeGreaterThan(tableBox!.y + tableBox!.height);
    else expect(coachBox!.x).toBeGreaterThanOrEqual(tableBox!.x + tableBox!.width - 1);

    await seedProgress(page, "/chapter/1/summary", { completedChapters: [1] });
    await assertNoHorizontalOverflow(page);
    const actions = await page.locator(".summary-actions > *").all();
    expect(actions).toHaveLength(2);
    for (const action of actions) {
      await expect(action).toBeVisible();
      await expectContained(page, action);
    }
    const actionBoxes = await Promise.all(actions.map((action) => action.boundingBox()));
    if (width === 999)
      expect(actionBoxes[1]!.y).toBeGreaterThan(actionBoxes[0]!.y + actionBoxes[0]!.height);
    else {
      expect(Math.abs(actionBoxes[1]!.y - actionBoxes[0]!.y)).toBeLessThanOrEqual(1);
      expect(actionBoxes[1]!.x).toBeGreaterThanOrEqual(
        actionBoxes[0]!.x + actionBoxes[0]!.width - 1,
      );
    }

    await seedProgress(page, "/", {});
    await assertNoHorizontalOverflow(page);
    const homeCard = page.locator(".home-card");
    const homeTable = page.locator(".home-table");
    await expectContained(page, homeCard);
    if (width === 999) await expect(homeTable).toBeHidden();
    else {
      await expect(homeTable).toBeVisible();
      const [cardBox, homeTableBox] = await Promise.all([
        homeCard.boundingBox(),
        homeTable.boundingBox(),
      ]);
      expect(homeTableBox!.x).toBeGreaterThanOrEqual(cardBox!.x + cardBox!.width - 1);
    }

    await seedProgress(page, "/course", {});
    await assertNoHorizontalOverflow(page);
    const chapterCards = await page.locator(".chapter-card").all();
    for (const card of chapterCards) await expectContained(page, card);
    const [firstChapter, secondChapter] = await Promise.all([
      chapterCards[0]!.boundingBox(),
      chapterCards[1]!.boundingBox(),
    ]);
    if (width === 999)
      expect(secondChapter!.y).toBeGreaterThanOrEqual(firstChapter!.y + firstChapter!.height - 1);
    else {
      expect(Math.abs(secondChapter!.y - firstChapter!.y)).toBeLessThanOrEqual(1);
      expect(secondChapter!.x).toBeGreaterThanOrEqual(firstChapter!.x + firstChapter!.width - 1);
    }
  }
});

test("small Home, chapter summary, and learning summary stay usable and contained", async ({
  page,
}) => {
  for (const viewport of mobileViewports) {
    await page.setViewportSize(viewport);

    await seedProgress(page, "/", {});
    await assertNoHorizontalOverflow(page);
    await expectUsableControl(page, page.getByRole("link", { name: "开始学习" }));
    await expectContained(page, page.locator(".home-card"));

    await seedProgress(page, "/chapter/1/summary", { completedChapters: [1] });
    await assertNoHorizontalOverflow(page);
    await expectUsableControl(page, page.getByRole("button", { name: "进入第 2 章" }));
    await expectContained(page, page.locator(".complete-card"));

    await seedProgress(page, "/learning-summary", {
      completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
      graduationStep: 3,
      graduationCompleted: true,
      graduationResult: "win",
      courseAchieved: true,
      errors: { 牌型比较: 2 },
    });
    await assertNoHorizontalOverflow(page);
    const reviewAction = page.getByRole("button", { name: "复习相关章节" });
    await reviewAction.scrollIntoViewIfNeeded();
    await expect(reviewAction).toBeVisible();
    await expect(reviewAction).toHaveClass(/button-secondary/);
    await expect(reviewAction).toHaveClass(/review-action/);
    await expect(reviewAction).toHaveCSS("white-space", "nowrap");
    await expectContained(page, reviewAction);
    await assertSingleLineText(page, ".error-list .review-action");
    const [reviewBox, reviewItemBox] = await Promise.all([
      reviewAction.boundingBox(),
      reviewAction.locator("xpath=ancestor::li").boundingBox(),
    ]);
    expect(reviewBox!.height).toBeGreaterThanOrEqual(44);
    expect(reviewBox!.x).toBeGreaterThanOrEqual(reviewItemBox!.x - 1);
    expect(reviewBox!.x + reviewBox!.width).toBeLessThanOrEqual(
      reviewItemBox!.x + reviewItemBox!.width + 1,
    );
    expect(reviewBox!.y).toBeGreaterThanOrEqual(reviewItemBox!.y - 1);
    expect(reviewBox!.y + reviewBox!.height).toBeLessThanOrEqual(
      reviewItemBox!.y + reviewItemBox!.height + 1,
    );
    await assertNoHorizontalOverflow(page);
    const actions = await page.locator(".learning-actions > *").all();
    for (const action of actions) await expectUsableControl(page, action);
    const boxes = await Promise.all(actions.map((action) => action.boundingBox()));
    for (let index = 1; index < boxes.length; index += 1)
      expect(boxes[index]!.y).toBeGreaterThanOrEqual(
        boxes[index - 1]!.y + boxes[index - 1]!.height - 1,
      );
    await expectContained(page, page.locator(".learning-summary-card"));
  }
});

test("learning summary review action retains secondary feedback on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 1000 });
  await seedProgress(page, "/learning-summary", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    graduationStep: 3,
    graduationCompleted: true,
    graduationResult: "win",
    courseAchieved: true,
    errors: { "结业牌局：摊牌比较": 2 },
  });

  const reviewAction = page.getByRole("button", { name: "复习相关章节" });
  await expect(reviewAction).toBeVisible();
  await expectContained(page, reviewAction);
  expect((await reviewAction.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await assertNoHorizontalOverflow(page);

  const read = () =>
    reviewAction.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        border: style.borderTopColor,
        background: style.backgroundColor,
        shadow: style.boxShadow,
        outline: style.outlineColor,
      };
    });
  const before = await read();
  await reviewAction.hover();
  await expect.poll(async () => (await read()).border).toBe("rgb(92, 155, 255)");
  const hovered = await read();
  expect(hovered.background).toBe("rgb(22, 40, 59)");
  expect(hovered.shadow).not.toBe(before.shadow);

  await reviewAction.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(reviewAction).toBeFocused();
  expect((await read()).outline).toBe("rgb(255, 255, 255)");

  await reviewAction.click();
  await expect(page).toHaveURL(/#\/guided$/);
});

test("RuleHelp modal fits small viewports and can be dismissed", async ({ page }) => {
  for (const viewport of mobileViewports) {
    await page.setViewportSize(viewport);
    await seedProgress(page, "/chapter/1", { currentChapter: 1 });
    const trigger = page.getByRole("button", { name: "打开规则帮助" });
    await expectUsableControl(page, trigger);
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "规则速查" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveJSProperty("open", true);
    await assertNoHorizontalOverflow(page);
    await expectContained(page, dialog);
    const dialogBox = await dialog.boundingBox();
    expect(dialogBox!.y).toBeGreaterThanOrEqual(-1);
    expect(dialogBox!.y + dialogBox!.height).toBeLessThanOrEqual(viewport.height + 1);

    if (viewport.width === 320) {
      const close = page.getByRole("button", { name: "关闭规则帮助" });
      await expectUsableControl(page, close);
      await close.click();
    } else await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("keyboard focus and skip link remain visibly functional", async ({ page }) => {
  await seedProgress(page, "/", {});
  const skip = page.getByRole("link", { name: "跳到主要内容" });
  const hiddenBox = await skip.boundingBox();
  expect(hiddenBox).not.toBeNull();
  expect(hiddenBox!.y + hiddenBox!.height).toBeLessThanOrEqual(0);
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  const skipBox = await skip.boundingBox();
  expect(skipBox!.y).toBeGreaterThanOrEqual(0);
  expect(skipBox!.y + skipBox!.height).toBeLessThanOrEqual(page.viewportSize()!.height);

  const outline = await skip.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      offset: Number.parseFloat(style.outlineOffset),
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth),
    };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBeGreaterThan(0);
  expect(outline.offset).toBeGreaterThanOrEqual(0);

  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("guided help uses responsive secondary button feedback", async ({ page }) => {
  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
  });
  const help = page.getByRole("button", { name: "需要帮助", exact: true });
  const read = () =>
    help.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        border: style.borderTopColor,
        background: style.backgroundColor,
        color: style.color,
        shadow: style.boxShadow,
        transform: style.transform,
        cursor: style.cursor,
        outline: style.outlineColor,
      };
    });
  const before = await read();
  expect(before.cursor).toBe("pointer");

  await help.hover();
  await expect.poll(async () => (await read()).border).toBe("rgb(92, 155, 255)");
  const hovered = await read();
  expect(hovered.background).toBe("rgb(22, 40, 59)");
  expect(hovered.color).toBe("rgb(255, 255, 255)");
  expect(hovered.shadow).not.toBe(before.shadow);
  expect(hovered.transform).not.toBe(before.transform);

  await help.click();
  await expect(page.locator(".requested-help")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(help).toBeFocused();
  expect((await read()).outline).toBe("rgb(255, 255, 255)");
});

test("disabled, selected, and status feedback retain semantic visual states", async ({ page }) => {
  await seedProgress(page, "/course", {});
  const disabledChapter = page.locator(".chapter-card.chapter-locked button").first();
  await expect(disabledChapter).toBeDisabled();
  expect(
    await disabledChapter.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).opacity),
    ),
  ).toBeLessThan(1);

  await seedProgress(page, "/chapter/2", { completedChapters: [1], currentChapter: 2 });
  const group = page.getByRole("button", { name: "连续与组合" });
  const before = await group.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.borderTopColor, style.color];
  });
  await group.click();
  await expect(group).toHaveAttribute("aria-pressed", "true");
  const after = await group.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.borderTopColor, style.color];
  });
  expect(after).not.toEqual(before);

  await seedProgress(page, "/chapter/7", {
    completedChapters: [1, 2, 3, 4, 5, 6],
    currentChapter: 7,
    motionDisabled: true,
  });
  const playingCard = page.getByRole("button", { name: /方片 A/ });
  await expect(playingCard).toHaveAttribute("aria-pressed", "false");
  const cardBefore = await playingCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      border: style.borderTopColor,
      shadow: style.boxShadow,
      transform: style.transform,
    };
  });
  await playingCard.click();
  await expect(playingCard).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => playingCard.evaluate((element) => getComputedStyle(element).borderTopColor))
    .not.toBe(cardBefore.border);
  const cardAfter = await playingCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      border: style.borderTopColor,
      shadow: style.boxShadow,
      transform: style.transform,
    };
  });
  expect(cardAfter.border).not.toBe(cardBefore.border);
  expect(
    cardAfter.transform !== cardBefore.transform || cardAfter.shadow !== cardBefore.shadow,
  ).toBe(true);

  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
    motionDisabled: true,
  });
  await page.getByRole("button", { name: "Check · 过牌" }).click();
  const illegal = await feedbackVisual(page, "当前不可执行");
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  const offTarget = await feedbackVisual(page, "规则允许，但不符合本手目标", [illegal]);
  await page.getByRole("button", { name: "Fold · 弃牌" }).click();
  const correct = await feedbackVisual(page, "✓ 操作完成", [illegal, offTarget]);

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
    motionDisabled: true,
  });
  await page.getByRole("button", { name: "玩家 B", exact: true }).click();
  const incorrect = await feedbackVisual(page, "再想一下", [illegal, offTarget, correct]);
  const feedbackStyles = [correct, incorrect, offTarget, illegal];
  for (let index = 0; index < feedbackStyles.length; index += 1)
    for (let other = index + 1; other < feedbackStyles.length; other += 1)
      expect(feedbackStyles[index]).not.toEqual(feedbackStyles[other]);

  await seedProgress(page, "/course", {
    completedChapters: [1],
    currentChapter: 2,
    currentStep: 1,
  });
  const completedStatus = page.getByText("✓ 已完成", { exact: true });
  const inProgressStatus = page.getByText("进行中", { exact: true });
  await expect(completedStatus).toBeVisible();
  await expect(inProgressStatus).toBeVisible();
  const [completedStyle, inProgressStyle] = await Promise.all(
    [completedStatus, inProgressStatus].map((status) =>
      status.evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.color, style.fontWeight];
      }),
    ),
  );
  expect(completedStyle).not.toEqual(inProgressStyle);
});

test("deterministic visual baselines cover a mobile dialog, summary, and desktop lesson", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await seedProgress(page, "/chapter/1", { currentChapter: 1, motionDisabled: true });
  await page.getByRole("button", { name: "打开规则帮助" }).click();
  await expect(page.getByRole("dialog", { name: "规则速查" })).toHaveScreenshot(
    "css-rule-help-mobile.png",
    { animations: "disabled", caret: "hide" },
  );

  await seedProgress(page, "/learning-summary", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    graduationStep: 3,
    graduationCompleted: true,
    graduationResult: "win",
    courseAchieved: true,
    motionDisabled: true,
    errors: { 牌型比较: 2 },
  });
  await expect(page.locator(".learning-summary-card")).toHaveScreenshot(
    "css-learning-summary-mobile.png",
    { animations: "disabled", caret: "hide" },
  );

  await page.setViewportSize({ width: 1000, height: 1000 });
  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
    motionDisabled: true,
  });
  await page.getByRole("button", { name: "玩家 B", exact: true }).click();
  await expect(page.locator(".table-column")).toHaveScreenshot("css-feedback-1000.png", {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator(".playing-card")],
  });
});
