import {
  chapters as sourceChapters,
  type CardSelectExercise,
  type ChoiceExercise,
  type SequenceExercise,
} from "../../content/lessons";
import { findBestFive } from "../../domain/poker";
import { useCourseStore } from "../../store/courseStore";
import { useI18n } from "../../i18n";
import { CardRow, CoachPanel, DealTable } from "./LessonShared";

const positionClasses: Record<string, string> = {
  button: "position-button",
  sb: "position-sb",
  bb: "position-bb",
  "left-bb": "position-left",
  "left-button": "position-sb",
};

function PositionTable({
  exercise,
  selected,
  correct,
  onSelect,
}: {
  exercise: ChoiceExercise;
  selected?: string;
  correct: boolean;
  onSelect: (id: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="poker-table position-table" aria-label={t("lesson.positionAria")}>
      {exercise.options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`position-seat position-choice ${positionClasses[option.id]}`}
          aria-label={option.label}
          aria-pressed={selected === option.id}
          disabled={correct}
          onClick={() => onSelect(option.id)}
        >
          {option.label}
          {correct && selected === option.id ? (
            <span className="action-marker" role="status">
              {exercise.id === "6-1"
                ? t("lesson.position.sbCorrect")
                : t("lesson.position.currentAction")}
            </span>
          ) : null}
        </button>
      ))}
      {exercise.id === "6-2" ? (
        <span className="position-seat position-bb position-reference">
          {t("lesson.position.bbReference")}
        </span>
      ) : null}
      <p>{t("lesson.position.instruction")}</p>
    </div>
  );
}

export function ChoiceView({ exercise }: { exercise: ChoiceExercise }) {
  const { t, localize } = useI18n();
  const feedback = useCourseStore((state) => state.feedback);
  const selected = useCourseStore((state) => state.selectedIds[0]);
  const selectOne = useCourseStore((state) => state.selectOne);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const chapter = sourceChapters[useCourseStore((state) => state.currentChapter) - 1]!;
  const positionChoice = ["6-1", "6-2", "6-3"].includes(exercise.id);
  const correct = feedback?.kind === "correct";
  const choose = (id: string) => {
    selectOne(id);
    setFeedback(
      id === exercise.answer
        ? { kind: "correct", explanation: exercise.correctExplanation }
        : { kind: "incorrect", explanation: exercise.incorrectExplanation },
      chapter.name,
    );
  };
  const best =
    exercise.showBestFive && exercise.deal?.playerA && exercise.deal.playerB && exercise.deal.board
      ? {
          A: findBestFive([...exercise.deal.playerA, ...exercise.deal.board]),
          B: findBestFive([...exercise.deal.playerB, ...exercise.deal.board]),
        }
      : null;
  const highlightedIds =
    best && feedback
      ? (exercise.answer === "B" ? best.B.cards : best.A.cards).map(({ id }) => id)
      : [];
  return (
    <>
      {positionChoice ? (
        <PositionTable
          exercise={exercise}
          selected={selected}
          correct={correct}
          onSelect={choose}
        />
      ) : exercise.id === "6-4" ? (
        <div className="poker-table position-table position-round-table">
          <p>{t("lesson.position.roundEnd")}</p>
        </div>
      ) : exercise.handExamples ? (
        <div
          className="poker-table hand-groups-table question-hands-table"
          aria-label={t("lesson.handQuestionAria")}
        >
          <div className="hand-list">
            {exercise.handExamples.map((hand) => (
              <article
                key={hand.label}
                className="hand-example"
                aria-label={`${hand.label}：${hand.cards
                  .map(({ rank, suit }) => `${rank}${suit}`)
                  .join("、")}`}
              >
                <div className="hand-example-copy">
                  <strong>{hand.label}</strong>
                  <small>{t("lesson.fiveCardExample")}</small>
                </div>
                <CardRow cards={hand.cards} />
              </article>
            ))}
          </div>
        </div>
      ) : (
        <DealTable deal={exercise.deal} highlighted={highlightedIds} />
      )}
      <CoachPanel exercise={exercise}>
        {positionChoice ? (
          <p className="selection-count">{t("lesson.positionAnswerHint")}</p>
        ) : (
          <div className="answer-grid">
            {exercise.options.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected === option.id}
                disabled={correct}
                onClick={() => choose(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        {best && feedback ? (
          <div className="hand-comparison">
            <span>
              <strong>A: {localize(best.A.name)}</strong>
              {best.A.cards.map(({ rank }) => rank).join("-")}
            </span>
            <span>
              <strong>B: {localize(best.B.name)}</strong>
              {best.B.cards.map(({ rank }) => rank).join("-")}
            </span>
          </div>
        ) : null}
      </CoachPanel>
    </>
  );
}

export function CardSelectView({ exercise }: { exercise: CardSelectExercise }) {
  const { t } = useI18n();
  const selected = useCourseStore((state) => state.selectedIds);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const toggle = useCourseStore((state) => state.toggleSelected);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const chapterName = sourceChapters[useCourseStore((state) => state.currentChapter) - 1]!.name;
  const cards = exercise.cards ?? [...(exercise.holeCards ?? []), ...(exercise.boardCards ?? [])];
  const submit = () => {
    const right = selected.length === 5 && selected.every((id) => exercise.answerIds.includes(id));
    setFeedback(
      right
        ? { kind: "correct", explanation: exercise.correctExplanation }
        : {
            kind: "incorrect",
            explanation: t("lesson.cardSelectWrong"),
          },
      chapterName,
    );
  };
  return (
    <>
      {exercise.holeCards && exercise.boardCards ? (
        <div className="poker-table best-five-table">
          <div className="board-select-zone">
            <span>{t("lesson.communityCardsCount")}</span>
            <CardRow
              cards={exercise.boardCards}
              selected={selected}
              locked={correct}
              selectionLimit={5}
              onSelect={(item) => toggle(item.id)}
            />
          </div>
          <div className="hole-select-zone">
            <span>{t("lesson.holeCardsCount")}</span>
            <CardRow
              cards={exercise.holeCards}
              selected={selected}
              locked={correct}
              selectionLimit={5}
              onSelect={(item) => toggle(item.id)}
            />
          </div>
        </div>
      ) : (
        <DealTable
          board={cards}
          selected={selected}
          locked={correct}
          selectionLimit={5}
          onCard={(item) => toggle(item.id)}
          className="selection-table"
        />
      )}
      <CoachPanel exercise={exercise}>
        <p className="selection-count">{t("lesson.selectedCount", { count: selected.length })}</p>
        <button
          type="button"
          className="button-secondary submit-answer"
          disabled={selected.length !== 5 || correct}
          onClick={submit}
        >
          {t("lesson.submitFive")}
        </button>
      </CoachPanel>
    </>
  );
}

export function SequenceView({ exercise }: { exercise: SequenceExercise }) {
  const { t } = useI18n();
  const sequence = useCourseStore((state) => state.sequence);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const add = useCourseStore((state) => state.addSequenceItem);
  const setFeedback = useCourseStore((state) => state.setFeedback);
  const chapterName = sourceChapters[useCourseStore((state) => state.currentChapter) - 1]!.name;
  const submit = () => {
    const right =
      sequence.length === exercise.answer.length &&
      sequence.every((id, index) => id === exercise.answer[index]);
    setFeedback(
      right
        ? { kind: "correct", explanation: exercise.correctExplanation }
        : {
            kind: "incorrect",
            explanation: t("lesson.sequenceWrong"),
          },
      chapterName,
    );
  };
  return (
    <>
      <div className="poker-table sequence-table">
        <ol>
          {sequence.map((id) => (
            <li key={id}>{exercise.items.find((item) => item.id === id)!.label}</li>
          ))}
        </ol>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="sequence-options">
          {exercise.items.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={sequence.includes(item.id)}
              disabled={correct}
              onClick={() => add(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="button-secondary submit-answer"
          disabled={sequence.length !== exercise.answer.length || correct}
          onClick={submit}
        >
          {t("lesson.checkOrder")}
        </button>
      </CoachPanel>
    </>
  );
}
