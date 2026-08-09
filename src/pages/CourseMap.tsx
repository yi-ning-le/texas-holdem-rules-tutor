import { Link, useNavigate } from "@tanstack/react-router";
import { sequentialChapterPrefix } from "../domain/progress";
import { useCourseStore } from "../store/courseStore";
import { LanguageSwitcher, useI18n } from "../i18n";
import { useLocalizedContent } from "../i18n/content";

const statusClasses = {
  completed: "chapter-status status-completed text-[0.68rem] font-extrabold text-(--gold)",
  "in-progress": "chapter-status status-in-progress text-[0.68rem] font-extrabold text-[#68a6ff]",
  locked:
    "chapter-status status-locked text-[0.68rem] font-extrabold text-[#8295a8] opacity-[0.55]",
  "not-started": "chapter-status status-not-started text-[0.68rem] font-extrabold text-[#8295a8]",
} as const;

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
    <main
      id="main-content"
      tabIndex={-1}
      className="map-shell min-h-screen pt-[calc(1rem+env(safe-area-inset-top))] pr-[calc(1rem+env(safe-area-inset-right))] pb-[calc(1rem+env(safe-area-inset-bottom))] pl-[calc(1rem+env(safe-area-inset-left))] min-[1000px]:p-8"
    >
      <header className="map-header mx-auto mb-5 grid w-[min(100%,74rem)] grid-cols-[1fr_auto] gap-3 [align-items:end] [&>p>strong]:text-[1.5rem] [&>p>strong]:text-(--blue)">
        <div className="map-toolbar flex items-center justify-between [grid-column:1/-1]">
          <Link
            className="map-brand flex min-h-11 w-fit cursor-pointer items-center border-0 bg-transparent px-1 font-extrabold text-white no-underline min-[760px]:block"
            to="/"
          >
            {t("brand.name")}
          </Link>
          <LanguageSwitcher />
        </div>
        <div>
          <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
            {t("course.eyebrow")}
          </p>
          <h1 className="mt-1 mb-0 flex flex-wrap [font-family:Georgia,'Noto_Serif_SC',serif] text-[clamp(1.8rem,6vw,3.2rem)]">
            <span className="whitespace-nowrap">{t("course.titleLineOne")}</span>
            <span className="whitespace-nowrap">{t("course.titleLineTwo")}</span>
          </h1>
        </div>
        <p className="m-0 text-[#91a3b5]">
          {t("course.completed", { count: safeCompleted.length })}
        </p>
      </header>
      <section
        className="chapter-grid mx-auto grid w-[min(100%,74rem)] gap-[0.65rem] min-[1000px]:grid-cols-[repeat(2,1fr)]"
        aria-label={t("course.chaptersAria")}
      >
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
              className={`chapter-card grid min-h-[7.2rem] grid-cols-[auto_1fr_auto] items-center gap-[0.85rem] rounded-[0.9rem] border border-solid p-[0.85rem] [background:linear-gradient(145deg,#101b26,#09121a)] ${done ? "chapter-done border-[#76632d]" : !unlocked ? "chapter-locked border-[#1b2935]" : "border-[#26394b]"}`}
            >
              <div
                className={`chapter-number text-[#53687c] [font:800_1.1rem_ui-monospace,monospace] ${!unlocked ? "opacity-[0.55]" : ""}`}
              >
                {String(chapter.id).padStart(2, "0")}
              </div>
              <div className="chapter-copy">
                <span className={statusClasses[statusCode]}>
                  {done ? "✓ " : ""}
                  {status}
                </span>
                <h2 className="my-[0.15rem] text-[1.1rem]">{chapter.name}</h2>
                <p className="m-0 text-[0.75rem] text-[#8295a8]">
                  {t("common.minutes", { count: chapter.minutes })}
                </p>
                {chapter.id === 8 && unlocked ? (
                  <small className="mt-[0.3rem] block text-[0.75rem] text-[#79aefa]">
                    {t("course.guidedNote")}
                  </small>
                ) : null}
              </div>
              <button
                type="button"
                className="min-h-11 min-w-17 cursor-pointer rounded-[0.65rem] border border-[#376694] bg-[#11263b] text-white"
                disabled={!unlocked}
                onClick={() => open(chapter.id)}
              >
                {done ? t("course.review") : inProgress ? t("course.continue") : t("course.start")}
              </button>
            </article>
          );
        })}
      </section>
      <section
        className={`graduation-entry mx-auto mt-4 grid w-[min(100%,74rem)] gap-4 rounded-2xl border border-[#6d5a2c] bg-[linear-gradient(145deg,rgba(69,52,17,0.3),#0b121a)] p-4 min-[760px]:grid-cols-[1fr_auto] ${safeCompleted.length < 8 ? "chapter-locked" : ""}`}
      >
        <div>
          <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff] my-1">
            {t("course.finishEyebrow")}
          </p>
          <h2 className="my-1">{t("course.graduationTitle")}</h2>
          <p className="my-1">
            {safeCompleted.length < 8 ? t("course.graduationLocked") : t("course.graduationReady")}
          </p>
        </div>
        <button
          type="button"
          className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)] self-center min-[760px]:w-auto!"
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
