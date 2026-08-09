import { useState } from "react";
import { type SpecialExercise } from "../../content/lessons";
import { card } from "../../domain/poker";
import { useCourseStore } from "../../store/courseStore";
import { useI18n } from "../../i18n";
import { useLocalizedContent } from "../../i18n/content";
import { CardRow, CoachPanel } from "./LessonShared";

const glossaryHoleCards = [card("A", "♠"), card("J", "♥")];

export function ActionGlossaryView({ exercise }: { exercise: SpecialExercise }) {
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
