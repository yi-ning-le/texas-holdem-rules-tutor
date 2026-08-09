import { expect, test } from "@playwright/test";
import { completeCurrentExercise } from "./helpers";

test("从首页实际完成 25 题、三手引导与独立结业牌局", async ({ page }) => {
  await page.goto("/#/");
  await expect(page.getByText("约 25 分钟", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "开始学习" }).click();
  await expect(page).toHaveURL(/#\/course$/);
  await page.locator(".chapter-card").filter({ hasText: "认识牌桌" }).getByRole("button").click();

  const chapterSizes = [3, 4, 5, 3, 3, 4, 3];
  for (const [chapterIndex, size] of chapterSizes.entries()) {
    for (let exercise = 0; exercise < size; exercise += 1) await completeCurrentExercise(page);
    await expect(page).toHaveURL(new RegExp(`#\\/chapter\\/${chapterIndex + 1}\\/summary$`));
    await page.locator(".summary-actions .button-primary").click();
  }

  await expect(page).toHaveURL(/#\/guided$/);
  await page.getByRole("button", { name: "Check · 过牌" }).click();
  await expect(page.locator(".feedback-illegal")).toBeVisible();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await expect(page.locator(".feedback-legal-but-off-target")).toBeVisible();
  await page.getByRole("button", { name: "Fold · 弃牌" }).click();
  await page.locator(".game-next").click();
  await page.getByRole("button", { name: "Check · 过牌" }).click();
  await page.locator(".game-next").click();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await page.locator(".game-next").click();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await expect(page.locator(".feedback-correct")).toBeVisible();
  await page.locator(".game-next").click();

  await expect(page).toHaveURL(/#\/chapter\/8\/summary$/);
  await page.locator(".summary-actions .button-primary").click();
  await page.getByRole("button", { name: "Check · 过牌" }).click();
  await expect(page.locator(".feedback-illegal")).toBeVisible();
  await page.getByRole("button", { name: "Fold · 弃牌" }).click();
  await expect(page.locator(".feedback-legal-but-off-target")).toBeVisible();
  await page.getByRole("button", { name: "重开本手并完成到摊牌" }).click();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await page.locator(".game-next").click();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await page.locator(".game-next").click();
  await expect(page.locator(".showdown-summary")).toHaveCount(0);
  await page.getByRole("button", { name: "我赢" }).click();
  await expect(page.locator(".feedback-incorrect")).toBeVisible();
  await page.getByRole("button", { name: "对手赢" }).click();
  await page.locator(".game-next").click();

  await expect(page).toHaveURL(/#\/learning-summary$/);
  await expect(page.getByRole("heading", { name: /8 \/ 8 章/ })).toBeVisible();
  await expect(page.getByText("本手告负", { exact: true })).toBeVisible();
  await expect(page.getByText("达成", { exact: true })).toBeVisible();
});
