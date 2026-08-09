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
