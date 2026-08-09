import { expect, test } from "@playwright/test";
import { seedProgress } from "./helpers";

test("English locale covers navigation, lesson content, feedback, and persists", async ({
  page,
}) => {
  await page.goto("/#/");
  await page.getByRole("button", { name: "Switch to English" }).click();

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("River Coach | Learn Texas Hold’em");
  await expect(page.getByRole("heading", { name: "River Coach" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Start learning" })).toBeVisible();
  await page.getByRole("link", { name: "Start learning" }).click();
  await expect(page.getByRole("heading", { name: "Reading the Table" })).toBeVisible();
  await page
    .locator(".chapter-card")
    .filter({ hasText: "Reading the Table" })
    .getByRole("button", { name: "Start" })
    .click();

  await expect(page.getByRole("heading", { name: "Find your two hole cards" })).toBeVisible();
  await page.getByRole("button", { name: "Hearts A", exact: true }).click();
  await page.getByRole("button", { name: "Clubs K", exact: true }).click();
  await expect(page.locator(".feedback-correct")).toContainText("These two private cards");

  await page.getByRole("button", { name: "切换至简体中文" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await expect(page.getByRole("heading", { name: "找到你的两张底牌" })).toBeVisible();
});

test("English locale translates guided-game rules feedback", async ({ page }) => {
  await page.goto("/#/");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await seedProgress(page, "/guided", { completedChapters: [1, 2, 3, 4, 5, 6, 7] });

  await expect(page.getByText("Chapter 8 · Guided play", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator(".feedback-illegal")).toContainText(
    "Your opponent has bet 50, so you cannot check.",
  );
});
