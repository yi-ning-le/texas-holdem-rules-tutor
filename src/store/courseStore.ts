import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { chapters } from "../content/lessons";
import { answerTeachingAction, type AnswerResult, type PokerAction } from "../domain/actions";
import {
  gradeShowdownChoice,
  graduationGame,
  graduationOutcome,
  guidedHands,
  resolveDecision,
  type DecisionFeedback,
} from "../domain/games";
import { sanitizeProgress, sequentialChapterPrefix } from "../domain/progress";

type GraduationChoice = "hero" | "opponent" | "tie";

type CourseState = {
  currentChapter: number;
  currentStep: number;
  completedChapters: number[];
  errors: Record<string, number>;
  muted: boolean;
  motionDisabled: boolean;
  replayNonce: number;
  selectedIds: string[];
  sequence: string[];
  viewedIds: string[];
  substep: number;
  feedback: AnswerResult | null;
  pot: number;
  stack: number;
  guidedHand: number;
  guidedDecision: number;
  guidedSelectedAction: PokerAction | null;
  guidedFeedback: DecisionFeedback | null;
  guidedReady: boolean;
  guidedHelpShown: boolean;
  graduationStep: number;
  graduationSelectedAction: PokerAction | GraduationChoice | null;
  graduationFeedback: DecisionFeedback | null;
  graduationReady: boolean;
  graduationNeedsRestart: boolean;
  graduationHelpShown: boolean;
  graduationCompleted: boolean;
  graduationResult: "win" | "loss" | "tie" | null;
  courseAchieved: boolean;
  openChapter: (chapter: number) => void;
  resetProgress: () => void;
  selectOne: (id: string) => void;
  toggleSelected: (id: string, limit?: number) => void;
  addSequenceItem: (id: string) => void;
  markViewed: (id: string) => void;
  setSubstep: (substep: number) => void;
  setFeedback: (result: AnswerResult, topic?: string) => void;
  clearFeedback: () => void;
  chooseAction: (action: PokerAction) => void;
  advanceExercise: () => void;
  prepareNextChapter: () => void;
  takeGuidedAction: (action: PokerAction) => void;
  advanceGuided: () => void;
  showGuidedHelp: () => void;
  restartGuided: () => void;
  takeGraduationAction: (action: PokerAction) => void;
  answerGraduationShowdown: (choice: GraduationChoice) => void;
  advanceGraduation: () => void;
  showGraduationHelp: () => void;
  restartGraduation: () => void;
  toggleMuted: () => void;
  skipAnimations: () => void;
  replayAnimations: () => void;
};

const lessonTransient = {
  selectedIds: [] as string[],
  sequence: [] as string[],
  viewedIds: [] as string[],
  substep: 0,
  feedback: null as AnswerResult | null,
  pot: 100,
  stack: 500,
};

const guidedTransient = {
  guidedSelectedAction: null as PokerAction | null,
  guidedFeedback: null as DecisionFeedback | null,
  guidedReady: false,
  guidedHelpShown: false,
};

const graduationTransient = {
  graduationSelectedAction: null as PokerAction | GraduationChoice | null,
  graduationFeedback: null as DecisionFeedback | null,
  graduationReady: false,
  graduationNeedsRestart: false,
  graduationHelpShown: false,
};

const initialState = {
  currentChapter: 1,
  currentStep: 0,
  completedChapters: [] as number[],
  errors: {} as Record<string, number>,
  muted: false,
  motionDisabled: false,
  replayNonce: 0,
  guidedHand: 0,
  guidedDecision: 0,
  graduationStep: 0,
  graduationCompleted: false,
  graduationResult: null as "win" | "loss" | "tie" | null,
  courseAchieved: false,
  ...lessonTransient,
  ...guidedTransient,
  ...graduationTransient,
};

const safeStorage: StateStorage = {
  getItem(name) {
    try {
      const value = localStorage.getItem(name);
      if (value !== null) JSON.parse(value);
      return value;
    } catch {
      try {
        localStorage.removeItem(name);
      } catch {
        // The in-memory course remains usable when storage is unavailable.
      }
      return null;
    }
  },
  setItem(name, value) {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Persistence is optional in restricted browsing modes.
    }
  },
  removeItem(name) {
    try {
      localStorage.removeItem(name);
    } catch {
      // Nothing else to remove.
    }
  },
};

function increment(errors: Record<string, number>, topic: string): Record<string, number> {
  return { ...errors, [topic]: (errors[topic] ?? 0) + 1 };
}

function completeInOrder(list: number[], chapter: number): number[] {
  const safe = sequentialChapterPrefix(list);
  return chapter === safe.length + 1 ? [...safe, chapter] : safe;
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set) => ({
      ...initialState,
      openChapter: (chapter) =>
        set((state) => {
          const unlockedThrough = Math.min(
            8,
            sequentialChapterPrefix(state.completedChapters).length + 1,
          );
          if (chapter < 1 || chapter > 7 || chapter > unlockedThrough) return state;
          const reviewing = state.completedChapters.includes(chapter);
          return {
            currentChapter: chapter,
            currentStep: reviewing || chapter !== state.currentChapter ? 0 : state.currentStep,
            ...lessonTransient,
          };
        }),
      resetProgress: () => set(initialState),
      selectOne: (id) => set({ selectedIds: [id], feedback: null }),
      toggleSelected: (id, limit = 5) =>
        set((state) => ({
          selectedIds: state.selectedIds.includes(id)
            ? state.selectedIds.filter((selected) => selected !== id)
            : state.selectedIds.length < limit
              ? [...state.selectedIds, id]
              : state.selectedIds,
          feedback: null,
        })),
      addSequenceItem: (id) =>
        set((state) => ({
          sequence: state.sequence.includes(id)
            ? state.sequence.filter((item) => item !== id)
            : [...state.sequence, id],
          feedback: null,
        })),
      markViewed: (id) =>
        set((state) => ({
          viewedIds: state.viewedIds.includes(id) ? state.viewedIds : [...state.viewedIds, id],
        })),
      setSubstep: (substep) => set({ substep, feedback: null }),
      setFeedback: (result, topic = "课程练习") =>
        set((state) => ({
          feedback: result,
          errors: result.kind === "correct" ? state.errors : increment(state.errors, topic),
        })),
      clearFeedback: () => set({ feedback: null }),
      chooseAction: (action) =>
        set((state) => {
          if (state.feedback?.kind === "correct") return state;
          const answer = answerTeachingAction(action, {
            pot: state.pot,
            stack: state.stack,
            toCall: 50,
          });
          return {
            selectedIds: [action],
            feedback: answer,
            pot: answer.nextPot ?? state.pot,
            stack: answer.nextStack ?? state.stack,
            errors: answer.kind === "correct" ? state.errors : increment(state.errors, "玩家行动"),
          };
        }),
      advanceExercise: () =>
        set((state) => {
          const chapter = chapters[state.currentChapter - 1];
          if (!chapter) return state;
          if (state.currentStep >= chapter.exercises.length - 1) {
            return {
              completedChapters: completeInOrder(state.completedChapters, state.currentChapter),
              ...lessonTransient,
            };
          }
          return { currentStep: state.currentStep + 1, ...lessonTransient };
        }),
      prepareNextChapter: () =>
        set((state) => ({
          currentChapter: Math.min(7, state.currentChapter + 1),
          currentStep: 0,
          ...lessonTransient,
        })),
      takeGuidedAction: (action) =>
        set((state) => {
          if (state.guidedReady || state.guidedHand >= guidedHands.length) return state;
          const decision = guidedHands[state.guidedHand]!.decisions[state.guidedDecision]!;
          const result = resolveDecision(decision, action);
          return {
            guidedSelectedAction: action,
            guidedFeedback: result,
            guidedReady: result.kind === "correct",
            errors:
              result.kind === "correct"
                ? state.errors
                : increment(state.errors, `引导实战：${decision.title}`),
          };
        }),
      advanceGuided: () =>
        set((state) => {
          if (!state.guidedReady || state.guidedHand >= guidedHands.length) return state;
          const hand = guidedHands[state.guidedHand]!;
          if (state.guidedDecision < hand.decisions.length - 1) {
            return { guidedDecision: state.guidedDecision + 1, ...guidedTransient };
          }
          if (state.guidedHand < guidedHands.length - 1) {
            return { guidedHand: state.guidedHand + 1, guidedDecision: 0, ...guidedTransient };
          }
          return {
            guidedHand: guidedHands.length,
            guidedDecision: 0,
            completedChapters: completeInOrder(state.completedChapters, 8),
            ...guidedTransient,
          };
        }),
      showGuidedHelp: () => set({ guidedHelpShown: true }),
      restartGuided: () => set({ guidedHand: 0, guidedDecision: 0, ...guidedTransient }),
      takeGraduationAction: (action) =>
        set((state) => {
          if (
            state.graduationReady ||
            state.graduationNeedsRestart ||
            state.graduationStep >= graduationGame.decisions.length
          )
            return state;
          const decision = graduationGame.decisions[state.graduationStep]!;
          const result = resolveDecision(decision, action, true);
          return {
            graduationSelectedAction: action,
            graduationFeedback: result,
            graduationReady: result.kind === "correct",
            graduationNeedsRestart: result.restartRequired === true,
            errors:
              result.kind === "correct"
                ? state.errors
                : increment(state.errors, `结业牌局：${decision.title}`),
          };
        }),
      answerGraduationShowdown: (choice) =>
        set((state) => {
          if (state.graduationStep !== 2 || state.graduationReady) return state;
          const result = gradeShowdownChoice(choice);
          return {
            graduationSelectedAction: choice,
            graduationFeedback: result,
            graduationReady: result.kind === "correct",
            errors:
              result.kind === "correct"
                ? state.errors
                : increment(state.errors, "结业牌局：摊牌比较"),
          };
        }),
      advanceGraduation: () =>
        set((state) => {
          if (!state.graduationReady || state.graduationNeedsRestart) return state;
          if (state.graduationStep < 2)
            return { graduationStep: state.graduationStep + 1, ...graduationTransient };
          const outcome = graduationOutcome(true);
          return {
            graduationStep: 3,
            graduationCompleted: true,
            graduationResult: outcome.result,
            courseAchieved: outcome.courseAchieved,
            ...graduationTransient,
          };
        }),
      showGraduationHelp: () => set({ graduationHelpShown: true }),
      restartGraduation: () => set({ graduationStep: 0, ...graduationTransient }),
      toggleMuted: () => set((state) => ({ muted: !state.muted })),
      skipAnimations: () => set({ motionDisabled: true }),
      replayAnimations: () =>
        set((state) => ({ motionDisabled: false, replayNonce: state.replayNonce + 1 })),
    }),
    {
      name: "holdem-tutor:progress:v2",
      version: 3,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        currentChapter: state.currentChapter,
        currentStep: state.currentStep,
        completedChapters: state.completedChapters,
        errors: state.errors,
        muted: state.muted,
        motionDisabled: state.motionDisabled,
        guidedHand: state.guidedHand,
        guidedDecision: state.guidedDecision,
        graduationStep: state.graduationStep,
        graduationCompleted: state.graduationCompleted,
        graduationResult: state.graduationResult,
        courseAchieved: state.courseAchieved,
      }),
      migrate: (persisted) => sanitizeProgress(persisted),
      merge: (persisted, current) => {
        const safe = sanitizeProgress(persisted);
        const chapter = chapters[(safe.currentChapter ?? current.currentChapter) - 1];
        const currentStep = Math.min(
          safe.currentStep ?? 0,
          Math.max(0, (chapter?.exercises.length ?? 1) - 1),
        );
        return { ...current, ...safe, currentStep };
      },
    },
  ),
);
