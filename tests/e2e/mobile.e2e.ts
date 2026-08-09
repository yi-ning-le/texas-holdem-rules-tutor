import { expect, test } from "@playwright/test";
import { assertNoHorizontalOverflow, assertSingleLineText, seedProgress } from "./helpers";

async function assertShortReach(
  page: Parameters<typeof assertNoHorizontalOverflow>[0],
  selector: string,
) {
  const rect = await page.locator(selector).boundingBox();
  expect(rect).not.toBeNull();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(390);
  expect(rect!.y + rect!.height - 844).toBeLessThanOrEqual(260);
}

test("390×844 普通规则题和第七章双区域无横向溢出", async ({ page }) => {
  await seedProgress(page, "/course", {});
  const mapTitle = page.locator(".map-header h1");
  const titlePhrases = mapTitle.locator("span");
  await expect(mapTitle).toHaveText("从规则开始，逐章上桌");
  await expect(titlePhrases).toHaveCount(2);
  const titleLines = await titlePhrases.evaluateAll((phrases) =>
    phrases.map((phrase) => {
      const range = document.createRange();
      range.selectNodeContents(phrase);
      return {
        lineCount: range.getClientRects().length,
        top: phrase.getBoundingClientRect().top,
      };
    }),
  );
  expect(titleLines.map(({ lineCount }) => lineCount)).toEqual([1, 1]);
  expect(titleLines[1]!.top).toBeGreaterThan(titleLines[0]!.top);

  await seedProgress(page, "/chapter/1", { currentChapter: 1, currentStep: 2 });
  await assertNoHorizontalOverflow(page);
  await page.locator(".table-part-button").click();
  await page.locator(".dealer-button").click();
  await expect(page.locator(".table-parts-table .card-selected")).toHaveCount(7);

  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator(".hand-example")).toHaveCount(4);
  await expect(page.locator(".hand-example .playing-card")).toHaveCount(20);
  await expect(page.locator(".hand-example button.playing-card")).toHaveCount(0);
  for (const row of await page.locator(".hand-example .card-row").all()) {
    const box = await row.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  }
  const basicGroup = page.getByRole("button", { name: /基础牌型/ });
  await expect(basicGroup).toHaveAttribute("data-viewed", "true");
  await expect(basicGroup).toHaveAccessibleName("基础牌型，已查看");
  await expect(basicGroup).toHaveAttribute("aria-pressed", "true");
  const combinationGroup = page.getByRole("button", { name: /连续与组合/ });
  const viewedCheckColor = await basicGroup.evaluate(
    (element) => getComputedStyle(element, "::after").color,
  );
  const unviewedCheckColor = await combinationGroup.evaluate(
    (element) => getComputedStyle(element, "::after").color,
  );
  expect(unviewedCheckColor).not.toBe(viewedCheckColor);
  await combinationGroup.focus();
  await page.keyboard.press("Enter");
  await expect(combinationGroup).toHaveAttribute("aria-pressed", "true");
  expect(
    await combinationGroup.evaluate((element) => getComputedStyle(element, "::after").color),
  ).toBe(viewedCheckColor);
  await expect(page.locator(".hand-example")).toHaveCount(3);
  await expect(
    page.getByRole("article", { name: /第 5 名，顺子：9♠、8♥、7♦、6♣、5♠/ }),
  ).toBeVisible();
  const topGroup = page.getByRole("button", { name: /顶级牌型/ });
  expect(await topGroup.evaluate((element) => getComputedStyle(element, "::after").color)).toBe(
    unviewedCheckColor,
  );
  await topGroup.click();
  expect(await topGroup.evaluate((element) => getComputedStyle(element, "::after").color)).toBe(
    viewedCheckColor,
  );
  await expect(page.locator(".feedback-correct")).toBeVisible();

  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
    currentStep: 1,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator("#task-heading")).toBeVisible();
  await assertShortReach(page, ".lesson-next");

  await seedProgress(page, "/chapter/6", {
    completedChapters: [1, 2, 3, 4, 5],
    currentChapter: 6,
  });
  await assertNoHorizontalOverflow(page);
  await page.getByRole("button", { name: "Small Blind", exact: true }).click();
  await expect(page.locator(".action-marker")).toBeVisible();
  for (const button of await page.locator(".position-choice").all()) {
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }

  await seedProgress(page, "/chapter/7", {
    completedChapters: [1, 2, 3, 4, 5, 6],
    currentChapter: 7,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.getByText("公共牌 × 5", { exact: true })).toBeVisible();
  await expect(page.getByText("你的底牌 × 2", { exact: true })).toBeVisible();
  await expect(page.locator(".board-select-zone button.playing-card")).toHaveCount(5);
  await expect(page.locator(".hole-select-zone button.playing-card")).toHaveCount(2);
  await assertShortReach(page, ".lesson-next");
});

test("390×844 引导决策和结业摊牌可操作且初始不泄题", async ({ page }) => {
  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
    guidedHand: 2,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator("#guided-task-heading")).toBeVisible();
  await assertShortReach(page, ".game-next");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
    graduationStep: 2,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator(".showdown-choices button")).toHaveCount(3);
  await expect(page.locator(".showdown-summary")).toHaveCount(0);
  await expect(page.locator(".game-table .card-selected")).toHaveCount(0);
  await assertShortReach(page, ".game-next");
  for (const button of await page
    .locator(".lesson-brand, .header-controls > button, .showdown-choices button")
    .all()) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test("320×568 顶部控制有可见短标签且触控目标不溢出", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await seedProgress(page, "/chapter/1", { currentChapter: 1 });
  await assertNoHorizontalOverflow(page);

  for (const label of ["静音", "跳过", "规则"]) {
    await expect(page.locator(".control-label", { hasText: label })).toBeVisible();
  }
  for (const control of await page.locator(".lesson-brand, .header-controls > button").all()) {
    const box = await control.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }

  await page.getByRole("button", { name: "其他玩家的底牌" }).first().click();
  const cardBack = await page.getByRole("button", { name: "其他玩家的底牌" }).first().boundingBox();
  expect(cardBack!.width).toBeGreaterThanOrEqual(44);

  await seedProgress(page, "/course", {});
  await assertNoHorizontalOverflow(page);
  const mapBrand = await page.getByRole("link", { name: "河牌教练" }).boundingBox();
  expect(mapBrand!.width).toBeGreaterThanOrEqual(44);
  expect(mapBrand!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator(".chapter-card.chapter-locked").first()).toHaveCSS("opacity", "1");

  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
  });
  const dashCornerScores = await page.evaluate(() => {
    const dashInset = 9;
    const table = document.querySelector(".hand-groups-table")!.getBoundingClientRect();
    const dash = {
      height: table.height - dashInset * 2,
      left: table.left + dashInset,
      top: table.top + dashInset,
      width: table.width - dashInset * 2,
    };
    const radiusX = dash.width * 0.42;
    const radiusY = dash.height * 0.15;
    const score = (x: number, y: number) => {
      const localX = x - dash.left;
      const localY = y - dash.top;
      const centerX =
        localX < radiusX ? radiusX : localX > dash.width - radiusX ? dash.width - radiusX : null;
      const centerY =
        localY < radiusY ? radiusY : localY > dash.height - radiusY ? dash.height - radiusY : null;
      if (centerX === null || centerY === null) return 0;
      return ((localX - centerX) / radiusX) ** 2 + ((localY - centerY) / radiusY) ** 2;
    };
    return [...document.querySelectorAll(".hand-group-heading, .hand-example")].flatMap(
      (element) => {
        const rect = element.getBoundingClientRect();
        return [
          score(rect.left, rect.top),
          score(rect.right, rect.top),
          score(rect.left, rect.bottom),
          score(rect.right, rect.bottom),
        ];
      },
    );
  });
  expect(Math.max(...dashCornerScores)).toBeLessThanOrEqual(0.8);
  await page.getByRole("button", { name: "连续与组合" }).click();
  await page.getByRole("button", { name: "顶级牌型" }).click();
  await assertNoHorizontalOverflow(page);
  await assertSingleLineText(page, ".group-buttons button");
  await expect(page.locator(".group-buttons button[data-viewed='true']")).toHaveCount(3);
});
