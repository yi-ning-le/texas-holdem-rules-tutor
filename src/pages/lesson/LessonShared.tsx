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
    <div className="card-row">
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
  const feedback = useCourseStore((state) => state.feedback);
  return feedback ? (
    <div className={`feedback-box feedback-${feedback.kind}`} role="status" aria-live="polite">
      <strong>{answerLabels[feedback.kind]}</strong>
      <p>{localize(feedback.explanation)}</p>
    </div>
  ) : (
    <div className="feedback-placeholder">{t("lesson.feedback.placeholder")}</div>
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
    <aside className="coach-panel" aria-labelledby="task-heading">
      <p className="eyebrow">
        {t("lesson.currentTask", { current: step + 1, total: chapter.exercises.length })}
      </p>
      <h1 id="task-heading">{exercise.title}</h1>
      <p className="coach-copy">{exercise.explanation}</p>
      <p className="task-callout">{exercise.task}</p>
      {children}
      <FeedbackBox />
      <button
        type="button"
        className="button-primary lesson-next"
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
      className={`poker-table generic-table ${deal?.playerB ? "has-two-players" : ""} ${className}`}
    >
      {deal?.playerA ? (
        <div className="showdown-player player-top">
          <span>{t("common.playerA")}</span>
          <CardRow cards={deal.playerA} highlighted={highlighted} />
        </div>
      ) : null}
      <div className="board-zone">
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
          <p className="empty-board">{t("lesson.boardPlaceholder")}</p>
        )}
      </div>
      <div className="pot-chip" aria-label={t("lesson.tableParts.potAria")}>
        {t("common.pot")}
        <br />
        <strong>100</strong>
      </div>
      {deal?.playerB ? (
        <div className="showdown-player player-bottom">
          <span>{t("common.playerB")}</span>
          <CardRow cards={deal.playerB} highlighted={highlighted} />
        </div>
      ) : null}
    </div>
  );
}
