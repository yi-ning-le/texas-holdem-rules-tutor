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
  button: "position-button top-[10%] left-1/2 border-(--gold) [transform:translateX(-50%)]",
  sb: "position-sb right-[5%] bottom-[36%]",
  bb: "position-bb bottom-[7%] left-1/2 [transform:translateX(-50%)] [&_.action-marker]:top-auto [&_.action-marker]:bottom-[calc(100%+0.35rem)]",
  "left-bb": "position-left bottom-[36%] left-[5%]",
  "left-button": "position-sb right-[5%] bottom-[36%]",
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
    <div
      className="poker-table position-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px]"
      aria-label={t("lesson.positionAria")}
    >
      {exercise.options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`position-seat position-choice min-h-11 max-w-32 cursor-pointer rounded-full border border-(--blue) bg-[#08141d] px-[0.7rem] py-2 font-extrabold! text-white aria-pressed:border-(--gold) aria-pressed:bg-[#17365a] disabled:aria-pressed:opacity-100! has-[.action-marker]:[box-shadow:0_0_0_4px_rgba(242,206,100,0.5)] ${positionClasses[option.id]}`}
          aria-label={option.label}
          aria-pressed={selected === option.id}
          disabled={correct}
          onClick={() => onSelect(option.id)}
        >
          {option.label}
          {correct && selected === option.id ? (
            <span
              className="action-marker absolute top-[calc(100%+0.35rem)] left-1/2 w-max rounded-full border border-(--gold) bg-[#101923] px-2 py-[0.22rem] text-[0.68rem] text-(--gold) [animation:action-marker-move_700ms_ease_both] [transform:translateX(-50%)]"
              role="status"
            >
              {exercise.id === "6-1"
                ? t("lesson.position.sbCorrect")
                : t("lesson.position.currentAction")}
            </span>
          ) : null}
        </button>
      ))}
      {exercise.id === "6-2" ? (
        <span
          className={`position-seat position-reference min-h-11 rounded-full border border-(--blue) bg-[#08141d] px-[0.7rem] py-2 font-extrabold text-[#aab9c8] ${positionClasses.bb}`}
        >
          {t("lesson.position.bbReference")}
        </span>
      ) : null}
      <p className="top-[48%] left-1/2 w-[80%] text-center text-[#a9becc] [transform:translate(-50%,-50%)]">
        {t("lesson.position.instruction")}
      </p>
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
        <div className="poker-table position-table position-round-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px]">
          <p className="top-[48%] left-1/2 w-[80%] text-center text-(--gold) [transform:translate(-50%,-50%)]">
            {t("lesson.position.roundEnd")}
          </p>
        </div>
      ) : exercise.handExamples ? (
        <div
          className="poker-table hand-groups-table question-hands-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] flex min-h-0! flex-col justify-center gap-3 px-8 py-10 min-[760px]:min-h-[34rem]! min-[760px]:p-8 min-[1000px]:min-h-[calc(100vh-7.5rem)]! [&>*]:relative! [&>*]:z-[1]"
          aria-label={t("lesson.handQuestionAria")}
        >
          <div className="hand-list mx-auto grid w-[min(100%,32rem)] grid-cols-1 gap-2 min-[760px]:gap-3">
            {exercise.handExamples.map((hand) => (
              <article
                key={hand.label}
                className="hand-example grid min-w-0 gap-[0.45rem] rounded-[0.7rem] border border-[rgba(98,160,255,0.4)] bg-[rgba(4,20,26,0.52)] p-[0.6rem] [&_.playing-card]:w-[clamp(2.15rem,10.8vw,2.65rem)]! [&_.playing-card]:border-[1px]! min-[760px]:[&_.playing-card]:w-[clamp(2.45rem,5vw,3.25rem)]!"
                aria-label={`${hand.label}：${hand.cards
                  .map(({ rank, suit }) => `${rank}${suit}`)
                  .join("、")}`}
              >
                <div className="hand-example-copy flex items-baseline justify-between gap-2">
                  <strong className="flex items-center gap-[0.4rem] text-[0.82rem] text-[#eef3f7]">
                    {hand.label}
                  </strong>
                  <small className="text-[0.68rem] text-[#8fa3b5]">
                    {t("lesson.fiveCardExample")}
                  </small>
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
          <p className="selection-count m-0 text-center text-[#9fb1c1] [&>strong]:text-(--gold)">
            {t("lesson.positionAnswerHint")}
          </p>
        ) : (
          <div className="answer-grid grid grid-cols-3 gap-[0.45rem] [&>button]:min-h-[3.65rem] [&>button]:cursor-pointer! [&>button]:rounded-[0.7rem] [&>button]:border [&>button]:border-[#31577e] [&>button]:[background:linear-gradient(#14273c,#0e1e30)] [&>button]:text-white [&>button:hover:not(:disabled)]:border-[#6da7ff] [&>button:hover:not(:disabled)]:[background:#17365a] [&>button[aria-pressed=true]]:border-(--gold) [&>button[aria-pressed=true]]:[background:#17365a] [&>button[aria-pressed=true]]:[box-shadow:0_0_0_2px_rgba(242,206,100,0.35)] [&>button[aria-pressed=true]:hover:not(:disabled)]:border-[#6da7ff] [&>button[aria-pressed=true]:disabled]:opacity-100!">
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
          <div className="hand-comparison grid gap-[0.45rem] rounded-[0.75rem] bg-[#071019] p-[0.8rem] text-[0.8rem]">
            <span className="flex justify-between gap-2 text-[#9fb0c0]">
              <strong>A: {localize(best.A.name)}</strong>
              {best.A.cards.map(({ rank }) => rank).join("-")}
            </span>
            <span className="flex justify-between gap-2 text-[#9fb0c0]">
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
        <div className="poker-table best-five-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] [&_.playing-card]:w-[clamp(3.15rem,14vw,6rem)]!">
          <div className="board-select-zone top-[10%] left-1/2 grid w-[96%] justify-items-center gap-[0.4rem] [transform:translateX(-50%)] min-[760px]:top-[27%]">
            <span className="rounded-full border border-(--blue) bg-[rgba(4,12,18,0.9)] px-[0.65rem] py-1 text-[0.72rem] font-extrabold text-white">
              {t("lesson.communityCardsCount")}
            </span>
            <CardRow
              cards={exercise.boardCards}
              selected={selected}
              locked={correct}
              selectionLimit={5}
              onSelect={(item) => toggle(item.id)}
            />
          </div>
          <div className="hole-select-zone bottom-[5%] left-1/2 grid w-[96%] justify-items-center gap-[0.4rem] [transform:translateX(-50%)] min-[760px]:bottom-[6%]">
            <span className="rounded-full border border-(--gold) bg-[rgba(4,12,18,0.9)] px-[0.65rem] py-1 text-[0.72rem] font-extrabold text-(--gold)">
              {t("lesson.holeCardsCount")}
            </span>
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
          className="selection-table [&_.board-zone]:w-full [&_.playing-card]:w-[clamp(2.65rem,12.2vw,5.4rem)]! [&_.pot-chip]:hidden!"
        />
      )}
      <CoachPanel exercise={exercise}>
        <p className="selection-count m-0 text-center text-[#9fb1c1] [&>strong]:text-(--gold)">
          {t("lesson.selectedCount", { count: selected.length })}
        </p>
        <button
          type="button"
          className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] submit-answer [&:hover:not(:disabled)]:[transform:translateY(-2px)]!"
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
      <div className="poker-table sequence-table relative min-h-[23rem] overflow-hidden border-[12px] border-transparent [border-radius:42%/15%] [background:radial-gradient(circle_at_45%_35%,rgba(25,138,96,0.32),transparent_42%),linear-gradient(#07513d,#043c2e)_padding-box,linear-gradient(145deg,#6b432b,#27160e_45%,#795038_60%,#23130d)_border-box] [box-shadow:inset_0_0_38px_rgba(0,0,0,0.65),0_20px_45px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:inset-[9px] after:z-0 after:rounded-[inherit] after:border after:border-dashed after:border-[rgba(219,180,102,0.3)] after:content-[''] [&>*]:absolute [&>*]:z-[1] min-[760px]:min-h-[34rem] min-[1000px]:min-h-[calc(100vh-7.5rem)] min-[1000px]:border-[18px] grid place-items-center">
        <ol className="relative z-[1] m-0 grid w-[min(85%,26rem)] gap-[0.45rem] rounded-[0.8rem] border border-[rgba(105,166,255,0.45)] bg-[rgba(4,20,26,0.5)] py-4 pr-4 pl-12">
          {sequence.map((id) => (
            <li key={id} className="p-[0.4rem] text-[#e5edf5]">
              {exercise.items.find((item) => item.id === id)!.label}
            </li>
          ))}
        </ol>
      </div>
      <CoachPanel exercise={exercise}>
        <div className="sequence-options grid grid-cols-[repeat(3,1fr)] gap-[0.4rem]">
          {exercise.items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="min-h-11 min-w-17 cursor-pointer rounded-[0.65rem] border border-[#376694] bg-[#11263b] text-white aria-pressed:border-(--gold) aria-pressed:text-(--gold) disabled:aria-pressed:opacity-100!"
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
          className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] submit-answer [&:hover:not(:disabled)]:[transform:translateY(-2px)]!"
          disabled={sequence.length !== exercise.answer.length || correct}
          onClick={submit}
        >
          {t("lesson.checkOrder")}
        </button>
      </CoachPanel>
    </>
  );
}
