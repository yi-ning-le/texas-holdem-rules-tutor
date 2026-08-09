import { Link } from "@tanstack/react-router";
import { RuleHelp } from "../../components/RuleHelp";
import { useCourseStore } from "../../store/courseStore";
import { LanguageSwitcher, useI18n } from "../../i18n";
import { useLocalizedContent } from "../../i18n/content";

export function LessonHeader({ exerciseCount }: { exerciseCount: number }) {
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
    <header className="lesson-header grid min-h-[4rem] grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-[#19232d] bg-[rgba(7,10,13,0.94)] pt-[calc(0.45rem+env(safe-area-inset-top))] pr-[calc(0.65rem+env(safe-area-inset-right))] pb-[0.45rem] pl-[calc(0.65rem+env(safe-area-inset-left))] min-[760px]:min-h-[4.5rem] min-[760px]:grid-cols-[auto_1fr_auto_auto] min-[760px]:pr-[calc(1.5rem+env(safe-area-inset-right))] min-[760px]:pl-[calc(1.5rem+env(safe-area-inset-left))]">
      <Link
        className="brand-button lesson-brand block min-h-11 w-[2.4rem] min-w-11 cursor-pointer border-0 font-extrabold text-[1.8rem] text-white no-underline [background:none] min-[760px]:w-auto min-[760px]:text-[1rem]"
        to="/course"
        aria-label={t("nav.backToCourse")}
      >
        <span className="brand-full hidden min-[760px]:inline">{t("brand.name")}</span>
        <span className="brand-back inline min-[760px]:hidden" aria-hidden="true">
          ‹
        </span>
      </Link>
      <div className="lesson-heading flex min-w-0 flex-col text-[0.72rem] text-[#6e8093] min-[760px]:ml-4 [&>strong]:overflow-hidden [&>strong]:text-[1rem] [&>strong]:text-[#eef2f6] [&>strong]:text-ellipsis [&>strong]:whitespace-nowrap">
        <span>
          {t("common.chapterProgress", {
            chapter: chapterId,
            current: step + 1,
            total: exerciseCount,
          })}
        </span>
        <strong>{chapters[chapterId - 1]!.name}</strong>
      </div>
      <p className="progress-label hidden min-[760px]:m-0 min-[760px]:mr-4 min-[760px]:block min-[760px]:text-[#9fb0c0] [&>span]:text-(--blue)">
        <span>{t("lesson.overallProgress")}</span>{" "}
        {Math.min(25, completedExercises + (completed.includes(chapterId) ? 0 : 1))} / 25
      </p>
      <div className="header-controls flex justify-end gap-1">
        <button
          type="button"
          className="control-button min-h-11 min-w-11 cursor-pointer rounded-[0.65rem] border border-transparent bg-transparent text-[#dce5ee] hover:border-[#2f4358] hover:bg-[#111a23] min-[760px]:px-[0.65rem] [&>span:first-child]:block [&>span:first-child]:text-[1rem] min-[760px]:[&>span:first-child]:inline min-[760px]:[&>span:first-child]:text-[1.15rem] [&>.control-label]:block [&>.control-label]:text-[0.62rem] [&>.control-label]:leading-none min-[760px]:[&>.control-label]:ml-[0.35rem] min-[760px]:[&>.control-label]:inline min-[760px]:[&>.control-label]:text-[0.75rem]"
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
            className="control-button min-h-11 min-w-11 cursor-pointer rounded-[0.65rem] border border-transparent bg-transparent text-[#dce5ee] hover:border-[#2f4358] hover:bg-[#111a23] min-[760px]:px-[0.65rem] [&>span:first-child]:block [&>span:first-child]:text-[1rem] min-[760px]:[&>span:first-child]:inline min-[760px]:[&>span:first-child]:text-[1.15rem] [&>.control-label]:block [&>.control-label]:text-[0.62rem] [&>.control-label]:leading-none min-[760px]:[&>.control-label]:ml-[0.35rem] min-[760px]:[&>.control-label]:inline min-[760px]:[&>.control-label]:text-[0.75rem]"
            aria-label={t("controls.replayAnimation")}
            onClick={replayAnimations}
          >
            <span aria-hidden="true">↻</span>
            <span className="control-label">{t("controls.replayShort")}</span>
          </button>
        ) : (
          <button
            type="button"
            className="control-button min-h-11 min-w-11 cursor-pointer rounded-[0.65rem] border border-transparent bg-transparent text-[#dce5ee] hover:border-[#2f4358] hover:bg-[#111a23] min-[760px]:px-[0.65rem] [&>span:first-child]:block [&>span:first-child]:text-[1rem] min-[760px]:[&>span:first-child]:inline min-[760px]:[&>span:first-child]:text-[1.15rem] [&>.control-label]:block [&>.control-label]:text-[0.62rem] [&>.control-label]:leading-none min-[760px]:[&>.control-label]:ml-[0.35rem] min-[760px]:[&>.control-label]:inline min-[760px]:[&>.control-label]:text-[0.75rem]"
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
