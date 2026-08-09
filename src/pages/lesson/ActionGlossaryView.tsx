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
      <div
        className="poker-table glossary-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] block text-center"
        data-action={currentAction?.id ?? "neutral"}
      >
        <div className="glossary-opponent top-[3%] left-1/2 grid w-[92%] justify-items-center gap-1 [transform:translateX(-50%)]">
          <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.86)] px-[0.65rem] py-[0.22rem] text-[0.72rem] font-bold text-white">
            {t("common.opponent")}
          </span>
          <div
            className="back-row flex justify-center gap-1 [&>.card-back]:grid [&>.card-back]:w-[clamp(2.75rem,10vw,3.6rem)] [&>.card-back]:place-items-center [&>.card-back]:rounded-[0.4rem] [&>.card-back]:border-2 [&>.card-back]:border-[#dbe4ec] [&>.card-back]:text-[rgba(255,255,255,0.7)] [&>.card-back]:[aspect-ratio:0.7] [&>.card-back]:[background:repeating-linear-gradient(45deg,#163d73,#163d73_5px,#0d2b55_5px,#0d2b55_10px)] [&>button.card-back]:cursor-pointer"
            aria-label={t("table.hiddenCards")}
          >
            <span className="card-back w-[clamp(2.25rem,8vw,3rem)]!">♠</span>
            <span className="card-back w-[clamp(2.25rem,8vw,3rem)]!">♠</span>
          </div>
          <strong className="rounded-full border border-[#4e95ff] bg-[#17355b] px-[0.6rem] py-1 text-[0.7rem] text-white">
            {scene?.opponent ?? t("lesson.glossary.waiting")}
          </strong>
        </div>
        <div
          className="pot-chip glossary-pot top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] top-[46%]! [&>strong]:text-[1rem]"
          aria-label={t("lesson.glossary.pot", { amount: scene?.pot ?? 100 })}
        >
          {t("common.pot")}
          <strong>{scene?.pot ?? 100}</strong>
        </div>
        {scene?.folded ? (
          <div className="glossary-fold-result top-[46%] left-[calc(50%+3rem)] rounded-full border border-[#cfa85a] bg-[rgba(67,45,16,0.9)] px-[0.4rem] py-1 text-[0.66rem] font-bold whitespace-nowrap text-[#f5d984] [transform:translateY(-50%)]">
            {t("lesson.glossary.foldResult")}
          </div>
        ) : null}
        <div
          className="glossary-status top-[56%] left-1/2 grid w-[min(88%,22rem)] gap-[0.15rem] [transform:translateX(-50%)]"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <strong className="text-[clamp(1rem,5vw,1.35rem)] text-(--gold)">
            {currentAction?.name ?? t("lesson.glossary.noSelection")}
          </strong>
          <span className="text-[0.78rem] leading-[1.35] text-[#d5e3ed]">
            {currentAction?.effect ?? t("lesson.glossary.choosePrompt")}
          </span>
        </div>
        <div
          className={`glossary-hero bottom-[3%] left-1/2 grid w-[92%] justify-items-center gap-1 [transform:translateX(-50%)] ${scene?.folded ? "glossary-folded" : ""}`}
        >
          <span className="rounded-full border border-(--gold) bg-[rgba(4,12,18,0.86)] px-[0.65rem] py-[0.22rem] text-[0.72rem] font-bold text-(--gold)">
            {t("common.you")}
          </span>
          <div className="glossary-hero-content flex items-center gap-2">
            <div
              className={`glossary-hole-cards relative [&_.card-row]:gap-[0.2rem]! [&_.playing-card]:w-[clamp(2.15rem,9vw,3.25rem)]! ${scene?.folded ? "after:absolute after:top-1/2 after:left-1/2 after:z-[1] after:rounded-full after:bg-[#5b2424] after:px-[0.35rem] after:py-[0.15rem] after:text-[0.65rem] after:font-bold after:whitespace-nowrap after:text-[#ffd0d0] after:content-[attr(data-fold-label)] after:[transform:translate(-50%,-50%)] [&_.playing-card]:opacity-[0.38] [&_.playing-card]:[filter:grayscale(0.8)] [&_.playing-card]:[transform:rotate(-9deg)_translateY(0.25rem)] [&_.playing-card+_.playing-card]:[transform:rotate(9deg)_translateY(0.25rem)]" : ""}`}
              data-fold-label={t("lesson.glossary.folded")}
              aria-label={
                scene?.folded
                  ? t("lesson.glossary.holeCardsFolded")
                  : t("lesson.glossary.holeCards")
              }
            >
              <CardRow cards={glossaryHoleCards} />
            </div>
            <div className="glossary-hero-facts grid gap-1 text-left">
              <div
                className="glossary-investment flex items-center gap-[0.35rem] whitespace-nowrap"
                data-chips={investedChips}
              >
                {investedChips > 0 ? (
                  <span className="glossary-investment-chips flex items-center" aria-hidden="true">
                    {Array.from({ length: investedChips }, (_, index) => (
                      <span
                        key={index}
                        className="-ml-[0.28rem] size-[0.7rem] rounded-full border-2 border-dashed border-[#f4e7d8] bg-[#a53a36] [box-shadow:0_1px_0_#51201e] first:ml-0"
                      />
                    ))}
                  </span>
                ) : null}
                <strong className="text-[0.72rem] text-white">
                  {t("lesson.glossary.investedAmount", { amount: scene?.invested ?? 0 })}
                </strong>
              </div>
              <div
                className={`glossary-stack flex items-center gap-[0.35rem] whitespace-nowrap ${scene?.stack === 0 ? "glossary-stack-empty" : ""}`}
              >
                {scene?.stack === 0 ? (
                  <span
                    className="glossary-empty-stack relative h-[0.9rem] w-4 rounded-[50%] border border-dashed border-[#718397] opacity-70 after:absolute after:top-1/2 after:left-[-0.1rem] after:w-[1.1rem] after:border-t after:border-[#91a4b5] after:content-[''] after:[transform:rotate(-35deg)]"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="glossary-chip-stack relative h-[0.9rem] w-4 [&>span]:absolute [&>span]:left-0 [&>span]:h-[0.35rem] [&>span]:w-4 [&>span]:rounded-[50%] [&>span]:border [&>span]:border-[#f4e7d8] [&>span]:bg-[#a53a36] [&>span:nth-child(1)]:top-0 [&>span:nth-child(2)]:top-[0.24rem] [&>span:nth-child(3)]:top-[0.48rem]"
                    aria-hidden="true"
                  >
                    <span />
                    <span />
                    <span />
                  </span>
                )}
                <small
                  className={`text-[0.7rem] ${scene?.stack === 0 ? "text-[#f0c5a0]" : "text-[#bed0db]"}`}
                >
                  {t("lesson.glossary.stack", { stack: scene?.stack ?? 500 })}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="glossary-list grid gap-[0.35rem]">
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
                className="group grid min-h-13 cursor-pointer gap-[0.15rem] rounded-[0.55rem] border border-[#29445e] bg-[#0a1722] px-[0.6rem] py-[0.45rem] text-left text-white [transition:border-color_150ms_ease,background_150ms_ease,box-shadow_150ms_ease,transform_100ms_ease] hover:border-[#6da7ff] hover:bg-[#10263d] active:[transform:translateY(1px)] aria-pressed:border-(--gold) aria-pressed:bg-[linear-gradient(135deg,rgba(91,69,24,0.55),#10263d)] aria-pressed:[box-shadow:0_0_0_2px_rgba(242,206,100,0.28),0_8px_18px_rgba(0,0,0,0.22)]"
                onClick={() => view(action.id)}
              >
                <strong className="flex items-center gap-[0.35rem]">
                  <span
                    className="glossary-check invisible w-4 flex-[0_0_1rem] text-center text-[0.9rem] font-black text-[#77d68e] group-data-[viewed=true]:visible"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  {action.name}
                </strong>
                <span className="text-[0.7rem] text-[#92a4b5]">{action.meaning}</span>
              </button>
            );
          })}
        </div>
      </CoachPanel>
    </>
  );
}
