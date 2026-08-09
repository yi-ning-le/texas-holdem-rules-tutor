import { guidedHands } from "./games";

export type PersistedProgress = {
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

export function sequentialChapterPrefix(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set(
    value.filter((item) => Number.isInteger(item) && Number(item) >= 1 && Number(item) <= 8),
  );
  const prefix: number[] = [];
  for (let chapter = 1; chapter <= 8 && ids.has(chapter); chapter += 1) prefix.push(chapter);
  return prefix;
}

function safeInteger(value: unknown, minimum: number, maximum: number, fallback: number): number {
  return Number.isInteger(value) && Number(value) >= minimum && Number(value) <= maximum
    ? Number(value)
    : fallback;
}

export function sanitizeProgress(value: unknown): Partial<PersistedProgress> {
  if (typeof value !== "object" || value === null) return {};
  const source = value as Record<string, unknown>;
  const completedChapters = sequentialChapterPrefix(source.completedChapters);
  const result: Partial<PersistedProgress> = { completedChapters };

  result.currentChapter = safeInteger(source.currentChapter, 1, 7, 1);
  result.currentStep = safeInteger(source.currentStep, 0, 24, 0);

  if (typeof source.errors === "object" && source.errors !== null) {
    result.errors = Object.fromEntries(
      Object.entries(source.errors)
        .filter(([, count]) => typeof count === "number" && Number.isFinite(count) && count >= 0)
        .map(([topic, count]) => [topic, Math.floor(Number(count))]),
    );
  }
  if (typeof source.muted === "boolean") result.muted = source.muted;
  if (typeof source.motionDisabled === "boolean") result.motionDisabled = source.motionDisabled;

  const rawGuidedHand = safeInteger(source.guidedHand, 0, guidedHands.length, 0);
  const guidedHand =
    rawGuidedHand === guidedHands.length && !completedChapters.includes(8) ? 0 : rawGuidedHand;
  result.guidedHand = guidedHand;
  const maxDecision =
    guidedHand < guidedHands.length ? guidedHands[guidedHand]!.decisions.length - 1 : 0;
  result.guidedDecision = safeInteger(source.guidedDecision, 0, maxDecision, 0);

  const graduationResult = ["win", "loss", "tie"].includes(String(source.graduationResult))
    ? (source.graduationResult as "win" | "loss" | "tie")
    : null;
  const graduationCompleted =
    completedChapters.includes(8) &&
    source.graduationCompleted === true &&
    graduationResult !== null;
  const graduationStep = safeInteger(source.graduationStep, 0, 3, 0);
  result.graduationStep = graduationStep === 3 && !graduationCompleted ? 0 : graduationStep;
  result.graduationCompleted = graduationCompleted;
  result.graduationResult = graduationCompleted ? graduationResult : null;
  result.courseAchieved = result.graduationCompleted && source.courseAchieved === true;
  return result;
}
