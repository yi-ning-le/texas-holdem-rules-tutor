import { type SpecialExercise } from "../../content/lessons";
import { findBestFive } from "../../domain/poker";
import { useCourseStore } from "../../store/courseStore";
import { useI18n } from "../../i18n";
import { CardRow, CoachPanel, DealTable } from "./LessonShared";

export function ShowdownView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const deal = exercise.deal!;
  const feedback = useCourseStore((state) => state.feedback);
  const selected = useCourseStore((state) => state.selectedIds[0]);
  const selectOne = useCourseStore((state) => state.selectOne);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const answered = feedback?.kind === "correct";
  const compared = feedback !== null;
  const bestA = findBestFive([...deal.playerA!, ...deal.board!]);
  const bestAIds = bestA.cards.map(({ id }) => id);
  const choose = (id: string) => {
    selectOne(id);
    setFeedback(
      id === "A"
        ? { kind: "correct", explanation: t("lesson.showdown.correct") }
        : {
            kind: "incorrect",
            explanation: id === "B" ? t("lesson.showdown.wrongB") : t("lesson.showdown.wrongTie"),
          },
      "比较牌型",
    );
  };
  return (
    <>
      <div className="poker-table showdown-table">
        <div
          className={`showdown-player player-top ${compared ? "winner-seat" : ""}`}
          data-player="A"
        >
          <span>{compared ? t("lesson.showdown.winnerA") : t("common.playerA")}</span>
          <CardRow cards={deal.playerA!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="board-zone">
          <CardRow cards={deal.board!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="pot-chip">
          {t("common.pot")}
          <br />
          <strong>200</strong>
        </div>
        <div
          className={`showdown-player player-bottom ${compared ? "showdown-nonwinner" : ""}`}
          data-player="B"
        >
          <span>{t("common.playerB")}</span>
          <CardRow cards={deal.playerB!} />
          {compared ? (
            <strong className="showdown-hand-label">{t("lesson.showdown.tripsNine")}</strong>
          ) : null}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="answer-grid">
          {["A", "B", "tie"].map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={selected === id}
              disabled={answered}
              onClick={() => choose(id)}
            >
              {id === "tie"
                ? t("common.tie")
                : id === "A"
                  ? t("common.playerA")
                  : t("common.playerB")}
            </button>
          ))}
        </div>
        {feedback ? (
          <div className="hand-comparison">
            <strong className="showdown-comparison">{t("lesson.showdown.comparison")}</strong>
          </div>
        ) : null}
      </CoachPanel>
    </>
  );
}

export function StreetAdvanceView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const substep = useCourseStore((state) => state.substep);
  const setSubstep = useCourseStore((state) => state.setSubstep);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const stages = [
    t("lesson.street.preflop"),
    t("lesson.street.flop"),
    t("lesson.street.turn"),
    t("lesson.street.river"),
    t("lesson.street.showdown"),
  ];
  const boardCount = substep === 0 ? 0 : substep === 1 ? 3 : substep === 2 ? 4 : 5;
  const next = () => {
    const value = Math.min(4, substep + 1);
    setSubstep(value);
    if (value === 4)
      setFeedback({ kind: "correct", explanation: t("lesson.street.complete") }, "牌局流程");
  };
  return (
    <>
      <DealTable board={exercise.deal!.board!.slice(0, boardCount)} className="street-table" />
      <CoachPanel exercise={exercise}>
        <div className="street-progress">
          {stages.map((stage, index) => (
            <span key={stage} className={index <= substep ? "street-current" : ""}>
              {stage}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="button-secondary submit-answer"
          disabled={substep === 4}
          onClick={next}
        >
          {substep < 4
            ? t("lesson.street.continueTo", { stage: stages[substep + 1]! })
            : t("lesson.street.atShowdown")}
        </button>
      </CoachPanel>
    </>
  );
}

export function CallActionView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const pot = useCourseStore((state) => state.pot);
  const stack = useCourseStore((state) => state.stack);
  const selected = useCourseStore((state) => state.selectedIds[0]);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const choose = useCourseStore((state) => state.chooseAction);
  return (
    <>
      <div className="poker-table action-table">
        <div className="action-opponent">
          <span>{t("common.opponent")}</span>
          <div className="back-row">
            <div className="card-back">♠</div>
            <div className="card-back">♠</div>
          </div>
          <strong>{t("lesson.call.bet50")}</strong>
        </div>
        <div className={`pot-chip action-pot ${correct ? "pot-grown" : ""}`}>
          {t("common.pot")}
          <br />
          <strong>{pot}</strong>
        </div>
        <div className="action-you">
          <span>{t("common.you")}</span>
          <strong>{t("lesson.call.stack", { stack })}</strong>
          {correct ? (
            <small>{t("lesson.call.matched")}</small>
          ) : (
            <small>{t("lesson.call.waiting")}</small>
          )}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="scenario-facts">
          <span>
            {t("common.pot")}
            <strong>100</strong>
          </span>
          <span>
            {t("lesson.call.opponentBet")}
            <strong>50</strong>
          </span>
          <span>
            {t("lesson.call.remaining")}
            <strong>500</strong>
          </span>
        </div>
        <div className="action-buttons lesson-action-buttons">
          {(
            [
              ["fold", "Fold", t("lesson.action.foldShort")],
              ["check", "Check", t("lesson.action.checkShort")],
              ["call", "Call 50", t("lesson.action.callShort")],
              ["raise", "Raise", t("lesson.action.raiseShort")],
            ] as const
          ).map(([id, en, zh]) => (
            <button
              key={id}
              type="button"
              aria-pressed={selected === id}
              disabled={correct}
              onClick={() => choose(id)}
            >
              <strong>{en}</strong>
              <span>{zh}</span>
            </button>
          ))}
        </div>
      </CoachPanel>
    </>
  );
}
