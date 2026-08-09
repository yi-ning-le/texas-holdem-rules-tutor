import { useId, useRef } from "react";
import { useI18n } from "../i18n";

export function RuleHelp() {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="control-button"
        aria-label={t("help.open")}
        onClick={() => dialogRef.current?.showModal()}
      >
        <span aria-hidden="true">?</span>
        <span className="control-label">{t("help.label")}</span>
      </button>
      <dialog
        ref={dialogRef}
        className="help-dialog"
        aria-labelledby={titleId}
        onClose={() => triggerRef.current?.focus()}
      >
        <div className="dialog-heading">
          <h2 id={titleId}>{t("help.title")}</h2>
          <button
            type="button"
            aria-label={t("help.close")}
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <ul>
          <li>
            <strong>{t("help.hand.label")}</strong>
            {t("help.hand.text")}
          </li>
          <li>
            <strong>{t("help.flow.label")}</strong>
            {t("help.flow.text")}
          </li>
          <li>
            <strong>{t("help.action.label")}</strong>
            {t("help.action.text")}
          </li>
          <li>
            <strong>{t("help.tie.label")}</strong>
            {t("help.tie.text")}
          </li>
        </ul>
        <form method="dialog">
          <button className="button-primary">{t("help.gotIt")}</button>
        </form>
      </dialog>
    </>
  );
}
