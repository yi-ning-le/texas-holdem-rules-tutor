import { Navigate, useNavigate } from "@tanstack/react-router";
import { GameHeader } from "../components/GameHeader";
import { GameTable } from "../components/GameTable";
import { guidedHands as sourceGuidedHands, guidedShowdown } from "../domain/games";
import { useCourseStore } from "../store/courseStore";
import type { PokerAction } from "../domain/actions";
import { useI18n } from "../i18n";
import { useLocalizedGames } from "../i18n/content";

export function GuidedGame() {
  const { t, localize } = useI18n();
  const { guidedHands } = useLocalizedGames();
  const actionLabels: Record<PokerAction, string> = {
    fold: t("action.fold"),
    check: t("action.check"),
    call: t("action.call"),
    raise: t("action.raise"),
    "all-in": t("action.all-in"),
  };
  const feedbackLabels = {
    correct: t("guided.feedback.correct"),
    incorrect: t("guided.feedback.incorrect"),
    "legal-but-off-target": t("guided.feedback.offTarget"),
    illegal: t("guided.feedback.illegal"),
  } as const;
  const navigate = useNavigate();
  const handIndex = useCourseStore((state) => state.guidedHand);
  const decisionIndex = useCourseStore((state) => state.guidedDecision);
  const selectedAction = useCourseStore((state) => state.guidedSelectedAction);
  const feedback = useCourseStore((state) => state.guidedFeedback);
  const ready = useCourseStore((state) => state.guidedReady);
  const helpShown = useCourseStore((state) => state.guidedHelpShown);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const replayNonce = useCourseStore((state) => state.replayNonce);
  const takeAction = useCourseStore((state) => state.takeGuidedAction);
  const advance = useCourseStore((state) => state.advanceGuided);
  const showHelp = useCourseStore((state) => state.showGuidedHelp);

  if (handIndex >= sourceGuidedHands.length)
    return <Navigate to="/chapter/$chapterId/summary" params={{ chapterId: "8" }} replace />;
  const hand = guidedHands[handIndex]!;
  const decision = hand.decisions[decisionIndex]!;
  const finalDecision = decisionIndex === hand.decisions.length - 1;
  const finalHand = handIndex === sourceGuidedHands.length - 1;
  const showdown = handIndex === 2 && ready ? guidedShowdown(2) : null;
  const winner = showdown?.result === 1 ? "hero" : showdown?.result === -1 ? "opponent" : undefined;
  const winnerBest =
    showdown?.result === 1
      ? showdown.hero.cards.map(({ id }) => id)
      : showdown?.result === -1
        ? showdown.opponent.cards.map(({ id }) => id)
        : [];
  const pot = ready ? (feedback?.nextPot ?? decision.snapshot.pot) : decision.snapshot.pot;
  const heroStack = ready
    ? (feedback?.nextStack ?? decision.snapshot.heroStack)
    : decision.snapshot.heroStack;

  const continueGame = () => {
    advance();
    if (finalHand && finalDecision)
      navigate({ to: "/chapter/$chapterId/summary", params: { chapterId: "8" } });
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`lesson-shell ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <GameHeader
        title={t("guided.header")}
        progress={t("common.handProgress", { current: handIndex + 1, total: 3 })}
      />
      <section
        className="lesson-layout game-layout w-full"
        data-hint-level={hand.hintLevel}
        key={`${hand.id}-${decision.id}-${replayNonce}`}
      >
        <div className="table-column">
          <GameTable
            holeCards={hand.holeCards}
            opponentCards={hand.opponentCards}
            board={hand.board}
            boardCount={ready && finalDecision ? hand.board.length : decision.snapshot.boardCount}
            pot={pot}
            heroStack={heroStack}
            opponentStack={decision.snapshot.opponentStack}
            actor={ready ? t("common.completeStep") : decision.snapshot.actor}
            revealOpponent={showdown !== null}
            winner={winner}
            winnerBest={winnerBest}
          />
          <aside
            className="coach-panel game-coach min-[1000px]:max-h-[calc(100vh-7.5rem)] min-[1000px]:overflow-y-auto"
            aria-labelledby="guided-task-heading"
          >
            <p className="eyebrow">
              {hand.title} · {decision.snapshot.street}
            </p>
            <h1
              id="guided-task-heading"
              className="mt-[-0.15rem]! mb-0! text-[clamp(1.35rem,6vw,2rem)]!"
            >
              {decision.title}
            </h1>
            <p className="coach-copy">{decision.fact}</p>
            <p className="task-callout">{t("guided.goal", { goal: decision.goal })}</p>
            {hand.hintLevel === "full" ? (
              <p className="proactive-hint m-0 rounded-[0.65rem] border border-[#77632d] bg-[rgba(100,77,19,0.18)] p-[0.65rem] text-[0.8rem] leading-[1.45] text-[#f3dc93]">
                {t("guided.fullHint", { action: actionLabels[decision.expected] })}
              </p>
            ) : hand.hintLevel === "reduced" ? (
              <p className="proactive-hint m-0 rounded-[0.65rem] border border-[#77632d] bg-[rgba(100,77,19,0.18)] p-[0.65rem] text-[0.8rem] leading-[1.45] text-[#f3dc93]">
                {t("guided.reducedHint")}
              </p>
            ) : null}
            <div
              className="action-buttons game-actions left-auto! right-auto! bottom-auto! grid-cols-[repeat(2,minmax(0,1fr))]! [&>button]:min-h-12! [&>button]:min-w-0! [&>button]:p-[0.45rem]! [&>button]:text-[0.82rem]!"
              aria-label={t("lesson.actionAria")}
            >
              {(Object.keys(actionLabels) as PokerAction[]).map((action) => (
                <button
                  key={action}
                  type="button"
                  aria-pressed={selectedAction === action}
                  disabled={ready}
                  onClick={() => takeAction(action)}
                >
                  {actionLabels[action]}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button-secondary help-request min-h-[2.8rem]! py-2!"
              onClick={showHelp}
            >
              {t("common.help")}
            </button>
            {helpShown ? (
              <p className="requested-help m-0 rounded-[0.65rem] border border-[#31577e] bg-[rgba(24,66,111,0.2)] p-[0.65rem] text-[0.8rem] leading-[1.45] text-[#b9d5f7]">
                {hand.help}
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
              <div className="feedback-placeholder">{t("guided.feedback.placeholder")}</div>
            )}
            {showdown ? (
              <div className="showdown-summary grid gap-1 rounded-[0.7rem] border border-[#806b32] bg-[#11160f] p-[0.7rem]">
                <strong className="text-(--gold)">{t("guided.showdownWin")}</strong>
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
                <p className="m-0 text-[0.78rem] leading-[1.45] text-[#b8c4cd]">{hand.result}</p>
              </div>
            ) : null}
            <button
              type="button"
              className="button-primary game-next [flex:0_0_auto]"
              disabled={!ready}
              onClick={continueGame}
            >
              {finalHand && finalDecision
                ? t("guided.complete")
                : finalDecision
                  ? t("guided.nextHand")
                  : t("guided.continueHand")}
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}
