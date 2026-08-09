import { Link, useNavigate } from "@tanstack/react-router";
import { sequentialChapterPrefix } from "../domain/progress";
import { useCourseStore } from "../store/courseStore";
import { LanguageSwitcher, useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";

export function CourseMap() {
  const { t } = useI18n();
  const { allChapterCards } = useLocalizedContent();
  const navigate = useNavigate();
  const currentChapter = useCourseStore((state) => state.currentChapter);
  const currentStep = useCourseStore((state) => state.currentStep);
  const completed = useCourseStore((state) => state.completedChapters);
  const graduationCompleted = useCourseStore((state) => state.graduationCompleted);
  const guidedHand = useCourseStore((state) => state.guidedHand);
  const guidedDecision = useCourseStore((state) => state.guidedDecision);
  const openChapter = useCourseStore((state) => state.openChapter);
  const restartGuided = useCourseStore((state) => state.restartGuided);
  const safeCompleted = sequentialChapterPrefix(completed);
  const unlockedThrough = Math.min(8, safeCompleted.length + 1);

  const open = (chapter: number) => {
    if (chapter === 8) {
      if (safeCompleted.includes(8)) restartGuided();
      navigate({ to: "/guided" });
    } else {
      openChapter(chapter);
      navigate({ to: "/chapter/$chapterId", params: { chapterId: String(chapter) } });
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="map-shell">
      <header className="map-header">
        <div className="map-toolbar">
          <Link className="brand-button map-brand" to="/">
            {t("brand.name")}
          </Link>
          <LanguageSwitcher />
        </div>
        <div>
          <p className="eyebrow">{t("course.eyebrow")}</p>
          <h1>
            <span>{t("course.titleLineOne")}</span>
            <span>{t("course.titleLineTwo")}</span>
          </h1>
        </div>
        <p>{t("course.completed", { count: safeCompleted.length })}</p>
      </header>
      <section className="chapter-grid" aria-label={t("course.chaptersAria")}>
        {allChapterCards.map((chapter) => {
          const done = safeCompleted.includes(chapter.id);
          const unlocked = chapter.id <= unlockedThrough;
          const inProgress =
            !done &&
            ((chapter.id === currentChapter && currentStep > 0) ||
              (chapter.id === 8 && (guidedHand > 0 || guidedDecision > 0)));
          const statusCode = done
            ? "completed"
            : !unlocked
              ? "locked"
              : inProgress
                ? "in-progress"
                : "not-started";
          const status = done
            ? t("course.status.completed")
            : !unlocked
              ? t("course.status.locked")
              : inProgress
                ? t("course.status.inProgress")
                : t("course.status.notStarted");
          return (
            <article
              key={chapter.id}
              className={`chapter-card ${done ? "chapter-done" : ""} ${!unlocked ? "chapter-locked" : ""}`}
            >
              <div className="chapter-number">{String(chapter.id).padStart(2, "0")}</div>
              <div className="chapter-copy">
                <span className={`chapter-status status-${statusCode}`}>
                  {done ? "✓ " : ""}
                  {status}
                </span>
                <h2>{chapter.name}</h2>
                <p>{t("common.minutes", { count: chapter.minutes })}</p>
                {chapter.id === 8 && unlocked ? <small>{t("course.guidedNote")}</small> : null}
              </div>
              <button type="button" disabled={!unlocked} onClick={() => open(chapter.id)}>
                {done ? t("course.review") : inProgress ? t("course.continue") : t("course.start")}
              </button>
            </article>
          );
        })}
      </section>
      <section className={`graduation-entry ${safeCompleted.length < 8 ? "chapter-locked" : ""}`}>
        <div>
          <p className="eyebrow">{t("course.finishEyebrow")}</p>
          <h2>{t("course.graduationTitle")}</h2>
          <p>
            {safeCompleted.length < 8 ? t("course.graduationLocked") : t("course.graduationReady")}
          </p>
        </div>
        <button
          type="button"
          className="button-primary"
          disabled={safeCompleted.length < 8}
          onClick={() =>
            navigate({ to: graduationCompleted ? "/learning-summary" : "/graduation" })
          }
        >
          {graduationCompleted ? t("course.viewSummary") : t("course.startGraduation")}
        </button>
      </section>
    </main>
  );
}
