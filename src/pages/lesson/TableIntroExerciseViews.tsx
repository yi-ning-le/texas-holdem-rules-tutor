import { useState } from "react";
import { type SpecialExercise } from "../../content/lessons";
import { type Card } from "../../domain/poker";
import { useCourseStore } from "../../store/courseStore";
import { useI18n } from "../../i18n";
import { useLocalizedContent } from "../../i18n/content";
import { CardRow, CoachPanel } from "./LessonShared";

export function HoleCardsView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const cards = exercise.deal!.playerA!;
  const selected = useCourseStore((state) => state.selectedIds);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const toggle = useCourseStore((state) => state.toggleSelected);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const select = (item: Card) => {
    if (correct) return;
    const next = selected.includes(item.id)
      ? selected.filter((id) => id !== item.id)
      : [...selected, item.id];
    toggle(item.id, 2);
    if (next.length === 2)
      setFeedback({ kind: "correct", explanation: t("lesson.holeCardsFound") }, "认识牌桌");
  };
  return (
    <>
      <div className="poker-table scene-one-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px]">
        <div className="seat seat-top top-[5%] left-1/2 grid justify-items-center gap-[0.4rem] text-[0.75rem] text-[#cbd7dd] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white">
          <span>{t("common.playerA")}</span>
          <div className="back-row flex justify-center gap-1 [&>.card-back]:grid [&>.card-back]:w-[clamp(2.75rem,10vw,3.6rem)] [&>.card-back]:place-items-center [&>.card-back]:rounded-[0.4rem] [&>.card-back]:border-2 [&>.card-back]:border-[#dbe4ec] [&>.card-back]:text-[rgba(255,255,255,0.7)] [&>.card-back]:[aspect-ratio:0.7] [&>.card-back]:[background:repeating-linear-gradient(45deg,#163d73,#163d73_5px,#0d2b55_5px,#0d2b55_10px)] [&>button.card-back]:cursor-pointer">
            {[1, 2].map((id) => (
              <button
                key={id}
                type="button"
                className="card-back"
                aria-label={t("lesson.otherHoleCards")}
                disabled={correct}
                onClick={() =>
                  setFeedback(
                    { kind: "incorrect", explanation: t("lesson.yourHoleCardsBelow") },
                    "认识牌桌",
                  )
                }
              >
                ♠
              </button>
            ))}
          </div>
        </div>
        <div className="board-zone top-[36%] left-1/2 w-[95%] [transform:translate(-50%,-50%)] min-[1000px]:top-[42%]!">
          <p className="empty-board m-auto w-[min(90%,18rem)] rounded-[0.8rem] border border-dashed border-[rgba(120,180,157,0.5)] p-[1.4rem_1rem] text-center text-[#8bb3a5]">
            {t("lesson.communityPlaceholder")}
          </p>
        </div>
        <div className="pot-chip top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] min-[1000px]:top-[62%]! [&>strong]:text-[1rem]">
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </div>
        <div className="seat seat-bottom active-seat bottom-[3%] left-1/2 grid justify-items-center gap-[0.4rem] text-[0.75rem] text-[#cbd7dd] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>span]:[box-shadow:0_0_20px_rgba(56,132,255,0.35)]">
          <span>{t("table.heroStack", { stack: 500 })}</span>
          <CardRow cards={cards} selected={selected} locked={correct} onSelect={select} />
          {selected.length === 2 ? (
            <b className="card-count text-[0.78rem] text-(--gold)">
              {t("lesson.holeCardsCount")} ✓
            </b>
          ) : null}
        </div>
      </div>
      <CoachPanel exercise={exercise}>{null}</CoachPanel>
    </>
  );
}

export function CommunityView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const deal = exercise.deal!;
  const substep = useCourseStore((state) => state.substep);
  const selected = useCourseStore((state) => state.selectedIds);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const setSubstep = useCourseStore((state) => state.setSubstep);
  const toggle = useCourseStore((state) => state.toggleSelected);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const count = substep === 0 ? 0 : substep === 1 ? 3 : substep === 2 ? 4 : 5;
  const selecting = substep >= 3;
  const nextStreet = () => setSubstep(Math.min(3, substep + 1));
  const select = (item: Card) => {
    if (correct) return;
    const next = selected.includes(item.id)
      ? selected.filter((id) => id !== item.id)
      : [...selected, item.id];
    toggle(item.id);
    if (next.length === 5)
      setFeedback({ kind: "correct", explanation: t("lesson.communityFound") }, "认识牌桌");
  };
  const dealLabel =
    substep === 0
      ? t("lesson.deal.flop")
      : substep === 1
        ? t("lesson.deal.turn")
        : t("lesson.deal.river");
  return (
    <>
      <div className="poker-table scene-one-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px]">
        <div className="board-zone top-[36%] left-1/2 w-[95%] [transform:translate(-50%,-50%)] min-[1000px]:top-[42%]!">
          {count > 0 ? (
            <CardRow
              cards={deal.board!.slice(0, count)}
              selected={selected}
              locked={correct}
              onSelect={selecting ? select : undefined}
            />
          ) : (
            <p className="empty-board m-auto w-[min(90%,18rem)] rounded-[0.8rem] border border-dashed border-[rgba(120,180,157,0.5)] p-[1.4rem_1rem] text-center text-[#8bb3a5]">
              {t("lesson.communityPlaceholder")}
            </p>
          )}
        </div>
        <div className="pot-chip top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] min-[1000px]:top-[62%]! [&>strong]:text-[1rem]">
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </div>
        <div className="seat seat-bottom active-seat bottom-[3%] left-1/2 grid justify-items-center gap-[0.4rem] text-[0.75rem] text-[#cbd7dd] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>span]:[box-shadow:0_0_20px_rgba(56,132,255,0.35)]">
          <span>{t("table.heroStack", { stack: 500 })}</span>
          <CardRow cards={deal.playerA!} />
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        {!selecting ? (
          <button
            type="button"
            className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] submit-answer [&:hover:not(:disabled)]:[transform:translateY(-2px)]!"
            onClick={nextStreet}
          >
            {dealLabel}
          </button>
        ) : (
          <p className="selection-count m-0 text-center text-[#9fb1c1] [&>strong]:text-(--gold)">
            {t("lesson.selectedCount", { count: selected.length })}
          </p>
        )}
      </CoachPanel>
    </>
  );
}

export function TablePartsView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const deal = exercise.deal!;
  const selected = useCourseStore((state) => state.selectedIds);
  const toggle = useCourseStore((state) => state.toggleSelected);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const complete = selected.includes("pot") && selected.includes("button");
  const sevenCards = [...deal.playerA!, ...deal.board!].map(({ id }) => id);
  const choose = (id: string) => {
    if (selected.includes(id)) return;
    const next = [...selected, id];
    toggle(id, 2);
    if (next.length === 2)
      setFeedback(
        {
          kind: "correct",
          explanation: t("lesson.tableParts.complete"),
        },
        "认识牌桌",
      );
  };
  return (
    <>
      <div className="poker-table table-parts-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] min-h-[28rem]!">
        <div
          className="table-parts-board top-[6%] left-1/2 grid w-[96%] justify-items-center gap-[0.35rem] [transform:translateX(-50%)] [&_.playing-card]:w-[clamp(2.55rem,11vw,5rem)]!"
          aria-label={t("lesson.communityCardsCount")}
        >
          <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.9)] px-[0.55rem] py-[0.2rem] text-[0.7rem] font-extrabold text-white">
            {t("lesson.communityCardsCount")}
          </span>
          <CardRow cards={deal.board!} highlighted={complete ? sevenCards : []} />
        </div>
        <div
          className="table-parts-hole bottom-[4%] left-1/2 grid w-[96%] justify-items-center gap-[0.35rem] [transform:translateX(-50%)] [&_.playing-card]:w-[clamp(2.55rem,11vw,5rem)]!"
          aria-label={t("lesson.holeCardsCount")}
        >
          <span className="rounded-full border border-(--gold) bg-[rgba(4,12,18,0.9)] px-[0.55rem] py-[0.2rem] text-[0.7rem] font-extrabold text-(--gold)">
            {t("lesson.holeCardsCount")}
          </span>
          <CardRow cards={deal.playerA!} highlighted={complete ? sevenCards : []} />
        </div>
        <button
          type="button"
          className={`pot-chip table-part-button top-[60%] left-1/2 grid size-[4.1rem] cursor-pointer place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem]! leading-[1.05]! text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] top-[51%]! left-[38%]! aria-pressed:[outline:3px_solid_var(--gold)] aria-pressed:outline-offset-[3px] [&>strong]:text-[1rem] ${selected.includes("pot") ? "part-found" : ""}`}
          aria-pressed={selected.includes("pot")}
          onClick={() => choose("pot")}
        >
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </button>
        <button
          type="button"
          className={`dealer-button top-[43%] right-[19%] size-16 cursor-pointer rounded-full border-4 border-[#d2cfd0] bg-[#f6f3e9] font-black! text-[#16191c] aria-pressed:[outline:3px_solid_var(--gold)] aria-pressed:outline-offset-[3px] ${selected.includes("button") ? "part-found" : ""}`}
          aria-pressed={selected.includes("button")}
          onClick={() => choose("button")}
        >
          D<br />
          <small className="block text-[0.55rem]">Button</small>
        </button>
        <p className="seven-five top-[67%] left-1/2 w-[85%] text-center text-[0.78rem] font-extrabold text-(--gold) [transform:translateX(-50%)]">
          {complete ? t("lesson.tableParts.bestFiveEquation") : t("lesson.tableParts.findFirst")}
        </p>
      </div>
      <CoachPanel exercise={exercise}>
        <p className="selection-count m-0 text-center text-[#9fb1c1] [&>strong]:text-(--gold)">
          {t("lesson.foundCount", { count: selected.length })}
        </p>
      </CoachPanel>
    </>
  );
}

export function HandGroupsView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const { handGroups } = useLocalizedContent();
  const [activeIndex, setActiveIndex] = useState(0);
  const viewed = useCourseStore((state) => state.viewedIds);
  const mark = useCourseStore((state) => state.markViewed);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const activeGroup = handGroups[activeIndex]!;
  const viewedGroups = viewed.includes("0") ? viewed : ["0", ...viewed];
  const view = (id: string, index: number) => {
    const next = viewedGroups.includes(id) ? viewedGroups : [...viewedGroups, id];
    setActiveIndex(index);
    mark(id);
    if (next.length === 3)
      setFeedback({ kind: "correct", explanation: t("lesson.handGroups.complete") }, "认识牌型");
  };
  return (
    <>
      <div
        className="poker-table hand-groups-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] flex min-h-0! flex-col justify-center gap-3 px-8 py-10 min-[760px]:min-h-[34rem]! min-[760px]:p-8 min-[1000px]:min-h-[calc(100vh-7.5rem)]! [&>*]:relative! [&>*]:z-[1]"
        aria-live="polite"
      >
        <header className="hand-group-heading flex items-baseline justify-between gap-3 px-1">
          <strong>{activeGroup.label}</strong>
          <span className="text-[0.72rem] font-extrabold text-(--gold)">
            {t("lesson.handGroups.order", {
              first: activeGroup.hands[0]!.rank,
              last: activeGroup.hands.at(-1)!.rank,
            })}
          </span>
        </header>
        <div className="hand-list grid grid-cols-1 gap-2 min-[760px]:grid-cols-[repeat(2,minmax(0,1fr))] min-[760px]:gap-3">
          {activeGroup.hands.map((hand) => (
            <article
              key={hand.name}
              className="hand-example grid min-w-0 gap-[0.45rem] rounded-[0.7rem] border border-[rgba(98,160,255,0.4)] bg-[rgba(4,20,26,0.52)] p-[0.6rem] [&_.playing-card]:w-[clamp(2.15rem,10.8vw,2.65rem)]! [&_.playing-card]:border-[1px]! min-[760px]:[&_.playing-card]:w-[clamp(2.45rem,5vw,3.25rem)]!"
              aria-label={t("lesson.handGroups.handAria", {
                rank: hand.rank,
                name: hand.name,
                cards: hand.cards
                  .map(({ rank, suit }) => `${rank}${suit}`)
                  .join(t("common.cardSeparator")),
                rule: hand.rule,
              })}
            >
              <div className="hand-example-copy flex items-baseline justify-between gap-2">
                <strong className="flex items-center gap-[0.4rem] text-[0.82rem] text-[#eef3f7]">
                  <span className="grid size-[1.35rem] place-items-center rounded-full bg-(--gold) text-[0.68rem] text-[#17202a]">
                    {hand.rank}
                  </span>
                  {hand.name}
                </strong>
                <small className="text-[0.68rem] text-[#8fa3b5]">{hand.rule}</small>
              </div>
              <CardRow cards={hand.cards} />
            </article>
          ))}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div
          className="group-buttons grid grid-cols-[repeat(3,1fr)] gap-[0.4rem]"
          aria-label={t("lesson.handGroups.aria")}
        >
          {handGroups.map((group, index) => {
            const viewed = viewedGroups.includes(String(index));
            return (
              <button
                key={group.label}
                type="button"
                aria-label={`${group.label}${viewed ? t("lesson.handGroups.viewedSuffix") : ""}`}
                aria-pressed={activeIndex === index}
                data-viewed={viewed}
                className="relative min-h-11 min-w-17 cursor-pointer rounded-[0.65rem] border border-[#376694] bg-[#11263b] px-1 text-[0.875rem]! whitespace-nowrap text-white after:absolute after:top-[0.2rem] after:right-1 after:text-[0.65rem] after:leading-none after:text-[#718397] after:content-['✓'] aria-pressed:border-(--gold) aria-pressed:text-(--gold) data-[viewed=true]:after:text-(--gold)"
                onClick={() => view(String(index), index)}
              >
                {group.label}
              </button>
            );
          })}
        </div>
      </CoachPanel>
    </>
  );
}
