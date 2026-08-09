import { Link } from "@tanstack/react-router";
import { RuleHelp } from "./RuleHelp";
import { useCourseStore } from "../store/courseStore";
import { LanguageSwitcher, useI18n } from "../i18n";

export function GameHeader({ title, progress }: { title: string; progress: string }) {
  const { t } = useI18n();
  const muted = useCourseStore((state) => state.muted);
  const motionDisabled = useCourseStore((state) => state.motionDisabled);
  const toggleMuted = useCourseStore((state) => state.toggleMuted);
  const skipAnimations = useCourseStore((state) => state.skipAnimations);
  const replayAnimations = useCourseStore((state) => state.replayAnimations);
  return (
    <header className="lesson-header">
      <Link className="brand-button lesson-brand" to="/course" aria-label={t("nav.backToCourse")}>
        <span className="brand-full">{t("brand.name")}</span>
        <span className="brand-back" aria-hidden="true">
          ‹
        </span>
      </Link>
      <div className="lesson-heading">
        <span>{progress}</span>
        <strong>{title}</strong>
      </div>
      <span />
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
        <button
          type="button"
          className="control-button"
          aria-label={motionDisabled ? t("controls.replayAnimation") : t("controls.skipAnimation")}
          onClick={motionDisabled ? replayAnimations : skipAnimations}
        >
          <span aria-hidden="true">{motionDisabled ? "↻" : "↠"}</span>
          <span className="control-label">
            {motionDisabled ? t("controls.replayShort") : t("controls.skipShort")}
          </span>
        </button>
        <LanguageSwitcher />
        <RuleHelp />
      </div>
    </header>
  );
}
