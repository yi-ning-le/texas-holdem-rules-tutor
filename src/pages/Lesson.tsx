import { type Exercise, type SpecialExercise } from "../content/lessons";
import { useCourseStore } from "../store/courseStore";
import { useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";
import { ActionGlossaryView } from "./lesson/ActionGlossaryView";
import { LessonHeader } from "./lesson/LessonHeader";
import { CallActionView, ShowdownView, StreetAdvanceView } from "./lesson/FlowExerciseViews";
import { CardSelectView, ChoiceView, SequenceView } from "./lesson/StandardExerciseViews";
import {
  CommunityView,
  HandGroupsView,
  HoleCardsView,
  TablePartsView,
} from "./lesson/TableIntroExerciseViews";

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
      className={`lesson-shell min-h-screen ${motionDisabled ? "motion-disabled" : ""}`}
    >
      <LessonHeader exerciseCount={chapter.exercises.length} />
      <div
        className="lesson-layout grid gap-2 pt-2 pr-[calc(0.5rem+env(safe-area-inset-right))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[calc(0.5rem+env(safe-area-inset-left))] min-[1000px]:min-h-[calc(100vh-5rem)] min-[1000px]:p-5!"
        key={`${exercise.id}-${replayNonce}`}
      >
        <section
          className="table-column grid! min-w-0 gap-2 min-[1000px]:grid-cols-[minmax(0,1fr)_22rem] min-[1000px]:items-stretch min-[1000px]:gap-4"
          aria-label={t("lesson.tableAria", { chapter: chapterId, exercise: step + 1 })}
        >
          <ExerciseView exercise={exercise} />
        </section>
      </div>
    </main>
  );
}
