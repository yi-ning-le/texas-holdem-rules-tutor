import { useMemo } from "react";
import {
  actionGlossary as sourceActionGlossary,
  chapterEight as sourceChapterEight,
  chapters as sourceChapters,
  handGroups as sourceHandGroups,
  type Chapter,
  type Exercise,
} from "../content/lessons";
import {
  graduationGame as sourceGraduationGame,
  guidedHands as sourceGuidedHands,
} from "../domain/games";
import { useI18n } from ".";

function localizeExercise(exercise: Exercise, localize: (source: string) => string): Exercise {
  const localized = {
    ...exercise,
    title: localize(exercise.title),
    explanation: localize(exercise.explanation),
    task: localize(exercise.task),
  };
  if (localized.kind === "choice") {
    return {
      ...localized,
      options: localized.options.map((option) => ({ ...option, label: localize(option.label) })),
      handExamples: localized.handExamples?.map((hand) => ({
        ...hand,
        label: localize(hand.label),
      })),
      correctExplanation: localize(localized.correctExplanation),
      incorrectExplanation: localize(localized.incorrectExplanation),
    };
  }
  if (localized.kind === "card-select")
    return { ...localized, correctExplanation: localize(localized.correctExplanation) };
  if (localized.kind === "sequence")
    return {
      ...localized,
      items: localized.items.map((item) => ({ ...item, label: localize(item.label) })),
      correctExplanation: localize(localized.correctExplanation),
    };
  return localized;
}

export function useLocalizedContent() {
  const { localize } = useI18n();
  return useMemo(() => {
    const chapters: Chapter[] = sourceChapters.map((chapter) => ({
      ...chapter,
      name: localize(chapter.name),
      summary: localize(chapter.summary),
      exercises: chapter.exercises.map((exercise) => localizeExercise(exercise, localize)),
    }));
    const chapterEight = {
      ...sourceChapterEight,
      name: localize(sourceChapterEight.name),
      summary: localize(sourceChapterEight.summary),
    };
    const handGroups = sourceHandGroups.map((group) => ({
      ...group,
      label: localize(group.label),
      hands: group.hands.map((hand) => ({
        ...hand,
        name: localize(hand.name),
        rule: localize(hand.rule),
      })),
    }));
    const actionGlossary = sourceActionGlossary.map((action) => ({
      ...action,
      name: localize(action.name),
      meaning: localize(action.meaning),
      effect: localize(action.effect),
      table: { ...action.table, opponent: localize(action.table.opponent) },
    }));
    return {
      chapters,
      chapterEight,
      allChapterCards: [...chapters, { ...chapterEight, exercises: [] }],
      handGroups,
      actionGlossary,
    };
  }, [localize]);
}

export function useLocalizedGames() {
  const { localize } = useI18n();
  return useMemo(() => {
    const guidedHands = sourceGuidedHands.map((hand) => ({
      ...hand,
      title: localize(hand.title),
      help: localize(hand.help),
      result: localize(hand.result),
      decisions: hand.decisions.map((decision) => ({
        ...decision,
        title: localize(decision.title),
        goal: localize(decision.goal),
        fact: localize(decision.fact),
        success: localize(decision.success),
        snapshot: {
          ...decision.snapshot,
          street: localize(decision.snapshot.street),
          actor: localize(decision.snapshot.actor),
        },
      })),
    }));
    const graduationGame = {
      ...sourceGraduationGame,
      help: localize(sourceGraduationGame.help),
      decisions: sourceGraduationGame.decisions.map((decision) => ({
        ...decision,
        title: localize(decision.title),
        goal: localize(decision.goal),
        fact: localize(decision.fact),
        success: localize(decision.success),
        snapshot: {
          ...decision.snapshot,
          street: localize(decision.snapshot.street),
          actor: localize(decision.snapshot.actor),
        },
      })),
    };
    return { guidedHands, graduationGame };
  }, [localize]);
}
