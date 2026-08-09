import { describe, expect, test } from "bun:test";
import { actionGlossary, chapterEight, chapters, handGroups } from "../content/lessons";
import { graduationGame, guidedHands } from "../domain/games";
import { enUS } from "./en-US";
import { zhCN } from "./messages";

const chineseMessages = new Set<string>(Object.values(zhCN));

function collectChineseStrings(value: unknown, result: string[] = []): string[] {
  if (typeof value === "string" && /\p{Script=Han}/u.test(value)) result.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectChineseStrings(item, result));
  else if (typeof value === "object" && value !== null)
    Object.values(value).forEach((item) => collectChineseStrings(item, result));
  return result;
}

describe("i18n catalogs", () => {
  test("English defines every Simplified Chinese translation key", () => {
    expect(Object.keys(enUS).toSorted()).toEqual(Object.keys(zhCN).toSorted());
  });

  test("all user-facing course and game content has a translation key", () => {
    const source = {
      chapters,
      chapterEight,
      handGroups,
      actionGlossary,
      guidedHands,
      graduationGame,
    };
    const missing = [...new Set(collectChineseStrings(source))].filter(
      (message) => !chineseMessages.has(message),
    );
    expect(missing).toEqual([]);
  });
});
