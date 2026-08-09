import { Link, useNavigate } from "@tanstack/react-router";
import { chapterEight, chapters } from "../content/lessons";
import { useCourseStore } from "../store/courseStore";
import { useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";

export function ChapterSummary({ chapterId }: { chapterId: number }) {
  const { t } = useI18n();
  const { chapters: localizedChapters, chapterEight: localizedChapterEight } =
    useLocalizedContent();
  const navigate = useNavigate();
  const errors = useCourseStore((state) => state.errors);
  const prepareNextChapter = useCourseStore((state) => state.prepareNextChapter);
  const sourceChapter = chapterId === 8 ? chapterEight : chapters[chapterId - 1]!;
  const chapter = chapterId === 8 ? localizedChapterEight : localizedChapters[chapterId - 1]!;
  const chapterErrors = Object.entries(errors)
    .filter(([topic]) => topic.includes(sourceChapter.name))
    .reduce((sum, [, count]) => sum + count, 0);
  const exerciseCount = chapterId === 8 ? 3 : chapters[chapterId - 1]!.exercises.length;

  return (
    <main id="main-content" tabIndex={-1} className="complete-shell">
      <section className="complete-card">
        <span className="complete-mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">{t("common.chapterComplete", { chapter: chapter.id })}</p>
        <h1>{chapter.name}</h1>
        <p>{chapter.summary}</p>
        <div className="complete-stats">
          <span>
            <strong>{exerciseCount}</strong>
            {chapterId === 8 ? t("summary.handsCompleted") : t("summary.exercisesCompleted")}
          </span>
          <span>
            <strong>{chapterErrors}</strong>
            {t("summary.chapterErrors")}
          </span>
        </div>
        <div className="summary-actions">
          <Link className="button-secondary" to="/course">
            {t("nav.backToCourse")}
          </Link>
          <button
            type="button"
            className="button-primary"
            onClick={() => {
              if (chapterId === 8) navigate({ to: "/graduation" });
              else if (chapterId === 7) navigate({ to: "/guided" });
              else {
                prepareNextChapter();
                navigate({
                  to: "/chapter/$chapterId",
                  params: { chapterId: String(chapterId + 1) },
                });
              }
            }}
          >
            {chapterId < 7
              ? t("summary.nextChapter", { chapter: chapterId + 1 })
              : chapterId === 7
                ? t("summary.nextChapter", { chapter: 8 })
                : t("course.startGraduation")}
          </button>
        </div>
      </section>
    </main>
  );
}
