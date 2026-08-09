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
    <main
      id="main-content"
      tabIndex={-1}
      className="complete-shell grid min-h-screen place-items-center pt-[calc(1.25rem+env(safe-area-inset-top))] pr-[calc(1.25rem+env(safe-area-inset-right))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] pl-[calc(1.25rem+env(safe-area-inset-left))]"
    >
      <section className="complete-card relative w-[min(100%,40rem)] text-center">
        <span
          className="complete-mark mx-auto mb-6 grid size-20 place-items-center rounded-full border-2 border-(--gold) text-[2rem] text-(--gold) [box-shadow:0_0_35px_rgba(242,206,100,0.25)]"
          aria-hidden="true"
        >
          ✓
        </span>
        <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
          {t("common.chapterComplete", { chapter: chapter.id })}
        </p>
        <h1 className="mx-0 mt-2 mb-4 [font-family:Georgia,'Noto_Serif_SC',serif] text-[clamp(2.4rem,8vw,4rem)] leading-[0.95] tracking-[-0.04em]">
          {chapter.name}
        </h1>
        <p className="mx-auto mt-4 mb-8 max-w-[34rem] leading-[1.7] text-[#a9b7c5]">
          {chapter.summary}
        </p>
        <div className="complete-stats my-6 grid grid-cols-[1fr_1fr] gap-3">
          <span className="rounded-[0.8rem] border border-(--line) bg-[#0b131c] p-4 text-[#8fa1b1]">
            <strong className="block text-[1.5rem] text-white">{exerciseCount}</strong>
            {chapterId === 8 ? t("summary.handsCompleted") : t("summary.exercisesCompleted")}
          </span>
          <span className="rounded-[0.8rem] border border-(--line) bg-[#0b131c] p-4 text-[#8fa1b1]">
            <strong className="block text-[1.5rem] text-white">{chapterErrors}</strong>
            {t("summary.chapterErrors")}
          </span>
        </div>
        <div className="summary-actions grid gap-3 min-[1000px]:grid-cols-[auto_1fr]">
          <Link
            className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)]"
            to="/course"
          >
            {t("nav.backToCourse")}
          </Link>
          <button
            type="button"
            className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)]"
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
