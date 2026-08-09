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
      <div className="poker-table showdown-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] [&_.card-selected]:[animation:showdown-winner-card_250ms_ease_both]! [&_.card-selected]:[animation-delay:0ms]! motion-reduce:[&_.card-selected]:[animation-duration:1ms]! [.motion-disabled_&_.card-selected]:[animation-duration:1ms]! [&_.playing-card]:w-[clamp(2.85rem,13vw,6.5rem)]!">
        <div
          className={`showdown-player player-top top-[3%] left-1/2 grid justify-items-center gap-[0.4rem] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>strong]:text-[0.72rem] [&>strong]:text-[#d8e5df] ${compared ? "winner-seat [&>span]:border-(--gold)! [&>span]:[box-shadow:0_0_20px_rgba(242,206,100,0.5)]" : ""}`}
          data-player="A"
        >
          <span>{compared ? t("lesson.showdown.winnerA") : t("common.playerA")}</span>
          <CardRow cards={deal.playerA!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="board-zone top-[36%] left-1/2 w-[95%] [transform:translate(-50%,-50%)] top-[42%]!">
          <CardRow cards={deal.board!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="pot-chip top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] top-[64%]! left-[16%]! min-[760px]:top-[62%]! min-[760px]:left-1/2! [&>strong]:text-[1rem]">
          {t("common.pot")}
          <br />
          <strong>200</strong>
        </div>
        <div
          className={`showdown-player player-bottom bottom-[2%] left-1/2 grid justify-items-center gap-[0.4rem] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>strong]:text-[0.72rem] [&>strong]:text-[#d8e5df] ${compared ? "showdown-nonwinner opacity-[0.78] [&>span]:border-[#4f6171]! [&>span]:text-[#b7c0c7]!" : ""}`}
          data-player="B"
        >
          <span>{t("common.playerB")}</span>
          <CardRow cards={deal.playerB!} />
          {compared ? (
            <strong className="showdown-hand-label text-[#9fb0c0]!">
              {t("lesson.showdown.tripsNine")}
            </strong>
          ) : null}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="answer-grid grid grid-cols-3 gap-[0.45rem] [&>button]:min-h-[3.65rem] [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:text-white [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!">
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
          <div className="hand-comparison grid gap-[0.45rem] rounded-[0.75rem] bg-[#071019] p-[0.8rem] text-[0.8rem]">
            <strong className="showdown-comparison text-center text-(--gold)">
              {t("lesson.showdown.comparison")}
            </strong>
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
        <div className="street-progress flex flex-wrap gap-[0.3rem]">
          {stages.map((stage, index) => (
            <span
              key={stage}
              className={
                index <= substep
                  ? "street-current rounded-full bg-[#1c579d] px-[0.45rem] py-[0.3rem] text-[0.7rem] text-white"
                  : "rounded-full bg-[#0a1722] px-[0.45rem] py-[0.3rem] text-[0.7rem] text-[#65788b]"
              }
            >
              {stage}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] submit-answer [&:hover:not(:disabled)]:[transform:translateY(-2px)]!"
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
      <div className="poker-table action-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px]">
        <div className="action-opponent top-[6%] left-1/2 grid justify-items-center gap-[0.55rem] text-[#e1e8ee] [transform:translateX(-50%)]">
          <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.86)] px-[0.7rem] py-1 font-bold text-white">
            {t("common.opponent")}
          </span>
          <div className="back-row flex justify-center gap-1 [&>.card-back]:grid [&>.card-back]:w-[clamp(2.75rem,10vw,3.6rem)] [&>.card-back]:place-items-center [&>.card-back]:rounded-[0.4rem] [&>.card-back]:border-2 [&>.card-back]:border-[#dbe4ec] [&>.card-back]:text-[rgba(255,255,255,0.7)] [&>.card-back]:[aspect-ratio:0.7] [&>.card-back]:[background:repeating-linear-gradient(45deg,#163d73,#163d73_5px,#0d2b55_5px,#0d2b55_10px)] [&>button.card-back]:cursor-pointer">
            <div className="card-back">♠</div>
            <div className="card-back">♠</div>
          </div>
          <strong className="rounded-full border border-[#4e95ff] bg-[#17355b] px-[0.7rem] py-[0.3rem] text-[0.75rem] text-white">
            {t("lesson.call.bet50")}
          </strong>
        </div>
        <div
          className={`pot-chip action-pot top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] top-[42%]! [&>strong]:text-[1rem] ${correct ? "pot-grown bg-[#b68b2b]! [box-shadow:0_7px_0_#75591d,0_0_30px_rgba(242,206,100,0.7)]!" : ""}`}
        >
          {t("common.pot")}
          <br />
          <strong>{pot}</strong>
        </div>
        <div className="action-you top-[53%] left-1/2 hidden! justify-items-center gap-[0.55rem] text-[#e1e8ee] [transform:translateX(-50%)] min-[760px]:grid!">
          <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.86)] px-[0.7rem] py-1 font-bold text-white">
            {t("common.you")}
          </span>
          <strong className="text-[1.05rem]">{t("lesson.call.stack", { stack })}</strong>
          {correct ? (
            <small className="text-[#9eb5aa]">{t("lesson.call.matched")}</small>
          ) : (
            <small className="text-[#9eb5aa]">{t("lesson.call.waiting")}</small>
          )}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="scenario-facts grid grid-cols-3 gap-[0.35rem]">
          <span className="rounded-[0.6rem] bg-[#09131d] px-[0.3rem] py-[0.6rem] text-center text-[0.7rem] text-[#879caf]">
            {t("common.pot")}
            <strong className="block text-base text-white">100</strong>
          </span>
          <span className="rounded-[0.6rem] bg-[#09131d] px-[0.3rem] py-[0.6rem] text-center text-[0.7rem] text-[#879caf]">
            {t("lesson.call.opponentBet")}
            <strong className="block text-base text-white">50</strong>
          </span>
          <span className="rounded-[0.6rem] bg-[#09131d] px-[0.3rem] py-[0.6rem] text-center text-[0.7rem] text-[#879caf]">
            {t("lesson.call.remaining")}
            <strong className="block text-base text-white">500</strong>
          </span>
        </div>
        <div className="action-buttons lesson-action-buttons static! inset-auto! grid w-full! grid-cols-[repeat(2,minmax(0,1fr))]! gap-2 [transform:none]! [&>button]:min-h-[3.65rem] [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:text-white [&>button>span]:mt-[0.15rem] [&>button>span]:block [&>button>span]:text-[0.7rem] [&>button>span]:text-[#91a4b7] [&>button>strong]:block [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!">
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
