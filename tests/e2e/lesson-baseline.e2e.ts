import { expect, test } from "@playwright/test";
import { seedProgress } from "./helpers";

const exercises = [
  { chapter: 2, step: 1, title: "牌面对应哪个名称？", table: "generic-table" },
  { chapter: 7, step: 0, title: "使用两张底牌", table: "best-five-table" },
  { chapter: 4, step: 1, title: "排列牌局阶段", table: "sequence-table" },
  { chapter: 1, step: 0, title: "找到你的两张底牌", table: "scene-one-table" },
  { chapter: 1, step: 1, title: "发出并识别公共牌", table: "scene-one-table" },
  { chapter: 1, step: 2, title: "找到底池和庄家标记", table: "table-parts-table" },
  { chapter: 2, step: 0, title: "分组认识十种牌型", table: "hand-groups-table" },
  { chapter: 3, step: 0, title: "谁赢得底池？", table: "showdown-table" },
  { chapter: 4, step: 0, title: "推进一手牌局", table: "street-table" },
  { chapter: 5, step: 0, title: "面对下注选择行动", table: "action-table" },
  { chapter: 5, step: 2, title: "五种行动速查", table: "glossary-table" },
] as const;

test("每种练习分派保留当前 DOM 契约和一次代表性交互", async ({ page }) => {
  for (const exercise of exercises) {
    await seedProgress(page, `/chapter/${exercise.chapter}`, {
      completedChapters: Array.from({ length: exercise.chapter - 1 }, (_, index) => index + 1),
      currentChapter: exercise.chapter,
      currentStep: exercise.step,
    });

    const column = page.locator(".table-column");
    const table = column.locator(":scope > .poker-table");
    await expect(page.locator("#task-heading")).toHaveText(exercise.title);
    await expect(column.locator(":scope > *")).toHaveCount(2);
    await expect(table).toHaveCount(1);
    await expect(table).toHaveClass(new RegExp(`\\b${exercise.table}\\b`));
    await expect(column.locator(":scope > .coach-panel")).toHaveCount(1);

    switch (exercise.title) {
      case "牌面对应哪个名称？":
        await page.getByRole("button", { name: "一对", exact: true }).click();
        await expect(page.locator(".feedback-correct")).toBeVisible();
        break;
      case "使用两张底牌":
        await page.getByRole("button", { name: "黑桃 A", exact: true }).click();
        await expect(page.getByRole("button", { name: "黑桃 A，已选择" })).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        break;
      case "排列牌局阶段":
        await page.getByRole("button", { name: "翻牌前", exact: true }).click();
        await expect(table.locator("li")).toHaveText("翻牌前");
        break;
      case "找到你的两张底牌":
        await page.locator(".active-seat button.playing-card").first().click();
        await expect(page.locator(".active-seat button[aria-pressed='true']")).toHaveCount(1);
        break;
      case "发出并识别公共牌":
        await page.getByRole("button", { name: /继续发牌：翻牌/ }).click();
        await expect(table.locator(".board-zone .playing-card")).toHaveCount(3);
        break;
      case "找到底池和庄家标记":
        await page.locator(".table-part-button").click();
        await expect(page.locator(".table-part-button")).toHaveAttribute("aria-pressed", "true");
        break;
      case "分组认识十种牌型":
        await page.getByRole("button", { name: "连续与组合" }).click();
        await expect(table.locator(".hand-group-heading strong")).toHaveText("连续与组合");
        break;
      case "谁赢得底池？":
        await page.getByRole("button", { name: "玩家 B", exact: true }).click();
        await expect(page.locator(".feedback-incorrect")).toBeVisible();
        break;
      case "推进一手牌局":
        await page.locator(".submit-answer").click();
        await expect(table.locator(".board-zone .playing-card")).toHaveCount(3);
        break;
      case "面对下注选择行动":
        await page.getByRole("button", { name: /Fold/ }).click();
        await expect(page.getByRole("status")).toBeVisible();
        break;
      case "五种行动速查":
        await page.locator(".glossary-list button").first().click();
        await expect(table).toHaveAttribute("data-action", "fold");
        break;
    }
  }
});

test("响应式规则保持后置覆盖基础规则", async ({ page }) => {
  for (const width of [759, 760, 999, 1000]) {
    await page.setViewportSize({ width, height: 1000 });
    await seedProgress(page, "/chapter/1", { currentChapter: 1, currentStep: 1 });

    const table = page.locator(".poker-table");
    const panel = page.locator(".coach-panel");
    const styles = await Promise.all(
      [table, panel].map((locator) =>
        locator.evaluate((element) => {
          const style = getComputedStyle(element);
          return { minHeight: style.minHeight, padding: style.padding };
        }),
      ),
    );

    expect(styles[0]!.minHeight).toBe(width < 760 ? "368px" : width < 1000 ? "544px" : "880px");
    expect(styles[1]!.padding).toBe(width < 760 ? "12px" : width < 1000 ? "13.6px" : "24px");
  }
});
