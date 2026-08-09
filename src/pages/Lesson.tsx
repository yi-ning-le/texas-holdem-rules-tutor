import { type ReactNode, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { PlayingCard } from "../components/PlayingCard";
import { RuleHelp } from "../components/RuleHelp";
import {
  chapters as sourceChapters,
  type CardSelectExercise,
  type ChoiceExercise,
  type Deal,
  type Exercise,
  type SequenceExercise,
  type SpecialExercise,
} from "../content/lessons";
import { card, findBestFive, type Card } from "../domain/poker";
import { useCourseStore } from "../store/courseStore";
import { LanguageSwitcher, useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";

const glossaryHoleCards = [card("A", "♠"), card("J", "♥")];

function LessonHeader({ exerciseCount }: { exerciseCount: number }) {
  const { t } = useI18n();
  const { chapters } = useLocalizedContent();
  const chapterId = useCourseStore((state) => state.currentChapter);
  const step = useCourseStore((state) => state.currentStep);
  const completed = useCourseStore((state) => state.completedChapters);
  const muted = useCourseStore((state) => state.muted);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const toggleMuted = useCourseStore((state) => state.toggleMuted);
  const skipAnimations = useCourseStore((state) => state.skipAnimations);
  const replayAnimations = useCourseStore((state) => state.replayAnimations);
  const completedExercises = chapters.reduce(
    (total, chapter) =>
      total +
      (completed.includes(chapter.id)
        ? chapter.exercises.length
        : chapter.id === chapterId
          ? step
          : 0),
    0,
  );

  return (
    <header className="lesson-header">
      <Link className="brand-button lesson-brand" to="/course" aria-label={t("nav.backToCourse")}>
        <span className="brand-full">{t("brand.name")}</span>
        <span className="brand-back" aria-hidden="true">
          ‹
        </span>
      </Link>
      <div className="lesson-heading">
        <span>
          {t("common.chapterProgress", {
            chapter: chapterId,
            current: step + 1,
            total: exerciseCount,
          })}
        </span>
        <strong>{chapters[chapterId - 1]!.name}</strong>
      </div>
      <p className="progress-label">
        <span>{t("lesson.overallProgress")}</span>{" "}
        {Math.min(25, completedExercises + (completed.includes(chapterId) ? 0 : 1))} / 25
      </p>
      <div className="header-controls">
        <button
          type="button"
          className="control-button"
          aria-label={muted ? t("controls.soundOn") : t("controls.mute")}
          aria-pressed={muted}
          onClick={toggleMuted}
        >
          <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
          <span className="control-label">
            {muted ? t("controls.unmuteShort") : t("controls.mute")}
          </span>
        </button>
        {motionDisabled ? (
          <button
            type="button"
            className="control-button"
            aria-label={t("controls.replayAnimation")}
            onClick={replayAnimations}
          >
            <span aria-hidden="true">↻</span>
            <span className="control-label">{t("controls.replayShort")}</span>
          </button>
        ) : (
          <button
            type="button"
            className="control-button"
            aria-label={t("controls.skipAnimation")}
            onClick={skipAnimations}
          >
            <span aria-hidden="true">↠</span>
            <span className="control-label">{t("controls.skipShort")}</span>
          </button>
        )}
        <LanguageSwitcher />
        <RuleHelp />
      </div>
    </header>
  );
}

type CardRowProps = {
  cards: readonly Card[];
  selected?: string[];
  highlighted?: string[];
  locked?: boolean;
  selectionLimit?: number;
  onSelect?: (card: Card) => void;
};

function CardRow({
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

function CoachPanel({ exercise, children }: { exercise: Exercise; children: ReactNode }) {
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

function DealTable({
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

function ChoiceView({ exercise }: { exercise: ChoiceExercise }) {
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

function CardSelectView({ exercise }: { exercise: CardSelectExercise }) {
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

function SequenceView({ exercise }: { exercise: SequenceExercise }) {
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

function HoleCardsView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table scene-one-table">
        <div className="seat seat-top">
          <span>{t("common.playerA")}</span>
          <div className="back-row">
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
        <div className="board-zone">
          <p className="empty-board">{t("lesson.communityPlaceholder")}</p>
        </div>
        <div className="pot-chip">
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </div>
        <div className="seat seat-bottom active-seat">
          <span>{t("table.heroStack", { stack: 500 })}</span>
          <CardRow cards={cards} selected={selected} locked={correct} onSelect={select} />
          {selected.length === 2 ? (
            <b className="card-count">{t("lesson.holeCardsCount")} ✓</b>
          ) : null}
        </div>
      </div>
      <CoachPanel exercise={exercise}>{null}</CoachPanel>
    </>
  );
}

function CommunityView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table scene-one-table">
        <div className="board-zone">
          {count > 0 ? (
            <CardRow
              cards={deal.board!.slice(0, count)}
              selected={selected}
              locked={correct}
              onSelect={selecting ? select : undefined}
            />
          ) : (
            <p className="empty-board">{t("lesson.communityPlaceholder")}</p>
          )}
        </div>
        <div className="pot-chip">
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </div>
        <div className="seat seat-bottom active-seat">
          <span>{t("table.heroStack", { stack: 500 })}</span>
          <CardRow cards={deal.playerA!} />
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        {!selecting ? (
          <button type="button" className="button-secondary submit-answer" onClick={nextStreet}>
            {dealLabel}
          </button>
        ) : (
          <p className="selection-count">{t("lesson.selectedCount", { count: selected.length })}</p>
        )}
      </CoachPanel>
    </>
  );
}

function TablePartsView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table table-parts-table">
        <div className="table-parts-board" aria-label={t("lesson.communityCardsCount")}>
          <span>{t("lesson.communityCardsCount")}</span>
          <CardRow cards={deal.board!} highlighted={complete ? sevenCards : []} />
        </div>
        <div className="table-parts-hole" aria-label={t("lesson.holeCardsCount")}>
          <span>{t("lesson.holeCardsCount")}</span>
          <CardRow cards={deal.playerA!} highlighted={complete ? sevenCards : []} />
        </div>
        <button
          type="button"
          className={`pot-chip table-part-button ${selected.includes("pot") ? "part-found" : ""}`}
          aria-pressed={selected.includes("pot")}
          onClick={() => choose("pot")}
        >
          {t("common.pot")}
          <br />
          <strong>100</strong>
        </button>
        <button
          type="button"
          className={`dealer-button ${selected.includes("button") ? "part-found" : ""}`}
          aria-pressed={selected.includes("button")}
          onClick={() => choose("button")}
        >
          D<br />
          <small>Button</small>
        </button>
        <p className="seven-five">
          {complete ? t("lesson.tableParts.bestFiveEquation") : t("lesson.tableParts.findFirst")}
        </p>
      </div>
      <CoachPanel exercise={exercise}>
        <p className="selection-count">{t("lesson.foundCount", { count: selected.length })}</p>
      </CoachPanel>
    </>
  );
}

function HandGroupsView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table hand-groups-table" aria-live="polite">
        <header className="hand-group-heading">
          <strong>{activeGroup.label}</strong>
          <span>
            {t("lesson.handGroups.order", {
              first: activeGroup.hands[0]!.rank,
              last: activeGroup.hands.at(-1)!.rank,
            })}
          </span>
        </header>
        <div className="hand-list">
          {activeGroup.hands.map((hand) => (
            <article
              key={hand.name}
              className="hand-example"
              aria-label={t("lesson.handGroups.handAria", {
                rank: hand.rank,
                name: hand.name,
                cards: hand.cards
                  .map(({ rank, suit }) => `${rank}${suit}`)
                  .join(t("common.cardSeparator")),
                rule: hand.rule,
              })}
            >
              <div className="hand-example-copy">
                <strong>
                  <span>{hand.rank}</span>
                  {hand.name}
                </strong>
                <small>{hand.rule}</small>
              </div>
              <CardRow cards={hand.cards} />
            </article>
          ))}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="group-buttons" aria-label={t("lesson.handGroups.aria")}>
          {handGroups.map((group, index) => {
            const viewed = viewedGroups.includes(String(index));
            return (
              <button
                key={group.label}
                type="button"
                aria-label={`${group.label}${viewed ? t("lesson.handGroups.viewedSuffix") : ""}`}
                aria-pressed={activeIndex === index}
                data-viewed={viewed}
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

function ShowdownView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table showdown-table">
        <div
          className={`showdown-player player-top ${compared ? "winner-seat" : ""}`}
          data-player="A"
        >
          <span>{compared ? t("lesson.showdown.winnerA") : t("common.playerA")}</span>
          <CardRow cards={deal.playerA!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="board-zone">
          <CardRow cards={deal.board!} highlighted={compared ? bestAIds : []} />
        </div>
        <div className="pot-chip">
          {t("common.pot")}
          <br />
          <strong>200</strong>
        </div>
        <div
          className={`showdown-player player-bottom ${compared ? "showdown-nonwinner" : ""}`}
          data-player="B"
        >
          <span>{t("common.playerB")}</span>
          <CardRow cards={deal.playerB!} />
          {compared ? (
            <strong className="showdown-hand-label">{t("lesson.showdown.tripsNine")}</strong>
          ) : null}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="answer-grid">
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
          <div className="hand-comparison">
            <strong className="showdown-comparison">{t("lesson.showdown.comparison")}</strong>
          </div>
        ) : null}
      </CoachPanel>
    </>
  );
}

function StreetAdvanceView({ exercise }: { exercise: SpecialExercise }) {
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
        <div className="street-progress">
          {stages.map((stage, index) => (
            <span key={stage} className={index <= substep ? "street-current" : ""}>
              {stage}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="button-secondary submit-answer"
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

function CallActionView({ exercise }: { exercise: SpecialExercise }) {
  const { t } = useI18n();
  const pot = useCourseStore((state) => state.pot);
  const stack = useCourseStore((state) => state.stack);
  const selected = useCourseStore((state) => state.selectedIds[0]);
  const correct = useCourseStore((state) => state.feedback?.kind === "correct");
  const choose = useCourseStore((state) => state.chooseAction);
  return (
    <>
      <div className="poker-table action-table">
        <div className="action-opponent">
          <span>{t("common.opponent")}</span>
          <div className="back-row">
            <div className="card-back">♠</div>
            <div className="card-back">♠</div>
          </div>
          <strong>{t("lesson.call.bet50")}</strong>
        </div>
        <div className={`pot-chip action-pot ${correct ? "pot-grown" : ""}`}>
          {t("common.pot")}
          <br />
          <strong>{pot}</strong>
        </div>
        <div className="action-you">
          <span>{t("common.you")}</span>
          <strong>{t("lesson.call.stack", { stack })}</strong>
          {correct ? (
            <small>{t("lesson.call.matched")}</small>
          ) : (
            <small>{t("lesson.call.waiting")}</small>
          )}
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="scenario-facts">
          <span>
            {t("common.pot")}
            <strong>100</strong>
          </span>
          <span>
            {t("lesson.call.opponentBet")}
            <strong>50</strong>
          </span>
          <span>
            {t("lesson.call.remaining")}
            <strong>500</strong>
          </span>
        </div>
        <div className="action-buttons lesson-action-buttons">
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

function ActionGlossaryView({ exercise }: { exercise: SpecialExercise }) {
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
      <div className="poker-table glossary-table" data-action={currentAction?.id ?? "neutral"}>
        <div className="glossary-opponent">
          <span>{t("common.opponent")}</span>
          <div className="back-row" aria-label={t("table.hiddenCards")}>
            <span className="card-back">♠</span>
            <span className="card-back">♠</span>
          </div>
          <strong>{scene?.opponent ?? t("lesson.glossary.waiting")}</strong>
        </div>
        <div
          className="pot-chip glossary-pot"
          aria-label={t("lesson.glossary.pot", { amount: scene?.pot ?? 100 })}
        >
          {t("common.pot")}
          <strong>{scene?.pot ?? 100}</strong>
        </div>
        {scene?.folded ? (
          <div className="glossary-fold-result">{t("lesson.glossary.foldResult")}</div>
        ) : null}
        <div className="glossary-status" role="status" aria-live="polite" aria-atomic="true">
          <strong>{currentAction?.name ?? t("lesson.glossary.noSelection")}</strong>
          <span>{currentAction?.effect ?? t("lesson.glossary.choosePrompt")}</span>
        </div>
        <div className={`glossary-hero ${scene?.folded ? "glossary-folded" : ""}`}>
          <span>{t("common.you")}</span>
          <div className="glossary-hero-content">
            <div
              className="glossary-hole-cards"
              data-fold-label={t("lesson.glossary.folded")}
              aria-label={
                scene?.folded
                  ? t("lesson.glossary.holeCardsFolded")
                  : t("lesson.glossary.holeCards")
              }
            >
              <CardRow cards={glossaryHoleCards} />
            </div>
            <div className="glossary-hero-facts">
              <div className="glossary-investment" data-chips={investedChips}>
                {investedChips > 0 ? (
                  <span className="glossary-investment-chips" aria-hidden="true">
                    {Array.from({ length: investedChips }, (_, index) => (
                      <span key={index} />
                    ))}
                  </span>
                ) : null}
                <strong>
                  {t("lesson.glossary.investedAmount", { amount: scene?.invested ?? 0 })}
                </strong>
              </div>
              <div className={`glossary-stack ${scene?.stack === 0 ? "glossary-stack-empty" : ""}`}>
                {scene?.stack === 0 ? (
                  <span className="glossary-empty-stack" aria-hidden="true" />
                ) : (
                  <span className="glossary-chip-stack" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                )}
                <small>{t("lesson.glossary.stack", { stack: scene?.stack ?? 500 })}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="glossary-list">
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
                onClick={() => view(action.id)}
              >
                <strong>
                  <span className="glossary-check" aria-hidden="true">
                    ✓
                  </span>
                  {action.name}
                </strong>
                <span>{action.meaning}</span>
              </button>
            );
          })}
        </div>
      </CoachPanel>
    </>
  );
}

function SpecialView({ exercise }: { exercise: SpecialExercise }) {
  return exercise.special === "hole-cards" ? (
    <HoleCardsView exercise={exercise} />
  ) : exercise.special === "community-streets" ? (
    <CommunityView exercise={exercise} />
  ) : exercise.special === "table-parts" ? (
    <TablePartsView exercise={exercise} />
  ) : exercise.special === "hand-groups" ? (
    <HandGroupsView exercise={exercise} />
  ) : exercise.special === "showdown" ? (
    <ShowdownView exercise={exercise} />
  ) : exercise.special === "street-advance" ? (
    <StreetAdvanceView exercise={exercise} />
  ) : exercise.special === "call-action" ? (
    <CallActionView exercise={exercise} />
  ) : (
    <ActionGlossaryView exercise={exercise} />
  );
}

function ExerciseView({ exercise }: { exercise: Exercise }) {
  return exercise.kind === "choice" ? (
    <ChoiceView exercise={exercise} />
  ) : exercise.kind === "card-select" ? (
    <CardSelectView exercise={exercise} />
  ) : exercise.kind === "sequence" ? (
    <SequenceView exercise={exercise} />
  ) : (
    <SpecialView exercise={exercise} />
  );
}

export function Lesson() {
  const { t } = useI18n();
  const { chapters } = useLocalizedContent();
  const chapterId = useCourseStore((state) => state.currentChapter);
  const step = useCourseStore((state) => state.currentStep);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const replayNonce = useCourseStore((state) => state.replayNonce);
  const chapter = chapters[chapterId - 1] ?? chapters[0]!;
  const exercise = chapter.exercises[step] ?? chapter.exercises[0]!;
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`lesson-shell ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <LessonHeader exerciseCount={chapter.exercises.length} />
      <div className="lesson-layout" key={`${exercise.id}-${replayNonce}`}>
        <section
          className="table-column"
          aria-label={t("lesson.tableAria", { chapter: chapterId, exercise: step + 1 })}
        >
          <ExerciseView exercise={exercise} />
        </section>
      </div>
    </main>
  );
}
