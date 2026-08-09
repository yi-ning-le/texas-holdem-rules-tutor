import { expect, type Page } from "@playwright/test";

export const storageKey = "holdem-tutor:progress:v2";

export type ProgressFixture = {
  currentChapter: number;
  currentStep: number;
  completedChapters: number[];
  errors: Record<string, number>;
  muted: boolean;
  motionDisabled: boolean;
  guidedHand: number;
  guidedDecision: number;
  graduationStep: number;
  graduationCompleted: boolean;
  graduationResult: "win" | "loss" | "tie" | null;
  courseAchieved: boolean;
};

export const baseProgress: ProgressFixture = {
  currentChapter: 1,
  currentStep: 0,
  completedChapters: [] as number[],
  errors: {},
  muted: false,
  motionDisabled: false,
  guidedHand: 0,
  guidedDecision: 0,
  graduationStep: 0,
  graduationCompleted: false,
  graduationResult: null,
  courseAchieved: false,
};

export async function seedProgress(page: Page, route: string, patch: Partial<ProgressFixture>) {
  await page.goto("/#/");
  await page.evaluate(
    ({ key, state }) => localStorage.setItem(key, JSON.stringify({ state, version: 3 })),
    { key: storageKey, state: { ...baseProgress, ...patch } },
  );
  await page.goto(`/?fixture=${Date.now()}#${route}`);
}

async function chooseCards(page: Page, names: string[]) {
  for (const name of names) await page.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: "提交五张牌" }).click();
}

export async function completeCurrentExercise(page: Page) {
  const title = await page.locator("#task-heading").textContent();
  switch (title) {
    case "找到你的两张底牌":
      await page.locator(".active-seat button.playing-card").first().click();
      await page.locator(".active-seat button.playing-card").last().click();
      break;
    case "发出并识别公共牌":
      for (let index = 0; index < 3; index += 1)
        await page.getByRole("button", { name: /继续发牌/ }).click();
      for (const card of await page.locator(".board-zone button.playing-card").all())
        await card.click();
      break;
    case "找到底池和庄家标记":
      await page.locator(".table-part-button").click();
      await page.locator(".dealer-button").click();
      await expect(page.locator(".table-parts-board .card-selected")).toHaveCount(5);
      await expect(page.locator(".table-parts-hole .card-selected")).toHaveCount(2);
      await expect(page.getByText(/七张同时高亮/)).toBeVisible();
      break;
    case "分组认识十种牌型":
      for (const button of await page.locator(".group-buttons button").all()) await button.click();
      break;
    case "牌面对应哪个名称？":
      await page.getByRole("button", { name: "一对", exact: true }).click();
      break;
    case "哪个牌型更大？":
      await page.getByRole("button", { name: "葫芦", exact: true }).click();
      break;
    case "选出目标顺子":
      await chooseCards(page, ["黑桃 A", "方片 K", "梅花 Q", "红桃 J", "黑桃 10"]);
      break;
    case "谁赢得底池？":
    case "一对相同时比较踢脚":
    case "两对先比较较大的对子":
      await page.getByRole("button", { name: "玩家 A", exact: true }).click();
      break;
    case "A 也可以当作 1":
      await page.getByRole("button", { name: "5 高顺子", exact: true }).click();
      break;
    case "同花不比较花色":
      await page.getByRole("button", { name: "平局", exact: true }).click();
      break;
    case "推进一手牌局":
      for (let index = 0; index < 4; index += 1) await page.locator(".submit-answer").click();
      break;
    case "排列牌局阶段":
      for (const name of ["翻牌前", "翻牌", "转牌", "河牌", "摊牌"])
        await page.getByRole("button", { name, exact: true }).click();
      await page.getByRole("button", { name: "检查顺序" }).click();
      break;
    case "根据公共牌判断阶段":
      await page.getByRole("button", { name: "转牌", exact: true }).click();
      break;
    case "面对下注选择行动":
      await page.getByRole("button", { name: /Call 50/ }).click();
      break;
    case "无人下注时可以过牌":
      await page.getByRole("button", { name: "Check", exact: true }).click();
      break;
    case "五种行动速查":
      for (const button of await page.locator(".glossary-list button").all()) await button.click();
      break;
    case "Button、SB 与 BB":
      await page.getByRole("button", { name: "Small Blind", exact: true }).click();
      await expect(page.locator(".position-table > .position-choice")).toHaveCount(3);
      await expect(page.locator(".action-marker")).toContainText("Small Blind 正确位置");
      break;
    case "翻牌前谁先行动？":
      await page.getByRole("button", { name: "BB 左侧玩家", exact: true }).click();
      await expect(page.locator(".action-marker")).toHaveText("▶ 当前行动");
      break;
    case "翻牌后谁先行动？":
      await page.getByRole("button", { name: "Button 左侧玩家", exact: true }).click();
      await expect(page.locator(".action-marker")).toHaveText("▶ 当前行动");
      break;
    case "一轮下注何时结束？":
      await page
        .getByRole("button", { name: "仍能行动者已跟齐；其他人已弃牌或全押", exact: true })
        .click();
      break;
    case "使用两张底牌":
      await chooseCards(page, ["黑桃 A", "红桃 A", "方片 A", "梅花 K", "方片 K"]);
      break;
    case "只使用一张底牌":
      await chooseCards(page, ["黑桃 A", "梅花 K", "方片 Q", "黑桃 J", "梅花 10"]);
      break;
    case "完全使用公共牌":
      await chooseCards(page, ["梅花 A", "方片 K", "黑桃 Q", "红桃 J", "梅花 10"]);
      break;
    default:
      throw new Error(`未覆盖练习：${title}`);
  }
  await expect(page.locator(".feedback-correct")).toBeVisible();
  await page.locator(".lesson-next").click();
}

export async function assertNoHorizontalOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
}

export async function assertSingleLineText(page: Page, selector: string) {
  const metrics = await page.locator(selector).evaluateAll((elements) =>
    elements.map((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return {
        fits: element.scrollWidth <= element.clientWidth,
        lines: new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size,
      };
    }),
  );
  expect(metrics.length).toBeGreaterThan(0);
  expect(metrics).toEqual(metrics.map(() => ({ fits: true, lines: 1 })));
}

export async function tabTo(page: Page, accessibleName: string) {
  for (let index = 0; index < 40; index += 1) {
    const name = await page.evaluate(() => {
      const active = document.activeElement;
      return active?.getAttribute("aria-label") ?? active?.textContent?.trim() ?? "";
    });
    if (name === accessibleName || name.startsWith(accessibleName)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab 顺序中未找到：${accessibleName}`);
}
