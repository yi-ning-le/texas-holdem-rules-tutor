import { useState } from "react";
import { type Exercise, type SpecialExercise } from "../content/lessons";
import { card } from "../domain/poker";
import { useCourseStore } from "../store/courseStore";
import { useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";
import { LessonHeader } from "./lesson/LessonHeader";
import { CardRow, CoachPanel } from "./lesson/LessonShared";
import { CallActionView, ShowdownView, StreetAdvanceView } from "./lesson/FlowExerciseViews";
import { CardSelectView, ChoiceView, SequenceView } from "./lesson/StandardExerciseViews";
import {
  CommunityView,
  HandGroupsView,
  HoleCardsView,
  TablePartsView,
} from "./lesson/TableIntroExerciseViews";

const glossaryHoleCards = [card("A", "♠"), card("J", "♥")];

function ActionGlossaryView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const { actionGlossary } = useLocalizedContent();
  const viewed = useCourseStore((state) => state.viewedIds);
  const mark = useCourseStore((state) => state.markViewed);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const [currentActionId, setCurrentActionId] = useState(() => viewed.at(-1) ?? null);
  const currentAction = actionGlossary.find((action) => action.id === currentActionId);
  const scene = currentAction?.table;
  const investedChips = scene?.chips ?? 0;
  const view = (id: string) => {
    const next = viewed.includes(id) ? viewed : [...viewed, id];
    setCurrentActionId(id);
    mark(id);
    if (next.length === actionGlossary.length)
      setFeedback({ kind: "correct", explanation: t("lesson.glossary.complete") }, "玩家行动");
  };
  return (
    <>
      <div className="poker-table glossary-table" data-action={currentAction?.id ?? "neutral"}>
        <div className="glossary-opponent">
          <span>{t("common.opponent")}</span>
          <div className="back-row" aria-label={t("table.hiddenCards")}>
            <span className="card-back">♠</span>
            <span className="card-back">♠</span>
          </div>
          <strong>{scene?.opponent ?? t("lesson.glossary.waiting")}</strong>
        </div>
        <div
          className="pot-chip glossary-pot"
          aria-label={t("lesson.glossary.pot", { amount: scene?.pot ?? 100 })}
        >
          {t("common.pot")}
          <strong>{scene?.pot ?? 100}</strong>
        </div>
        {scene?.folded ? (
          <div className="glossary-fold-result">{t("lesson.glossary.foldResult")}</div>
        ) : null}
        <div className="glossary-status" role="status" aria-live="polite" aria-atomic="true">
          <strong>{currentAction?.name ?? t("lesson.glossary.noSelection")}</strong>
          <span>{currentAction?.effect ?? t("lesson.glossary.choosePrompt")}</span>
        </div>
        <div className={`glossary-hero ${scene?.folded ? "glossary-folded" : ""}`}>
          <span>{t("common.you")}</span>
          <div className="glossary-hero-content">
            <div
              className="glossary-hole-cards"
              data-fold-label={t("lesson.glossary.folded")}
              aria-label={
                scene?.folded
                  ? t("lesson.glossary.holeCardsFolded")
                  : t("lesson.glossary.holeCards")
              }
            >
              <CardRow cards={glossaryHoleCards} />
            </div>
            <div className="glossary-hero-facts">
              <div className="glossary-investment" data-chips={investedChips}>
                {investedChips > 0 ? (
                  <span className="glossary-investment-chips" aria-hidden="true">
                    {Array.from({ length: investedChips }, (_, index) => (
                      <span key={index} />
                    ))}
                  </span>
                ) : null}
                <strong>
                  {t("lesson.glossary.investedAmount", { amount: scene?.invested ?? 0 })}
                </strong>
              </div>
              <div className={`glossary-stack ${scene?.stack === 0 ? "glossary-stack-empty" : ""}`}>
                {scene?.stack === 0 ? (
                  <span className="glossary-empty-stack" aria-hidden="true" />
                ) : (
                  <span className="glossary-chip-stack" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                )}
                <small>{t("lesson.glossary.stack", { stack: scene?.stack ?? 500 })}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="glossary-list">
          {actionGlossary.map((action) => {
            const isViewed = viewed.includes(action.id);
            const isCurrent = currentActionId === action.id;
            return (
              <button
                key={action.id}
                type="button"
                aria-label={t("lesson.glossary.actionAria", {
                  name: action.name,
                  meaning: action.meaning,
                  state: isViewed
                    ? t("lesson.glossary.viewedState")
                    : t("lesson.glossary.unviewedState"),
                  demo: isCurrent ? t("lesson.glossary.currentDemo") : "",
                })}
                aria-pressed={isCurrent}
                data-viewed={isViewed}
                onClick={() => view(action.id)}
              >
                <strong>
                  <span className="glossary-check" aria-hidden="true">
                    ✓
                  </span>
                  {action.name}
                </strong>
                <span>{action.meaning}</span>
              </button>
            );
          })}
        </div>
      </CoachPanel>
    </>
  );
}

function SpecialView({ exercise }: { exercise: SpecialExercise }) {
  return exercise.special === "hole-cards" ? (
    <HoleCardsView exercise={exercise} />
  ) : exercise.special === "community-streets" ? (
    <CommunityView exercise={exercise} />
  ) : exercise.special === "table-parts" ? (
    <TablePartsView exercise={exercise} />
  ) : exercise.special === "hand-groups" ? (
    <HandGroupsView exercise={exercise} />
  ) : exercise.special === "showdown" ? (
    <ShowdownView exercise={exercise} />
  ) : exercise.special === "street-advance" ? (
    <StreetAdvanceView exercise={exercise} />
  ) : exercise.special === "call-action" ? (
    <CallActionView exercise={exercise} />
  ) : (
    <ActionGlossaryView exercise={exercise} />
  );
}

function ExerciseView({ exercise }: { exercise: Exercise }) {
  return exercise.kind === "choice" ? (
    <ChoiceView exercise={exercise} />
  ) : exercise.kind === "card-select" ? (
    <CardSelectView exercise={exercise} />
  ) : exercise.kind === "sequence" ? (
    <SequenceView exercise={exercise} />
  ) : (
    <SpecialView exercise={exercise} />
  );
}

export function Lesson() {
  const { t } = useI18n();
  const { chapters } = useLocalizedContent();
  const chapterId = useCourseStore((state) => state.currentChapter);
  const step = useCourseStore((state) => state.currentStep);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const replayNonce = useCourseStore((state) => state.replayNonce);
  const chapter = chapters[chapterId - 1] ?? chapters[0]!;
  const exercise = chapter.exercises[step] ?? chapter.exercises[0]!;
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`lesson-shell ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <LessonHeader exerciseCount={chapter.exercises.length} />
      <div className="lesson-layout" key={`${exercise.id}-${replayNonce}`}>
        <section
          className="table-column"
          aria-label={t("lesson.tableAria", { chapter: chapterId, exercise: step + 1 })}
        >
          <ExerciseView exercise={exercise} />
        </section>
      </div>
    </main>
  );
}
