import { useNavigate } from "@tanstack/react-router";
import { GameHeader } from "../components/GameHeader";
import { GameTable } from "../components/GameTable";
import { graduationShowdown, shouldShowGraduationComparison } from "../domain/games";
import { useCourseStore } from "../store/courseStore";
import type { PokerAction } from "../domain/actions";
import { useI18n } from "../i18n";
import { useLocalizedGames } from "../i18n/content";

export function GraduationGame() {
  const { t, localize } = useI18n();
  const { graduationGame: localizedGame } = useLocalizedGames();
  const actionLabels: Record<PokerAction, string> = {
    fold: t("action.fold"),
    check: t("action.check"),
    call: t("action.call"),
    raise: t("action.raise"),
    "all-in": t("action.all-in"),
  };
  const feedbackLabels = {
    correct: t("graduation.feedback.correct"),
    incorrect: t("graduation.feedback.incorrect"),
    "legal-but-off-target": t("graduation.feedback.offTarget"),
    illegal: t("graduation.feedback.illegal"),
  } as const;
  const navigate = useNavigate();
  const step = useCourseStore((state) => state.graduationStep);
  const selectedAction = useCourseStore((state) => state.graduationSelectedAction);
  const feedback = useCourseStore((state) => state.graduationFeedback);
  const ready = useCourseStore((state) => state.graduationReady);
  const needsRestart = useCourseStore((state) => state.graduationNeedsRestart);
  const helpShown = useCourseStore((state) => state.graduationHelpShown);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const replayNonce = useCourseStore((state) => state.replayNonce);
  const takeAction = useCourseStore((state) => state.takeGraduationAction);
  const answerShowdown = useCourseStore((state) => state.answerGraduationShowdown);
  const advance = useCourseStore((state) => state.advanceGraduation);
  const restart = useCourseStore((state) => state.restartGraduation);
  const showHelp = useCourseStore((state) => state.showGraduationHelp);
  const showdown = graduationShowdown();
  const isShowdown = step >= 2;
  const showComparison = shouldShowGraduationComparison(step, feedback);
  const winner = showComparison
    ? showdown.result === 1
      ? "hero"
      : showdown.result === -1
        ? "opponent"
        : undefined
    : undefined;
  const winnerBest =
    winner === "hero"
      ? showdown.hero.cards.map(({ id }) => id)
      : winner === "opponent"
        ? showdown.opponent.cards.map(({ id }) => id)
        : [];
  const decision = localizedGame.decisions[Math.min(step, 1)]!;
  const pot = isShowdown
    ? 220
    : ready
      ? (feedback?.nextPot ?? decision.snapshot.pot)
      : decision.snapshot.pot;
  const heroStack = isShowdown
    ? 390
    : ready
      ? (feedback?.nextStack ?? decision.snapshot.heroStack)
      : decision.snapshot.heroStack;

  const continueGame = () => {
    advance();
    if (step === 2) navigate({ to: "/learning-summary" });
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`lesson-shell ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <GameHeader
        title={t("course.graduationTitle")}
        progress={t("common.decisionProgress", { current: Math.min(step + 1, 3), total: 3 })}
      />
      <section
        className="lesson-layout game-layout w-full"
        data-hint-level="none"
        key={`graduation-${step}-${replayNonce}`}
      >
        <div className="table-column">
          <GameTable
            holeCards={localizedGame.holeCards}
            opponentCards={localizedGame.opponentCards}
            board={localizedGame.board}
            boardCount={isShowdown ? 5 : decision.snapshot.boardCount}
            pot={pot}
            heroStack={heroStack}
            opponentStack={isShowdown ? 390 : decision.snapshot.opponentStack}
            actor={
              isShowdown ? t("common.showdown") : ready ? t("common.completeStep") : t("common.you")
            }
            revealOpponent={isShowdown}
            winner={winner}
            winnerBest={winnerBest}
          />
          <aside
            className="coach-panel game-coach min-[1000px]:max-h-[calc(100vh-7.5rem)] min-[1000px]:overflow-y-auto"
            aria-labelledby="graduation-task-heading"
          >
            <p className="eyebrow">{t("graduation.eyebrow")}</p>
            <h1
              id="graduation-task-heading"
              className="mt-[-0.15rem]! mb-0! text-[clamp(1.35rem,6vw,2rem)]!"
            >
              {isShowdown ? t("graduation.compare") : decision.title}
            </h1>
            <p className="coach-copy">{isShowdown ? t("graduation.compareCopy") : decision.fact}</p>
            <p className="task-callout">
              {isShowdown ? t("graduation.compareGoal") : decision.goal}
            </p>
            {isShowdown ? (
              <div className="answer-grid showdown-choices">
                <button
                  type="button"
                  aria-pressed={selectedAction === "hero"}
                  disabled={ready}
                  onClick={() => answerShowdown("hero")}
                >
                  {t("graduation.heroWins")}
                </button>
                <button
                  type="button"
                  aria-pressed={selectedAction === "opponent"}
                  disabled={ready}
                  onClick={() => answerShowdown("opponent")}
                >
                  {t("graduation.opponentWins")}
                </button>
                <button
                  type="button"
                  aria-pressed={selectedAction === "tie"}
                  disabled={ready}
                  onClick={() => answerShowdown("tie")}
                >
                  {t("common.tie")}
                </button>
              </div>
            ) : (
              <div
                className="action-buttons game-actions left-auto! right-auto! bottom-auto! grid-cols-[repeat(2,minmax(0,1fr))]! [&>button]:min-h-12! [&>button]:min-w-0! [&>button]:p-[0.45rem]! [&>button]:text-[0.82rem]!"
                aria-label={t("lesson.actionAria")}
              >
                {(Object.keys(actionLabels) as PokerAction[]).map((action) => (
                  <button
                    key={action}
                    type="button"
                    aria-pressed={selectedAction === action}
                    disabled={ready || needsRestart}
                    onClick={() => takeAction(action)}
                  >
                    {actionLabels[action]}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              className="button-secondary help-request min-h-[2.8rem]! py-2!"
              onClick={showHelp}
            >
              {t("common.help")}
            </button>
            {helpShown ? (
              <p className="requested-help m-0 rounded-[0.65rem] border border-[#31577e] bg-[rgba(24,66,111,0.2)] p-[0.65rem] text-[0.8rem] leading-[1.45] text-[#b9d5f7]">
                {localizedGame.help}
              </p>
            ) : null}
            {feedback ? (
              <div
                className={`feedback-box feedback-${feedback.kind}`}
                role="status"
                aria-live="polite"
              >
                <strong>{feedbackLabels[feedback.kind]}</strong>
                <p>{localize(feedback.explanation)}</p>
              </div>
            ) : (
              <div className="feedback-placeholder">{t("graduation.feedback.placeholder")}</div>
            )}
            {showComparison ? (
              <div className="showdown-summary grid gap-1 rounded-[0.7rem] border border-[#806b32] bg-[#11160f] p-[0.7rem]">
                <strong className="text-(--gold)">{t("graduation.result")}</strong>
                <span className="m-0 text-[0.78rem] leading-[1.45] text-[#b8c4cd]">
                  {t("guided.heroBest", {
                    cards: showdown.hero.cards.map(({ id }) => id).join(" "),
                    hand: localize(showdown.hero.name),
                  })}
                </span>
                <span className="m-0 text-[0.78rem] leading-[1.45] text-[#b8c4cd]">
                  {t("guided.opponentBest", {
                    cards: showdown.opponent.cards.map(({ id }) => id).join(" "),
                    hand: localize(showdown.opponent.name),
                  })}
                </span>
                <p className="m-0 text-[0.78rem] leading-[1.45] text-[#b8c4cd]">
                  {t("graduation.resultReason")}
                </p>
              </div>
            ) : null}
            {needsRestart ? (
              <button
                type="button"
                className="button-primary game-next [flex:0_0_auto]"
                onClick={restart}
              >
                {t("graduation.restartHand")}
              </button>
            ) : (
              <button
                type="button"
                className="button-primary game-next [flex:0_0_auto]"
                disabled={!ready}
                onClick={continueGame}
              >
                {step === 2 ? t("course.viewSummary") : t("graduation.nextStage")}
              </button>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
