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
      className={`lesson-shell min-h-screen ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <GameHeader
        title={t("guided.header")}
        progress={t("common.handProgress", { current: handIndex + 1, total: 3 })}
      />
      <section
        className="lesson-layout game-layout grid w-full gap-2 pt-2 pr-[calc(0.5rem+env(safe-area-inset-right))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[calc(0.5rem+env(safe-area-inset-left))] min-[1000px]:min-h-[calc(100vh-5rem)] min-[1000px]:p-5!"
        data-hint-level={hand.hintLevel}
        key={`${hand.id}-${decision.id}-${replayNonce}`}
      >
        <div className="table-column grid! min-w-0 gap-2 min-[1000px]:grid-cols-[minmax(0,1fr)_22rem] min-[1000px]:items-stretch min-[1000px]:gap-4">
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
            className="coach-panel game-coach flex min-w-0 flex-col gap-[0.55rem] rounded-[1rem] border border-(--line) bg-[linear-gradient(145deg,rgba(15,25,37,0.98),rgba(7,13,20,0.98))] p-3 [box-shadow:0_16px_35px_rgba(0,0,0,0.25)] min-[760px]:gap-[0.65rem] min-[760px]:p-[0.85rem] min-[1000px]:max-h-[calc(100vh-7.5rem)] min-[1000px]:gap-[0.9rem] min-[1000px]:overflow-y-auto min-[1000px]:p-6"
            aria-labelledby="guided-task-heading"
          >
            <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
              {hand.title} · {decision.snapshot.street}
            </p>
            <h1
              id="guided-task-heading"
              className="mt-[-0.15rem]! mb-0! text-[clamp(1.35rem,6vw,2rem)]!"
            >
              {decision.title}
            </h1>
            <p className="coach-copy m-0 leading-[1.5] text-[#aebdcb]">{decision.fact}</p>
            <p className="task-callout m-0 border-l-3 border-(--blue) bg-[rgba(25,73,126,0.2)] px-[0.75rem] py-[0.65rem] text-[0.86rem] text-[#e5edf5]">
              {t("guided.goal", { goal: decision.goal })}
            </p>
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
              className="action-buttons game-actions left-auto! right-auto! bottom-auto! grid grid-cols-[repeat(2,minmax(0,1fr))]! gap-2 [&>button]:min-h-12! [&>button]:min-w-0! [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:p-[0.45rem]! [&>button]:text-[0.82rem]! [&>button]:text-white [&>button>span]:mt-[0.15rem] [&>button>span]:block [&>button>span]:text-[0.7rem] [&>button>span]:text-[#91a4b7] [&>button>strong]:block [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!"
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
              className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] help-request min-h-[2.8rem]! py-2!"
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
                {t("guided.feedback.placeholder")}
              </div>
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
              className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)] game-next [flex:0_0_auto]"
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
