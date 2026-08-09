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
  const feedbackClasses = {
    correct: "feedback-correct border-[#9a7a2f] bg-[rgba(121,91,22,0.25)] [&>strong]:text-(--gold)",
    incorrect:
      "feedback-incorrect border-[#906d37] bg-[rgba(101,73,30,0.22)] [&>strong]:text-[#edbd6d]",
    "legal-but-off-target":
      "feedback-legal-but-off-target border-[#386fab] bg-[rgba(29,82,139,0.2)] [&>strong]:text-[#75b2ff]",
    illegal:
      "feedback-illegal border-[#a64545] bg-[rgba(113,31,31,0.25)] [&>strong]:text-[#ff8585]",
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
      className={`lesson-shell min-h-screen ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <GameHeader
        title={t("course.graduationTitle")}
        progress={t("common.decisionProgress", { current: Math.min(step + 1, 3), total: 3 })}
      />
      <section
        className="lesson-layout game-layout grid w-full gap-2 pt-2 pr-[calc(0.5rem+env(safe-area-inset-right))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[calc(0.5rem+env(safe-area-inset-left))] min-[1000px]:min-h-[calc(100vh-5rem)] min-[1000px]:p-5!"
        data-hint-level="none"
        key={`graduation-${step}-${replayNonce}`}
      >
        <div className="table-column grid! min-w-0 gap-2 min-[1000px]:grid-cols-[minmax(0,1fr)_22rem] min-[1000px]:items-stretch min-[1000px]:gap-4">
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
            className="coach-panel game-coach flex min-w-0 flex-col gap-[0.55rem] rounded-[1rem] border border-(--line) bg-[linear-gradient(145deg,rgba(15,25,37,0.98),rgba(7,13,20,0.98))] p-3 [box-shadow:0_16px_35px_rgba(0,0,0,0.25)] min-[760px]:gap-[0.65rem] min-[760px]:p-[0.85rem] min-[1000px]:max-h-[calc(100vh-7.5rem)] min-[1000px]:gap-[0.9rem] min-[1000px]:overflow-y-auto min-[1000px]:p-6"
            aria-labelledby="graduation-task-heading"
          >
            <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
              {t("graduation.eyebrow")}
            </p>
            <h1
              id="graduation-task-heading"
              className="mt-[-0.15rem]! mb-0! text-[clamp(1.35rem,6vw,2rem)]!"
            >
              {isShowdown ? t("graduation.compare") : decision.title}
            </h1>
            <p className="coach-copy m-0 leading-[1.5] text-[#aebdcb]">
              {isShowdown ? t("graduation.compareCopy") : decision.fact}
            </p>
            <p className="task-callout m-0 border-l-3 border-(--blue) bg-[rgba(25,73,126,0.2)] px-[0.75rem] py-[0.65rem] text-[0.86rem] text-[#e5edf5]">
              {isShowdown ? t("graduation.compareGoal") : decision.goal}
            </p>
            {isShowdown ? (
              <div className="answer-grid showdown-choices grid grid-cols-3 gap-[0.45rem] [&>button]:min-h-[3.65rem] [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:text-white [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!">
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
                className="action-buttons game-actions left-auto! right-auto! bottom-auto! grid grid-cols-[repeat(2,minmax(0,1fr))]! gap-2 [&>button]:min-h-12! [&>button]:min-w-0! [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:p-[0.45rem]! [&>button]:text-[0.82rem]! [&>button]:text-white [&>button>span]:mt-[0.15rem] [&>button>span]:block [&>button>span]:text-[0.7rem] [&>button>span]:text-[#91a4b7] [&>button>strong]:block [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!"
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
              className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] help-request min-h-[2.8rem]! py-2!"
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
                className={`feedback-box rounded-[0.75rem] border p-[0.9rem] ${feedbackClasses[feedback.kind]}`}
                role="status"
                aria-live="polite"
              >
                <strong>{feedbackLabels[feedback.kind]}</strong>
                <p className="mt-[0.4rem] mb-0 text-[0.88rem] leading-[1.55] text-[#ced7df]">
                  {localize(feedback.explanation)}
                </p>
              </div>
            ) : (
              <div className="feedback-placeholder min-h-13 rounded-[0.75rem] border border-dashed border-[#2d4052] p-3 text-[0.85rem] text-[#718397]">
                {t("graduation.feedback.placeholder")}
              </div>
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
                className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)] game-next [flex:0_0_auto]"
                onClick={restart}
              >
                {t("graduation.restartHand")}
              </button>
            ) : (
              <button
                type="button"
                className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)] game-next [flex:0_0_auto]"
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
