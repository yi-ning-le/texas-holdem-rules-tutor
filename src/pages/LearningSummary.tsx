import { Link, useNavigate } from "@tanstack/react-router";
import { chapters } from "../content/lessons";
import { useCourseStore } from "../store/courseStore";
import { useI18n } from "../i18n";

function chapterForTopic(topic: string): number {
  const chapter = chapters.find((item) => topic.includes(item.name));
  if (chapter) return chapter.id;
  if (topic.includes("引导实战") || topic.includes("结业牌局")) return 8;
  if (topic.includes("行动")) return 5;
  return 1;
}

function localizeTopic(topic: string, localize: (source: string) => string): string {
  const separator = topic.indexOf("：");
  if (separator < 0) return localize(topic);
  return `${localize(topic.slice(0, separator))}: ${localize(topic.slice(separator + 1))}`;
}

export function LearningSummary() {
  const { t, localize } = useI18n();
  const navigate = useNavigate();
  const errors = useCourseStore((state) => state.errors);
  const result = useCourseStore((state) => state.graduationResult);
  const achieved = useCourseStore((state) => state.courseAchieved);
  const openChapter = useCourseStore((state) => state.openChapter);
  const restartGraduation = useCourseStore((state) => state.restartGraduation);
  const restartGuided = useCourseStore((state) => state.restartGuided);
  const resetProgress = useCourseStore((state) => state.resetProgress);
  const rankedErrors = Object.entries(errors)
    .filter(([, count]) => count > 0)
    .toSorted((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));

  const review = (topic: string) => {
    const chapter = chapterForTopic(topic);
    if (chapter === 8) {
      restartGuided();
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
      className="complete-shell learning-summary-shell grid min-h-screen place-items-center pt-[calc(1.25rem+env(safe-area-inset-top))] pr-[calc(1.25rem+env(safe-area-inset-right))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] pl-[calc(1.25rem+env(safe-area-inset-left))] [align-items:start]"
    >
      <section className="complete-card learning-summary-card relative w-[min(100%,50rem)] py-8 text-center">
        <span
          className="complete-mark mx-auto mb-6 grid size-20 place-items-center rounded-full border-2 border-(--gold) text-[2rem] text-(--gold) [box-shadow:0_0_35px_rgba(242,206,100,0.25)]"
          aria-hidden="true"
        >
          ✓
        </span>
        <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
          {t("learning.eyebrow")}
        </p>
        <h1 className="mx-0 mt-2 mb-4 [font-family:Georgia,'Noto_Serif_SC',serif] text-[clamp(2.4rem,8vw,4rem)] leading-[0.95] tracking-[-0.04em]">
          {achieved ? t("learning.titleAchieved") : t("learning.titleNotAchieved")}
        </h1>
        <p className="mx-auto mt-4 mb-8 max-w-[34rem] leading-[1.7] text-[#a9b7c5]">
          {t("learning.lead")}
        </p>
        <div className="outcome-grid grid grid-cols-[repeat(2,1fr)] gap-3">
          <div className="grid gap-[0.35rem] rounded-[0.8rem] border border-(--line) bg-[#0b131c] p-4 text-[#91a4b7]">
            <span>{t("learning.gameResult")}</span>
            <strong className="text-[1.25rem] text-white">
              {result === "loss"
                ? t("learning.loss")
                : result === "win"
                  ? t("learning.win")
                  : t("common.tie")}
            </strong>
          </div>
          <div className="grid gap-[0.35rem] rounded-[0.8rem] border border-(--line) bg-[#0b131c] p-4 text-[#91a4b7]">
            <span>{t("learning.ruleFlow")}</span>
            <strong className="text-[1.25rem] text-white">
              {achieved ? t("learning.achieved") : t("learning.notAchieved")}
            </strong>
          </div>
        </div>
        <p className="achievement-reason mx-auto mt-4 mb-8 max-w-[34rem] border-l-3 border-(--gold) bg-[rgba(112,87,22,0.16)] p-[0.9rem] leading-[1.7] text-[#a9b7c5]">
          {t("learning.reason")}
        </p>
        <section className="review-section my-5 text-left" aria-labelledby="review-heading">
          <h2 id="review-heading" className="text-[1.2rem]">
            {t("learning.errorTopics")}
          </h2>
          {rankedErrors.length > 0 ? (
            <ol className="error-list m-0 grid list-none gap-2 p-0">
              {rankedErrors.map(([topic, count]) => (
                <li
                  key={topic}
                  className="flex items-center justify-between gap-3 rounded-[0.65rem] border border-(--line) bg-[#0b141e] p-[0.7rem]"
                >
                  <span className="min-w-0">
                    <strong>{localizeTopic(topic, localize)}</strong> ·{" "}
                    {t("common.errorCount", { count })}
                  </span>
                  <button
                    type="button"
                    className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)] review-action min-h-11! w-auto! flex-none px-3! py-2! leading-[1.2] whitespace-nowrap"
                    onClick={() => review(topic)}
                  >
                    {t("learning.review")}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="positive-empty rounded-xl border border-[#49672e] bg-[rgba(55,89,28,0.18)] p-4 text-[#b8d69f]">
              {t("learning.noErrors")}
            </p>
          )}
        </section>
        <div className="summary-actions learning-actions grid grid-cols-1 gap-3 min-[760px]:grid-cols-[repeat(3,1fr)]">
          <button
            type="button"
            className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)]"
            onClick={() => {
              restartGraduation();
              navigate({ to: "/graduation" });
            }}
          >
            {t("learning.replay")}
          </button>
          <Link
            className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)]"
            to="/course"
          >
            {t("nav.backToCourse")}
          </Link>
          <button
            type="button"
            className="button-danger flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#7c3737] bg-[#321515] px-5 py-3 font-bold! text-[#ffb2b2] no-underline transition"
            onClick={() => {
              if (window.confirm(t("learning.restartConfirm"))) {
                resetProgress();
                navigate({ to: "/course" });
              }
            }}
          >
            {t("learning.restartAll")}
          </button>
        </div>
      </section>
    </main>
  );
}
