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
    <main id="main-content" tabIndex={-1} className="complete-shell learning-summary-shell">
      <section className="complete-card learning-summary-card">
        <span className="complete-mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">{t("learning.eyebrow")}</p>
        <h1>{achieved ? t("learning.titleAchieved") : t("learning.titleNotAchieved")}</h1>
        <p>{t("learning.lead")}</p>
        <div className="outcome-grid">
          <div>
            <span>{t("learning.gameResult")}</span>
            <strong>
              {result === "loss"
                ? t("learning.loss")
                : result === "win"
                  ? t("learning.win")
                  : t("common.tie")}
            </strong>
          </div>
          <div>
            <span>{t("learning.ruleFlow")}</span>
            <strong>{achieved ? t("learning.achieved") : t("learning.notAchieved")}</strong>
          </div>
        </div>
        <p className="achievement-reason">{t("learning.reason")}</p>
        <section className="review-section" aria-labelledby="review-heading">
          <h2 id="review-heading">{t("learning.errorTopics")}</h2>
          {rankedErrors.length > 0 ? (
            <ol className="error-list">
              {rankedErrors.map(([topic, count]) => (
                <li key={topic}>
                  <span>
                    <strong>{localizeTopic(topic, localize)}</strong> ·{" "}
                    {t("common.errorCount", { count })}
                  </span>
                  <button
                    type="button"
                    className="button-secondary review-action"
                    onClick={() => review(topic)}
                  >
                    {t("learning.review")}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="positive-empty">{t("learning.noErrors")}</p>
          )}
        </section>
        <div className="summary-actions learning-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              restartGraduation();
              navigate({ to: "/graduation" });
            }}
          >
            {t("learning.replay")}
          </button>
          <Link className="button-secondary" to="/course">
            {t("nav.backToCourse")}
          </Link>
          <button
            type="button"
            className="button-danger"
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
