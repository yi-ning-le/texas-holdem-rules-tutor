import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  assertNoHorizontalOverflow,
  assertSingleLineText,
  seedProgress,
  tabTo,
  type ProgressFixture,
} from "./helpers";

test("Hash 守卫、章节与牌局刷新恢复、完成重定向和重玩", async ({ page }) => {
  await page.goto("/#/guided");
  await expect(page).toHaveURL(/#\/course$/);

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
    currentStep: 1,
  });
  await page.reload();
  await expect(page.locator("#task-heading")).toHaveText("一对相同时比较踢脚");

  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
    guidedHand: 1,
    guidedDecision: 1,
  });
  await page.reload();
  await expect(page.locator("#guided-task-heading")).toHaveText("面对下注继续");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
    graduationStep: 1,
  });
  await page.reload();
  await expect(page.locator("#graduation-task-heading")).toHaveText("翻牌面对持续下注");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
    graduationStep: 3,
    graduationCompleted: true,
    graduationResult: "loss",
    courseAchieved: true,
  });
  await expect(page).toHaveURL(/#\/learning-summary$/);
  await page.getByRole("button", { name: "重玩结业牌局" }).click();
  await expect(page).toHaveURL(/#\/graduation$/);
  await expect(page.locator("#graduation-task-heading")).toHaveText("翻牌前面对加注");
  await expect(page.getByRole("button", { name: "Call · 跟注" })).toBeEnabled();
});

test("跳过和重播只重启动画，不重复业务动作", async ({ page }) => {
  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
  });
  await page.getByRole("button", { name: "跳过动画" }).click();
  await expect(page.locator("main.lesson-shell")).toHaveClass(/motion-disabled/);
  await page.getByRole("button", { name: "Fold · 弃牌" }).click();
  await expect(page.locator(".feedback-correct")).toContainText("Fold 合法");
  await expect(page.getByRole("button", { name: "Fold · 弃牌" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const pot = await page.locator(".game-facts").textContent();
  const oldLayout = await page.locator(".game-layout").elementHandle();
  await page.getByRole("button", { name: "重播动画" }).click();
  await expect(page.locator("main.lesson-shell")).not.toHaveClass(/motion-disabled/);
  await expect(page.locator(".feedback-correct")).toContainText("Fold 合法");
  await expect(page.getByRole("button", { name: "Fold · 弃牌" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await page.locator(".game-facts").textContent()).toBe(pot);
  expect(await oldLayout!.evaluate((element) => element.isConnected)).toBe(false);
  await expect(page.locator(".game-next")).toBeEnabled();

  await seedProgress(page, "/chapter/7", {
    completedChapters: [1, 2, 3, 4, 5, 6],
    currentChapter: 7,
  });
  await page.getByRole("button", { name: "跳过动画" }).click();
  await page.getByRole("button", { name: "方片 A", exact: true }).click();
  await page.getByRole("button", { name: "重播动画" }).click();
  await expect(page.getByRole("button", { name: "方片 A，已选择" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
  });
  await page.getByRole("button", { name: "跳过动画" }).click();
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await expect(page.getByRole("button", { name: "Call · 跟注" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const graduationPot = await page.locator(".game-facts").textContent();
  const oldGraduationLayout = await page.locator(".game-layout").elementHandle();
  await page.getByRole("button", { name: "重播动画" }).click();
  await expect(page.locator(".feedback-correct")).toContainText("Call 40 合法");
  await expect(page.getByRole("button", { name: "Call · 跟注" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await page.locator(".game-facts").textContent()).toBe(graduationPot);
  expect(await oldGraduationLayout!.evaluate((element) => element.isConnected)).toBe(false);
  await expect(page.locator(".game-next")).toBeEnabled();
});

test("答案和行动保留最后选择，并在完成后只突出所选项", async ({ page }) => {
  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
    currentStep: 1,
  });
  const choiceA = page.getByRole("button", { name: "玩家 A", exact: true });
  const choiceB = page.getByRole("button", { name: "玩家 B", exact: true });
  await choiceB.click();
  await expect(choiceB).toHaveAttribute("aria-pressed", "true");
  expect(await choiceB.evaluate((button) => getComputedStyle(button).borderColor)).not.toBe(
    await choiceA.evaluate((button) => getComputedStyle(button).borderColor),
  );
  await choiceA.click();
  await expect(choiceA).toHaveAttribute("aria-pressed", "true");
  await expect(choiceA).toBeDisabled();
  await expect(choiceB).toBeDisabled();
  expect(await choiceA.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");
  expect(await choiceB.evaluate((button) => getComputedStyle(button).opacity)).toBe("0.45");

  await seedProgress(page, "/chapter/5", {
    completedChapters: [1, 2, 3, 4],
    currentChapter: 5,
  });
  const callFold = page.getByRole("button", { name: /^Fold/ });
  const callCorrect = page.getByRole("button", { name: /^Call 50/ });
  await callFold.click();
  await expect(callFold).toHaveAttribute("aria-pressed", "true");
  await callCorrect.click();
  await expect(callCorrect).toHaveAttribute("aria-pressed", "true");
  await expect(callCorrect).toBeDisabled();
  await expect(callFold).toBeDisabled();
  expect(await callCorrect.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");
  expect(await callFold.evaluate((button) => getComputedStyle(button).opacity)).toBe("0.45");

  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
  });
  const guidedCheck = page.getByRole("button", { name: "Check · 过牌" });
  const guidedFold = page.getByRole("button", { name: "Fold · 弃牌" });
  await guidedCheck.click();
  await expect(guidedCheck).toHaveAttribute("aria-pressed", "true");
  await guidedFold.click();
  await expect(guidedFold).toHaveAttribute("aria-pressed", "true");
  await expect(guidedFold).toBeDisabled();
  expect(await guidedFold.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");
  await page.locator(".game-next").click();
  await expect(guidedFold).toHaveAttribute("aria-pressed", "false");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
  });
  const graduationCheck = page.getByRole("button", { name: "Check · 过牌" });
  const graduationCall = page.getByRole("button", { name: "Call · 跟注" });
  await graduationCheck.click();
  await expect(graduationCheck).toHaveAttribute("aria-pressed", "true");
  await graduationCall.click();
  await expect(graduationCall).toHaveAttribute("aria-pressed", "true");
  await expect(graduationCall).toBeDisabled();
  expect(await graduationCall.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");
  await page.locator(".game-next").click();
  await expect(graduationCall).toHaveAttribute("aria-pressed", "false");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
  });
  const restartFold = page.getByRole("button", { name: "Fold · 弃牌" });
  await restartFold.click();
  await expect(restartFold).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "重开本手并完成到摊牌" }).click();
  await expect(restartFold).toHaveAttribute("aria-pressed", "false");

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
    graduationStep: 2,
  });
  const hero = page.getByRole("button", { name: "我赢" });
  const opponent = page.getByRole("button", { name: "对手赢" });
  await hero.click();
  await expect(hero).toHaveAttribute("aria-pressed", "true");
  await opponent.click();
  await expect(opponent).toHaveAttribute("aria-pressed", "true");
  await expect(opponent).toBeDisabled();
  await expect(hero).toBeDisabled();
  expect(await opponent.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");
  expect(await hero.evaluate((button) => getComputedStyle(button).opacity)).toBe("0.45");
});

test("引导与结业摊牌只高亮真实赢家的五张牌", async ({ page }) => {
  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
    guidedHand: 2,
  });
  const guidedHero = page.locator(".game-hero");
  const guidedOpponent = page.locator(".game-opponent");
  await expect(page.locator(".game-player.showdown-nonwinner")).toHaveCount(0);
  await page.getByRole("button", { name: "Call · 跟注" }).click();
  await expect(page.locator(".game-table .card-selected")).toHaveCount(5);
  await expect(guidedHero.locator(".card-selected")).toHaveCount(2);
  await expect(page.locator(".game-board .card-selected")).toHaveCount(3);
  await expect(guidedOpponent.locator(".card-selected")).toHaveCount(0);
  await expect(guidedOpponent).toHaveClass(/showdown-nonwinner/);
  await expect(guidedHero).not.toHaveClass(/showdown-nonwinner/);
  expect(await guidedOpponent.evaluate((seat) => getComputedStyle(seat).opacity)).toBe("0.78");
  expect(
    await page.locator(".game-board").evaluate((board) => getComputedStyle(board).opacity),
  ).toBe("1");
  for (const card of await guidedOpponent.locator(".playing-card").all())
    await expect(card).toBeVisible();
  for (const label of ["黑桃 A", "黑桃 Q", "方片 A", "红桃 Q", "梅花 Q"])
    await expect(page.locator(`.game-table [aria-label="${label}"]`)).toHaveClass(/card-selected/);
  for (const label of ["方片 Q", "方片 6", "梅花 6"])
    await expect(page.locator(`.game-table [aria-label="${label}"]`)).not.toHaveClass(
      /card-selected/,
    );

  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
    graduationStep: 2,
  });
  const graduationHero = page.locator(".game-hero");
  const graduationOpponent = page.locator(".game-opponent");
  await expect(page.locator(".game-table .card-selected")).toHaveCount(0);
  await expect(page.locator(".game-player.showdown-nonwinner")).toHaveCount(0);
  await page.getByRole("button", { name: "我赢" }).click();
  await expect(page.locator(".feedback-incorrect")).toBeVisible();
  await expect(page.locator(".game-table .card-selected")).toHaveCount(5);
  await expect(graduationHero.locator(".card-selected")).toHaveCount(0);
  await expect(graduationOpponent.locator(".card-selected")).toHaveCount(2);
  await expect(page.locator(".game-board .card-selected")).toHaveCount(3);
  await expect(graduationHero).toHaveClass(/showdown-nonwinner/);
  await expect(graduationOpponent).not.toHaveClass(/showdown-nonwinner/);
  expect(await graduationHero.evaluate((seat) => getComputedStyle(seat).opacity)).toBe("0.78");
  expect(
    await graduationHero
      .locator(":scope > span")
      .evaluate((label) => getComputedStyle(label).borderTopColor),
  ).toBe("rgb(79, 97, 113)");
  expect(
    await graduationHero
      .locator(":scope > span")
      .evaluate((label) => getComputedStyle(label).color),
  ).toBe("rgb(183, 192, 199)");
  expect(
    await page.locator(".game-board").evaluate((board) => getComputedStyle(board).opacity),
  ).toBe("1");
  for (const card of await graduationHero.locator(".playing-card").all())
    await expect(card).toBeVisible();
  for (const label of ["红桃 K", "方片 K", "方片 J", "梅花 8", "红桃 5"])
    await expect(page.locator(`.game-table [aria-label="${label}"]`)).toHaveClass(/card-selected/);
  for (const label of ["梅花 A", "梅花 J", "黑桃 2", "方片 3"])
    await expect(page.locator(`.game-table [aria-label="${label}"]`)).not.toHaveClass(
      /card-selected/,
    );
});

test("课内行动按钮位于教练面板并保持两列", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 779 });
  await seedProgress(page, "/chapter/5", {
    completedChapters: [1, 2, 3, 4],
    currentChapter: 5,
  });

  const panel = page.locator(".coach-panel");
  const buttons = page.locator(".lesson-action-buttons button");
  await expect(panel.locator(".lesson-action-buttons")).toHaveCount(1);
  await expect(page.locator(".poker-table .lesson-action-buttons")).toHaveCount(0);
  await expect(buttons).toHaveCount(4);
  await assertNoHorizontalOverflow(page);

  const panelBox = await panel.boundingBox();
  expect(panelBox).not.toBeNull();
  const desktopButtons = await buttons.all();
  const desktopBoxes = await Promise.all(desktopButtons.map((button) => button.boundingBox()));
  expect(desktopBoxes.every((box) => box !== null)).toBe(true);
  for (const button of desktopButtons) {
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(panelBox!.x - 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width + 1);
    expect(box!.y).toBeGreaterThanOrEqual(panelBox!.y - 1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(panelBox!.y + panelBox!.height + 1);
  }
  expect(Math.abs(desktopBoxes[0]!.y - desktopBoxes[1]!.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(desktopBoxes[2]!.y - desktopBoxes[3]!.y)).toBeLessThanOrEqual(1);
  expect(desktopBoxes[2]!.y).toBeGreaterThan(desktopBoxes[0]!.y);

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
  const mobileBoxes = await Promise.all(
    (await buttons.all()).map((button) => button.boundingBox()),
  );
  expect(mobileBoxes.every((box) => box !== null)).toBe(true);
  expect(Math.abs(mobileBoxes[0]!.y - mobileBoxes[1]!.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(mobileBoxes[2]!.y - mobileBoxes[3]!.y)).toBeLessThanOrEqual(1);
  expect(mobileBoxes[2]!.y).toBeGreaterThan(mobileBoxes[0]!.y);
  await buttons.first().click();
  await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
});

test("五种行动以具体牌桌状态展示结果并保留查看历史", async ({ page }) => {
  await seedProgress(page, "/chapter/5", {
    completedChapters: [1, 2, 3, 4],
    currentChapter: 5,
    currentStep: 2,
  });

  const table = page.locator(".glossary-table");
  const list = page.locator(".glossary-list");
  const actions = list.getByRole("button");
  const hero = table.locator(".glossary-hero");
  const status = table.locator(".glossary-status");
  await expect(table).not.toHaveAttribute("aria-live", "polite");
  await expect(status).toHaveAttribute("role", "status");
  await expect(status).toHaveAttribute("aria-live", "polite");
  await expect(status).toHaveAttribute("aria-atomic", "true");
  await expect(table).toHaveAttribute("data-action", "neutral");
  await expect(table.locator(".glossary-opponent > strong")).toHaveText("等待行动");
  await expect(table.locator(".glossary-pot")).toContainText("100");
  await expect(table.locator(".glossary-hole-cards .playing-card")).toHaveCount(2);
  await expect(table.locator(".glossary-investment strong")).toHaveText("本次投入 0");
  await expect(table.locator(".glossary-investment")).toHaveAttribute("data-chips", "0");
  await expect(table.locator(".glossary-investment-chips span")).toHaveCount(0);
  await expect(table.locator(".glossary-stack small")).toHaveText("剩余筹码 500");
  await expect(table).toContainText("选择右侧行动，查看固定教学场景。");
  await expect(table.locator(".glossary-count")).toHaveCount(0);
  await expect(table).not.toContainText(/\b\d\s*\/\s*5\b/);
  await expect(actions).toHaveCount(5);
  await expect(list.locator("button[aria-pressed='true']")).toHaveCount(0);
  const initialCheck = actions.first().locator(".glossary-check");
  await expect(initialCheck).toHaveCSS("visibility", "hidden");
  expect(await initialCheck.boundingBox()).not.toBeNull();
  await expect(actions.first()).toHaveAttribute("aria-label", /。未查看$/);
  const initialTitleBox = await actions.first().locator("strong").boundingBox();
  expect(initialTitleBox).not.toBeNull();

  const glossary = [
    {
      id: "fold",
      name: "Fold · 弃牌",
      opponent: "已下注 50",
      pot: 150,
      invested: 0,
      chips: 0,
      stack: 500,
      effect: "你已弃牌，底池 150 归对手。",
      folded: true,
    },
    {
      id: "check",
      name: "Check · 过牌",
      opponent: "无人下注",
      pot: 100,
      invested: 0,
      chips: 0,
      stack: 500,
      effect: "你过牌，行动交给对手。",
      folded: false,
    },
    {
      id: "call",
      name: "Call · 跟注",
      opponent: "已下注 50",
      pot: 200,
      invested: 50,
      chips: 1,
      stack: 450,
      effect: "你跟注 50，当前底池 200。",
      folded: false,
    },
    {
      id: "raise",
      name: "Raise · 加注",
      opponent: "已下注 50",
      pot: 300,
      invested: 150,
      chips: 3,
      stack: 350,
      effect: "你加注到 150，等待对手回应。",
      folded: false,
    },
    {
      id: "all-in",
      name: "All-in · 全押",
      opponent: "已下注 50",
      pot: 650,
      invested: 500,
      chips: 5,
      stack: 0,
      effect: "你已全押，等待对手回应；底池尚未结算。",
      folded: false,
    },
  ] as const;
  for (const [index, scenario] of glossary.entries()) {
    const { id, name, opponent, pot, invested, chips, stack, effect, folded } = scenario;
    const action = list.getByRole("button", { name: new RegExp(name) });
    await action.click();
    await expect(table).toHaveAttribute("data-action", id);
    await expect(table).toContainText(name);
    await expect(table).toContainText(effect);
    await expect(table).not.toContainText(/\b\d\s*\/\s*5\b/);
    await expect(table.locator(".glossary-opponent > strong")).toHaveText(opponent);
    await expect(table.locator(".glossary-pot")).toContainText(String(pot));
    await expect(table.locator(".glossary-investment strong")).toHaveText(`本次投入 ${invested}`);
    await expect(table.locator(".glossary-investment")).toHaveAttribute(
      "data-chips",
      String(chips),
    );
    await expect(table.locator(".glossary-investment-chips span")).toHaveCount(chips);
    await expect(table.locator(".glossary-stack small")).toHaveText(`剩余筹码 ${stack}`);
    await expect(table.locator(".glossary-hole-cards .playing-card")).toHaveCount(2);
    await expect(action).toHaveAttribute("aria-pressed", "true");
    await expect(action).toHaveAttribute("data-viewed", "true");
    await expect(action).toHaveAttribute("aria-label", /。已查看，当前演示$/);
    await expect(action.locator(".glossary-check")).toBeVisible();
    await expect(action.locator(".glossary-check")).toHaveCSS("color", "rgb(119, 214, 142)");
    await expect(action).toHaveCSS("border-color", "rgb(242, 206, 100)");
    await expect(action).toHaveCSS("background-image", /linear-gradient/);
    await expect(action).toHaveCSS("box-shadow", /rgba\(242, 206, 100/);
    await expect(list.locator("button[aria-pressed='true']")).toHaveCount(1);
    await expect(list.locator("button[data-viewed='true']")).toHaveCount(index + 1);
    await expect(list.locator("button[data-viewed='true'] .glossary-check")).toHaveCount(index + 1);
    if (index === 0) {
      const viewedTitleBox = await action.locator("strong").boundingBox();
      expect(viewedTitleBox).not.toBeNull();
      expect(Math.abs(viewedTitleBox!.x - initialTitleBox!.x)).toBeLessThanOrEqual(1);
    }
    if (folded) {
      await expect(hero).toHaveClass(/glossary-folded/);
      await expect(table.locator(".glossary-hole-cards")).toHaveAttribute(
        "aria-label",
        "你的两张底牌，已弃牌",
      );
      await expect(table.locator(".glossary-fold-result")).toBeVisible();
      await expect(table.locator(".glossary-fold-result")).toHaveText("↖ 底池 150 归对手");
    } else {
      await expect(hero).not.toHaveClass(/glossary-folded/);
      await expect(table.locator(".glossary-hole-cards")).toHaveAttribute(
        "aria-label",
        "你的两张底牌",
      );
    }
    if (stack === 0) {
      await expect(table.locator(".glossary-chip-stack")).toHaveCount(0);
      await expect(table.locator(".glossary-empty-stack")).toHaveCount(1);
    } else {
      await expect(table.locator(".glossary-chip-stack")).toHaveCount(1);
      await expect(table.locator(".glossary-empty-stack")).toHaveCount(0);
    }
  }

  await expect(page.locator(".feedback-correct")).toContainText("五种行动都已查看");
  await expect(page.getByRole("button", { name: "完成本章" })).toBeEnabled();
  await list.getByRole("button", { name: /Fold/ }).click();
  await expect(table).toHaveAttribute("data-action", "fold");
  await expect(table).toContainText("Fold · 弃牌");
  await expect(table).toContainText("你已弃牌，底池 150 归对手。");
  await expect(table).not.toContainText(/\b\d\s*\/\s*5\b/);
  await expect(list.locator("button[aria-pressed='true']")).toHaveCount(1);
  await expect(list.getByRole("button", { name: /Fold/ })).toHaveAttribute("aria-pressed", "true");
  await expect(list.locator("button[data-viewed='true']")).toHaveCount(5);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(table).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await list.getByRole("button", { name: /Call/ }).click();
  await expect(table).toHaveAttribute("data-action", "call");
  await expect(table.locator(".glossary-pot")).toContainText("200");
  await expect(list.locator("button[aria-pressed='true']")).toHaveCount(1);
  const opponent = table.locator(".glossary-opponent");
  const pot = table.locator(".glossary-pot");
  await expect(opponent).toBeVisible();
  await expect(pot).toBeVisible();
  await expect(status).toBeVisible();
  await expect(hero).toBeVisible();
  const [tableBox, opponentBox, potBox, statusBox, heroBox] = await Promise.all([
    table.boundingBox(),
    opponent.boundingBox(),
    pot.boundingBox(),
    status.boundingBox(),
    hero.boundingBox(),
  ]);
  expect(tableBox).not.toBeNull();
  expect(opponentBox).not.toBeNull();
  expect(potBox).not.toBeNull();
  expect(statusBox).not.toBeNull();
  expect(heroBox).not.toBeNull();
  for (const box of [opponentBox, potBox, statusBox, heroBox]) {
    expect(box!.x).toBeGreaterThanOrEqual(tableBox!.x - 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(tableBox!.x + tableBox!.width + 1);
    expect(box!.y).toBeGreaterThanOrEqual(tableBox!.y - 1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(tableBox!.y + tableBox!.height + 1);
  }
  expect(potBox!.y).toBeGreaterThanOrEqual(opponentBox!.y + opponentBox!.height - 1);
  expect(statusBox!.y).toBeGreaterThanOrEqual(potBox!.y + potBox!.height - 1);
  expect(heroBox!.y).toBeGreaterThanOrEqual(statusBox!.y + statusBox!.height - 1);
  expect(statusBox!.x).toBeGreaterThanOrEqual(tableBox!.x);
  expect(statusBox!.x + statusBox!.width).toBeLessThanOrEqual(tableBox!.x + tableBox!.width);
  await expect(list.getByRole("button", { name: /Call/ }).locator(".glossary-check")).toBeVisible();

  await list.getByRole("button", { name: /Fold/ }).click();
  const foldResult = table.locator(".glossary-fold-result");
  await expect(foldResult).toBeVisible();
  const [foldPotBox, foldResultBox] = await Promise.all([
    pot.boundingBox(),
    foldResult.boundingBox(),
  ]);
  expect(foldPotBox).not.toBeNull();
  expect(foldResultBox).not.toBeNull();
  expect(foldResultBox!.x).toBeGreaterThanOrEqual(foldPotBox!.x + foldPotBox!.width - 1);
  expect(foldResultBox!.x + foldResultBox!.width).toBeLessThanOrEqual(
    tableBox!.x + tableBox!.width + 1,
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(":focus")).toHaveAttribute("aria-pressed", "true");
  expect(
    await page.locator(":focus").evaluate((element) => element.matches(":focus-visible")),
  ).toBe(true);
  expect(
    await page.locator(":focus").evaluate((element) => getComputedStyle(element).outlineColor),
  ).toBe("rgb(255, 255, 255)");
});

test("答对后选牌和排序输入会锁定并保留选择状态", async ({ page }) => {
  await seedProgress(page, "/chapter/7", {
    completedChapters: [1, 2, 3, 4, 5, 6],
    currentChapter: 7,
  });
  for (const name of ["黑桃 A", "红桃 A", "方片 A", "梅花 K", "方片 K"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page.getByRole("button", { name: "提交五张牌" }).click();
  const selectedCard = page.getByRole("button", { name: "黑桃 A，已选择" });
  const unselectedCard = page.getByRole("button", { name: "黑桃 2", exact: true });
  await expect(selectedCard).toHaveAttribute("aria-pressed", "true");
  await expect(selectedCard).toBeDisabled();
  await expect(unselectedCard).toBeDisabled();
  expect(await selectedCard.evaluate((card) => getComputedStyle(card).opacity)).toBe("1");

  await seedProgress(page, "/chapter/4", {
    completedChapters: [1, 2, 3],
    currentChapter: 4,
    currentStep: 1,
  });
  for (const name of ["翻牌前", "翻牌", "转牌", "河牌", "摊牌"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page.getByRole("button", { name: "检查顺序" }).click();
  const preflop = page.getByRole("button", { name: "翻牌前", exact: true });
  await expect(preflop).toHaveAttribute("aria-pressed", "true");
  await expect(preflop).toBeDisabled();
  await expect(page.locator(".sequence-options button:disabled")).toHaveCount(5);
  expect(await preflop.evaluate((button) => getComputedStyle(button).opacity)).toBe("1");

  await seedProgress(page, "/chapter/1", { currentChapter: 1 });
  const holeCards = page.locator(".active-seat button.playing-card");
  await holeCards.first().click();
  await holeCards.last().click();
  await expect(holeCards).toHaveCount(2);
  await expect(holeCards.first()).toBeDisabled();
  await expect(holeCards.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "其他玩家的底牌" }).first()).toBeDisabled();

  await seedProgress(page, "/chapter/1", { currentChapter: 1, currentStep: 1 });
  for (let index = 0; index < 3; index += 1)
    await page.getByRole("button", { name: /继续发牌/ }).click();
  const boardCards = page.locator(".board-zone button.playing-card");
  for (const card of await boardCards.all()) await card.click();
  await expect(boardCards).toHaveCount(5);
  await expect(page.locator(".board-zone button.playing-card:disabled")).toHaveCount(5);
  await expect(page.locator(".board-zone button[aria-pressed='true']")).toHaveCount(5);
});

test("原型一同步高亮七张牌，摊牌固定展示赢家和比较结果", async ({ page }) => {
  const browserIssues: string[] = [];
  const winnerSeatLabel = page.locator(".showdown-player[data-player='A'] > span");
  page.on("console", (message) => {
    if (["warning", "error"].includes(message.type()))
      browserIssues.push(`${message.type()}: ${message.text()}`);
  });
  page.on("pageerror", (error) => browserIssues.push(`pageerror: ${error.message}`));
  await seedProgress(page, "/chapter/1", { currentChapter: 1, currentStep: 2 });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator(".table-parts-table .playing-card")).toHaveCount(7);
  await expect(page.locator(".table-parts-table .card-selected")).toHaveCount(0);
  await page.locator(".table-part-button").click();
  await page.locator(".dealer-button").click();
  await expect(page.locator(".table-parts-board .card-selected")).toHaveCount(5);
  await expect(page.locator(".table-parts-hole .card-selected")).toHaveCount(2);

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
  });
  await assertNoHorizontalOverflow(page);
  await expect(page.locator(".hand-comparison")).toHaveCount(0);
  await expect(page.locator(".showdown-table .card-selected")).toHaveCount(0);
  await page.getByRole("button", { name: "玩家 B", exact: true }).click();
  await expect(page.locator(".feedback-incorrect")).toContainText("你选择的玩家 B 是三条 9");
  await expect(page.getByRole("button", { name: "玩家 B", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(winnerSeatLabel).toBeVisible();
  await expect(winnerSeatLabel).toHaveText("✓ 胜者 · 玩家 A");
  await expect(page.locator(".showdown-table .card-selected")).toHaveCount(5);
  await expect(page.locator(".showdown-player[data-player='B']")).toHaveClass(/showdown-nonwinner/);
  await expect(page.locator(".showdown-player[data-player='B'] .card-selected")).toHaveCount(0);
  await expect(page.locator(".showdown-comparison")).toHaveText("玩家 A：顺子 > 玩家 B：三条 9");

  await page.getByRole("button", { name: "跳过动画" }).click();
  const oldLayout = await page.locator(".lesson-layout").elementHandle();
  await page.getByRole("button", { name: "重播动画" }).click();
  expect(await oldLayout!.evaluate((element) => element.isConnected)).toBe(false);
  await expect(page.getByRole("button", { name: "玩家 B", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".feedback-incorrect")).toBeVisible();

  await page.getByRole("button", { name: "玩家 A", exact: true }).click();
  await expect(page.locator(".feedback-correct")).toContainText("顺子");
  await expect(winnerSeatLabel).toBeVisible();
  await expect(winnerSeatLabel).toHaveText("✓ 胜者 · 玩家 A");
  await expect(page.locator(".showdown-table .card-selected")).toHaveCount(5);
  await expect(page.locator(".showdown-player[data-player='B']")).toHaveClass(/showdown-nonwinner/);
  await expect(page.locator(".showdown-player[data-player='B'] .card-selected")).toHaveCount(0);
  await expect(page.locator(".showdown-comparison")).toHaveText("玩家 A：顺子 > 玩家 B：三条 9");
  expect(
    await page
      .locator(".showdown-table .pot-chip")
      .evaluate((pot) => getComputedStyle(pot).animationName),
  ).toBe("none");

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
  await expect(winnerSeatLabel).toBeVisible();
  await expect(winnerSeatLabel).toHaveText("✓ 胜者 · 玩家 A");

  await page.getByRole("button", { name: "继续下一题" }).click();
  await page.getByRole("button", { name: "玩家 A", exact: true }).click();
  await expect(page.locator(".generic-table .card-selected")).toHaveCount(5);
  await expect(page.locator(".generic-table .player-top .card-selected")).toHaveCount(2);
  await expect(page.locator(".generic-table .player-bottom .card-selected")).toHaveCount(0);

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
  });
  await page.getByRole("button", { name: "平局", exact: true }).click();
  await expect(page.locator(".feedback-incorrect")).toContainText("不是平局");
  await expect(page.locator(".showdown-comparison")).toHaveText("玩家 A：顺子 > 玩家 B：三条 9");
  expect(browserIssues).toEqual([]);
});

test("prefers-reduced-motion 下反馈文字和业务状态仍存在", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedProgress(page, "/graduation", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
    guidedHand: 3,
  });
  await page.getByRole("button", { name: "Check · 过牌" }).click();
  await expect(page.locator(".feedback-illegal")).toContainText("当前不能 Check");
  expect(
    await page
      .locator(".deal-card")
      .first()
      .evaluate((card) => getComputedStyle(card).animationDuration),
  ).toBe("0.001s");

  await seedProgress(page, "/chapter/3", {
    completedChapters: [1, 2],
    currentChapter: 3,
  });
  await page.getByRole("button", { name: "玩家 B", exact: true }).click();
  await expect(page.locator(".feedback-incorrect")).toBeVisible();
  expect(
    await page
      .locator(".showdown-table .card-selected")
      .first()
      .evaluate((card) => getComputedStyle(card).animationDuration),
  ).toBe("0.001s");
});

test("牌型分组按钮在桌面完成态保持单行", async ({ page }) => {
  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
  });
  await page.getByRole("button", { name: "连续与组合" }).click();
  await page.getByRole("button", { name: "顶级牌型" }).click();
  await expect(page.locator(".feedback-correct")).toBeVisible();
  await assertSingleLineText(page, ".group-buttons button");
  await expect(page.locator(".group-buttons button[data-viewed='true']")).toHaveCount(3);
});

test("牌型比较题同时展示题干中的两种五张牌", async ({ page }) => {
  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
    currentStep: 2,
  });

  await expect(page.getByRole("article", { name: /^同花：/ })).toBeVisible();
  await expect(page.getByRole("article", { name: /^葫芦：/ })).toBeVisible();
  await expect(page.locator(".question-hands-table .playing-card")).toHaveCount(10);
  await expect(page.locator(".empty-board")).toHaveCount(0);
  const hands = await page.locator(".question-hands-table .hand-example").all();
  const [flush, fullHouse] = await Promise.all(hands.map((hand) => hand.boundingBox()));
  expect(fullHouse!.y).toBeGreaterThanOrEqual(flush!.y + flush!.height);
  const [tableBox, handListBox] = await Promise.all([
    page.locator(".question-hands-table").boundingBox(),
    page.locator(".question-hands-table .hand-list").boundingBox(),
  ]);
  expect(handListBox!.width).toBeLessThanOrEqual(512);
  expect(
    Math.abs(handListBox!.x + handListBox!.width / 2 - (tableBox!.x + tableBox!.width / 2)),
  ).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
});

test("桌面小尺寸牌的花色跟随牌宽并保持居中", async ({ page }) => {
  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
  });

  const metrics = await page.locator(".hand-example .playing-card").evaluateAll((cards) =>
    cards.map((card) => {
      const cardRect = card.getBoundingClientRect();
      const suit = card.querySelector<HTMLElement>(".card-suit")!;
      const suitRect = suit.getBoundingClientRect();
      const corner = card.querySelector<HTMLElement>(".card-corner")!;
      return {
        label: card.getAttribute("aria-label"),
        centerOffset: Math.hypot(
          suitRect.x + suitRect.width / 2 - (cardRect.x + cardRect.width / 2),
          suitRect.y + suitRect.height / 2 - (cardRect.y + cardRect.height / 2),
        ),
        suitFontRatio: Number.parseFloat(getComputedStyle(suit).fontSize) / cardRect.width,
        cornerFontRatio: Number.parseFloat(getComputedStyle(corner).fontSize) / cardRect.width,
        suitInside:
          suitRect.left >= cardRect.left &&
          suitRect.top >= cardRect.top &&
          suitRect.right <= cardRect.right &&
          suitRect.bottom <= cardRect.bottom,
      };
    }),
  );

  expect(metrics).toHaveLength(20);
  for (const metric of metrics) {
    expect(metric.suitInside, metric.label ?? undefined).toBe(true);
    expect(metric.centerOffset, metric.label ?? undefined).toBeLessThanOrEqual(1);
    expect(metric.suitFontRatio, metric.label ?? undefined).toBeLessThanOrEqual(0.6);
    expect(metric.cornerFontRatio, metric.label ?? undefined).toBeLessThanOrEqual(0.3);
  }
});

test("仅用 Tab、Shift+Tab、Enter、Space 完成代表性键盘路径", async ({ page }) => {
  await seedProgress(page, "/chapter/2", {
    completedChapters: [1],
    currentChapter: 2,
    currentStep: 1,
  });
  await tabTo(page, "一对");
  expect(
    await page.locator(":focus").evaluate((element) => element.matches(":focus-visible")),
  ).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.locator(".feedback-correct")).toBeVisible();
  await tabTo(page, "打开规则帮助");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("aria-label", "打开规则帮助");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "规则速查" })).toBeVisible();
  await tabTo(page, "关闭规则帮助");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator(":focus")).toHaveAttribute("aria-label", "打开规则帮助");

  await seedProgress(page, "/chapter/7", {
    completedChapters: [1, 2, 3, 4, 5, 6],
    currentChapter: 7,
  });
  for (const name of ["方片 A", "梅花 K", "方片 K", "黑桃 A", "红桃 A"]) {
    await tabTo(page, name);
    await page.keyboard.press("Space");
  }
  await expect(page.getByRole("button", { name: "黑桃 2", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "梅花 3", exact: true })).toBeDisabled();
  await tabTo(page, "提交五张牌");
  await page.keyboard.press("Enter");
  await expect(page.locator(".feedback-correct")).toBeVisible();

  await seedProgress(page, "/chapter/6", {
    completedChapters: [1, 2, 3, 4, 5],
    currentChapter: 6,
  });
  for (const [index, name] of ["Small Blind", "BB 左侧玩家", "Button 左侧玩家"].entries()) {
    await expect(page.locator(".position-table > .position-choice")).toHaveCount(3);
    await tabTo(page, name);
    expect(
      await page.locator(":focus").evaluate((element) => element.matches(":focus-visible")),
    ).toBe(true);
    await page.keyboard.press(index % 2 === 0 ? "Enter" : "Space");
    await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(".action-marker")).toBeVisible();
    expect(
      await page
        .locator(".action-marker")
        .evaluate((marker) => getComputedStyle(marker).animationName),
    ).toBe("action-marker-move");
    if (index < 2) {
      await tabTo(page, "继续下一题");
      await page.keyboard.press("Enter");
    }
  }

  await seedProgress(page, "/guided", {
    completedChapters: [1, 2, 3, 4, 5, 6, 7],
  });
  await tabTo(page, "Fold · 弃牌");
  await page.keyboard.press("Space");
  await expect(page.locator(".feedback-correct")).toContainText("Fold 合法");
});

async function axeViolations(page: Page, route: string, patch: Partial<ProgressFixture>) {
  await seedProgress(page, route, patch);
  const result = await new AxeBuilder({ page }).analyze();
  return result.violations
    .filter(({ impact }) => ["critical", "serious", "moderate"].includes(String(impact)))
    .map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.flatMap(({ target }) => target.map(String)),
    }));
}

test("axe 扫描六类核心页面无 moderate/serious/critical 违规", async ({ page }) => {
  const browserIssues: string[] = [];
  page.on("console", (message) => {
    if (["warning", "error"].includes(message.type()))
      browserIssues.push(`${message.type()}: ${message.text()}`);
  });
  page.on("pageerror", (error) => browserIssues.push(`pageerror: ${error.message}`));
  const pages: [string, Partial<ProgressFixture>][] = [
    ["/", {}],
    ["/course", {}],
    ["/chapter/2", { completedChapters: [1], currentChapter: 2, currentStep: 1 }],
    ["/guided", { completedChapters: [1, 2, 3, 4, 5, 6, 7] }],
    [
      "/graduation",
      { completedChapters: [1, 2, 3, 4, 5, 6, 7, 8], guidedHand: 3, graduationStep: 2 },
    ],
    [
      "/learning-summary",
      {
        completedChapters: [1, 2, 3, 4, 5, 6, 7, 8],
        guidedHand: 3,
        graduationStep: 3,
        graduationCompleted: true,
        graduationResult: "loss",
        courseAchieved: true,
      },
    ],
  ];
  const violations: Record<string, unknown> = {};
  for (const [route, patch] of pages) violations[route] = await axeViolations(page, route, patch);
  expect(violations).toEqual(Object.fromEntries(pages.map(([route]) => [route, []])));
  expect(browserIssues).toEqual([]);
});
