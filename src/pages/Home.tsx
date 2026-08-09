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
    <main id="main-content" tabIndex={-1} className="home-shell">
      <section className="home-card">
        <LanguageSwitcher className="home-language" />
        <p className="eyebrow">{t("home.eyebrow")}</p>
        <h1>{t("brand.name")}</h1>
        <p className="home-lead">{t("home.lead")}</p>
        <div className="time-pill" aria-label={t("home.timeAria")}>
          <span aria-hidden="true">◷</span>
          <strong>{t("home.time")}</strong>
          {t("home.timeSuffix")}
        </div>
        <div className="home-actions">
          <Link className="button-primary" {...destination}>
            {hasProgress ? t("home.continue") : t("home.start")}
            <span aria-hidden="true">→</span>
          </Link>
          {hasProgress ? (
            <button
              type="button"
              className="button-secondary"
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
        <ul className="home-points" aria-label={t("home.featuresAria")}>
          <li>
            <span aria-hidden="true">01</span> {t("home.featureOne")}
          </li>
          <li>
            <span aria-hidden="true">02</span> {t("home.featureTwo")}
          </li>
          <li>
            <span aria-hidden="true">03</span> {t("home.featureThree")}
          </li>
        </ul>
      </section>
      <div className="home-table" aria-hidden="true">
        <div className="preview-cards">
          <PlayingCard card={previewCards[0]!} />
          <PlayingCard card={previewCards[1]!} />
        </div>
        <div className="preview-pot">
          {t("home.previewTop")}
          <br />
          {t("home.previewBottom")}
        </div>
      </div>
    </main>
  );
}
