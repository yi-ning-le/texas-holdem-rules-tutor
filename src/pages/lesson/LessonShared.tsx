import { type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { PlayingCard } from "../../components/PlayingCard";
import { type Deal, type Exercise } from "../../content/lessons";
import { type Card } from "../../domain/poker";
import { useCourseStore } from "../../store/courseStore";
import { useI18n } from "../../i18n";
import { useLocalizedContent } from "../../i18n/content";

type CardRowProps = {
  cards: readonly Card[];
  selected?: string[];
  highlighted?: string[];
  locked?: boolean;
  selectionLimit?: number;
  onSelect?: (card: Card) => void;
};

export function CardRow({
  cards,
  selected = [],
  highlighted = [],
  locked = false,
  selectionLimit = Infinity,
  onSelect,
}: CardRowProps) {
  return (
    <div className="card-row flex justify-center gap-[clamp(0.22rem,1.2vw,0.75rem)]">
      {cards.map((item, index) => (
        <PlayingCard
          key={item.id}
          card={item}
          selected={selected.includes(item.id)}
          highlighted={highlighted.includes(item.id)}
          disabled={locked || (selected.length >= selectionLimit && !selected.includes(item.id))}
          animationDelay={index * 70}
          onSelect={onSelect ? () => onSelect(item) : undefined}
        />
      ))}
    </div>
  );
}

function FeedbackBox() {
  const { t, localize } = useI18n();
  const answerLabels = {
    correct: t("lesson.feedback.correct"),
    incorrect: t("lesson.feedback.incorrect"),
    "legal-but-off-target": t("lesson.feedback.offTarget"),
    illegal: t("lesson.feedback.illegal"),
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
  const feedback = useCourseStore((state) => state.feedback);
  return feedback ? (
    <div
      className={`feedback-box rounded-[0.75rem] border p-[0.9rem] ${feedbackClasses[feedback.kind]}`}
      role="status"
      aria-live="polite"
    >
      <strong>{answerLabels[feedback.kind]}</strong>
      <p className="mt-[0.4rem] mb-0 text-[0.88rem] leading-[1.55] text-[#ced7df]">
        {localize(feedback.explanation)}
      </p>
    </div>
  ) : (
    <div className="feedback-placeholder min-h-13 rounded-[0.75rem] border border-dashed border-[#2d4052] p-3 text-[0.85rem] text-[#718397]">
      {t("lesson.feedback.placeholder")}
    </div>
  );
}

export function CoachPanel({ exercise, children }: { exercise: Exercise; children: ReactNode }) {
  const { t } = useI18n();
  const { chapters } = useLocalizedContent();
  const navigate = useNavigate();
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const step = useCourseStore((state) => state.currentStep);
  const advance = useCourseStore((state) => state.advanceExercise);
  const chapter = chapters[useCourseStore((state) => state.currentChapter) - 1]!;
  return (
    <aside
      className="coach-panel flex min-w-0 flex-col gap-[0.55rem] rounded-[1rem] border border-(--line) bg-[linear-gradient(145deg,rgba(15,25,37,0.98),rgba(7,13,20,0.98))] p-3 [box-shadow:0_16px_35px_rgba(0,0,0,0.25)] min-[760px]:gap-[0.65rem] min-[760px]:p-[0.85rem] min-[1000px]:gap-[0.9rem] min-[1000px]:p-6"
      aria-labelledby="task-heading"
    >
      <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
        {t("lesson.currentTask", { current: step + 1, total: chapter.exercises.length })}
      </p>
      <h1 id="task-heading" className="mt-[-0.3rem] mb-0 text-[clamp(1.35rem,6vw,2rem)]">
        {exercise.title}
      </h1>
      <p className="coach-copy m-0 leading-[1.5] text-[#aebdcb]">{exercise.explanation}</p>
      <p className="task-callout m-0 border-l-3 border-(--blue) bg-[rgba(25,73,126,0.2)] px-[0.75rem] py-[0.65rem] text-[0.86rem] text-[#e5edf5]">
        {exercise.task}
      </p>
      {children}
      <FeedbackBox />
      <button
        type="button"
        className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)] lesson-next [flex:0_0_auto]"
        disabled={!correct}
        onClick={() => {
          const last = step === chapter.exercises.length - 1;
          advance();
          if (last)
            navigate({
              to: "/chapter/$chapterId/summary",
              params: { chapterId: String(chapter.id) },
            });
        }}
      >
        {step === chapter.exercises.length - 1
          ? t("lesson.completeChapter")
          : t("lesson.nextQuestion")}
      </button>
    </aside>
  );
}

export function DealTable({
  deal,
  board,
  onCard,
  selected = [],
  highlighted = [],
  locked = false,
  selectionLimit,
  className = "",
}: {
  deal?: Deal;
  board?: Card[];
  onCard?: (card: Card) => void;
  selected?: string[];
  highlighted?: string[];
  locked?: boolean;
  selectionLimit?: number;
  className?: string;
}) {
  const { t } = useI18n();
  const visibleBoard = board ?? deal?.board ?? [];
  return (
    <div
      className={`poker-table generic-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] ${deal?.playerB ? "has-two-players" : ""} ${className}`}
    >
      {deal?.playerA ? (
        <div className="showdown-player player-top top-[3%] left-1/2 grid justify-items-center gap-[0.4rem] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>strong]:text-[0.72rem] [&>strong]:text-[#d8e5df]">
          <span>{t("common.playerA")}</span>
          <CardRow cards={deal.playerA} highlighted={highlighted} />
        </div>
      ) : null}
      <div className="board-zone top-[36%] left-1/2 w-[95%] [transform:translate(-50%,-50%)] top-[40%]!">
        {visibleBoard.length > 0 ? (
          <CardRow
            cards={visibleBoard}
            selected={selected}
            highlighted={highlighted}
            locked={locked}
            selectionLimit={selectionLimit}
            onSelect={onCard}
          />
        ) : (
          <p className="empty-board m-auto w-[min(90%,18rem)] rounded-[0.8rem] border border-dashed border-[rgba(120,180,157,0.5)] p-[1.4rem_1rem] text-center text-[#8bb3a5]">
            {t("lesson.boardPlaceholder")}
          </p>
        )}
      </div>
      <div
        className={`pot-chip top-[60%] left-1/2 grid size-[4.1rem] place-items-center [border-radius:50%] border-[7px] border-dashed border-[#f4e7d8] bg-[#a53a36] text-center text-[0.62rem] leading-[1.05] text-white [box-shadow:0_7px_0_#51201e,0_12px_18px_#001b14] [transform:translate(-50%,-50%)] top-[66%]! [&>strong]:text-[1rem] ${deal?.playerB ? "hidden! min-[760px]:grid!" : ""}`}
        aria-label={t("lesson.tableParts.potAria")}
      >
        {t("common.pot")}
        <br />
        <strong>100</strong>
      </div>
      {deal?.playerB ? (
        <div className="showdown-player player-bottom bottom-[2%] left-1/2 grid justify-items-center gap-[0.4rem] [transform:translateX(-50%)] [&>span]:rounded-[999px] [&>span]:border [&>span]:border-(--blue) [&>span]:bg-[rgba(4,12,18,0.86)] [&>span]:px-[0.7rem] [&>span]:py-1 [&>span]:font-bold [&>span]:text-white [&>strong]:text-[0.72rem] [&>strong]:text-[#d8e5df]">
          <span>{t("common.playerB")}</span>
          <CardRow cards={deal.playerB} highlighted={highlighted} />
        </div>
      ) : null}
    </div>
  );
}
