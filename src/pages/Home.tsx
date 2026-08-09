import { Link, linkOptions, useNavigate } from "@tanstack/react-router";
import { PlayingCard } from "../components/PlayingCard";
import { card } from "../domain/poker";
import { sequentialChapterPrefix } from "../domain/progress";
import { useCourseStore } from "../store/courseStore";
import { LanguageSwitcher, useI18n } from "../i18n";

const previewCards = [card("A", "♠"), card("K", "♠")];

export function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const completed = useCourseStore((state) => state.completedChapters);
  const currentChapter = useCourseStore((state) => state.currentChapter);
  const currentStep = useCourseStore((state) => state.currentStep);
  const guidedHand = useCourseStore((state) => state.guidedHand);
  const graduationStep = useCourseStore((state) => state.graduationStep);
  const graduationCompleted = useCourseStore((state) => state.graduationCompleted);
  const resetProgress = useCourseStore((state) => state.resetProgress);
  const prefix = sequentialChapterPrefix(completed).length;
  const hasProgress =
    prefix > 0 || currentChapter > 1 || currentStep > 0 || guidedHand > 0 || graduationStep > 0;
  const destination = graduationCompleted
    ? linkOptions({ to: "/learning-summary" })
    : prefix >= 8
      ? linkOptions({ to: "/graduation" })
      : prefix >= 7
        ? linkOptions({ to: "/guided" })
        : hasProgress
          ? linkOptions({
              to: "/chapter/$chapterId",
              params: { chapterId: String(currentChapter) },
            })
          : linkOptions({ to: "/course" });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-shell grid min-h-screen place-items-center overflow-hidden pt-[calc(1.25rem+env(safe-area-inset-top))] pr-[calc(1.25rem+env(safe-area-inset-right))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] pl-[calc(1.25rem+env(safe-area-inset-left))] min-[1000px]:grid-cols-[minmax(25rem,0.8fr)_minmax(38rem,1.2fr)] min-[1000px]:gap-8 min-[1000px]:p-16"
    >
      <section className="home-card relative z-[2] w-[min(100%,35rem)] px-5 py-8">
        <LanguageSwitcher className="home-language absolute top-2 right-5" />
        <p className="eyebrow text-xs font-bold tracking-[0.18em] uppercase text-[#5c9bff]">
          {t("home.eyebrow")}
        </p>
        <h1 className="mx-0 mt-2 mb-4 [font-family:Georgia,'Noto_Serif_SC',serif] text-[clamp(2.8rem,10vw,5rem)] leading-[0.95] tracking-[-0.04em]">
          {t("brand.name")}
        </h1>
        <p className="home-lead max-w-[31rem] text-[1.1rem] leading-[1.75] text-[#aeb9c7]">
          {t("home.lead")}
        </p>
        <div
          className="time-pill my-7 flex flex-wrap items-center gap-[0.45rem] rounded-[0.85rem] border border-[rgba(56,132,255,0.5)] bg-[rgba(18,57,104,0.3)] px-4 py-[0.85rem] text-[#c9d5e4]"
          aria-label={t("home.timeAria")}
        >
          <span className="text-[1.5rem] text-(--blue)" aria-hidden="true">
            ◷
          </span>
          <strong className="text-white">{t("home.time")}</strong>
          {t("home.timeSuffix")}
        </div>
        <div className="home-actions grid gap-3 min-[760px]:grid-cols-[1fr_auto]">
          <Link
            className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)]"
            {...destination}
          >
            {hasProgress ? t("home.continue") : t("home.start")}
            <span aria-hidden="true">→</span>
          </Link>
          {hasProgress ? (
            <button
              type="button"
              className="button-secondary flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-(--line) bg-[#101923] px-5 py-3 font-bold! text-[#dce7f4] no-underline transition min-[760px]:w-auto! [&:hover:not(:disabled)]:border-[#5c9bff] [&:hover:not(:disabled)]:bg-[#16283b] [&:hover:not(:disabled)]:text-white [&:hover:not(:disabled)]:[box-shadow:0_8px_20px_rgba(56,132,255,0.2)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] [&:active:not(:disabled)]:[box-shadow:0_3px_8px_rgba(56,132,255,0.18)] [&:active:not(:disabled)]:[transform:translateY(1px)]"
              onClick={() => {
                if (window.confirm(t("home.restartConfirm"))) {
                  resetProgress();
                  navigate({ to: "/course" });
                }
              }}
            >
              {t("home.restart")}
            </button>
          ) : null}
        </div>
        <ul
          className="home-points mt-8 mb-0 grid list-none gap-[0.85rem] p-0 text-[#9aa8b8]"
          aria-label={t("home.featuresAria")}
        >
          <li className="flex items-center gap-3">
            <span
              className="text-(--gold) [font:700_0.7rem_ui-monospace,monospace]"
              aria-hidden="true"
            >
              01
            </span>{" "}
            {t("home.featureOne")}
          </li>
          <li className="flex items-center gap-3">
            <span
              className="text-(--gold) [font:700_0.7rem_ui-monospace,monospace]"
              aria-hidden="true"
            >
              02
            </span>{" "}
            {t("home.featureTwo")}
          </li>
          <li className="flex items-center gap-3">
            <span
              className="text-(--gold) [font:700_0.7rem_ui-monospace,monospace]"
              aria-hidden="true"
            >
              03
            </span>{" "}
            {t("home.featureThree")}
          </li>
        </ul>
      </section>
      <div
        className="home-table relative hidden aspect-[1.45] w-[min(50vw,48rem)] rounded-[50%] border-[22px] border-solid border-[#3d2518] [background:radial-gradient(circle,#0d6b50,#043e30_75%)] [box-shadow:inset_0_0_50px_#00251d,0_35px_90px_#000] [transform:rotate(-4deg)] min-[1000px]:block"
        aria-hidden="true"
      >
        <div className="preview-cards absolute top-[28%] left-[34%] flex gap-4">
          <PlayingCard card={previewCards[0]!} />
          <PlayingCard card={previewCards[1]!} />
        </div>
        <div className="preview-pot absolute top-[70%] left-1/2 text-center leading-[1.3] font-extrabold text-[#f9e6a1] [transform:translate(-50%,-50%)]">
          {t("home.previewTop")}
          <br />
          {t("home.previewBottom")}
        </div>
      </div>
    </main>
  );
}
