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
        className="help-dialog m-auto max-h-[calc(100dvh_-_2rem_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom))] w-[min(calc(100%_-_2rem_-_env(safe-area-inset-left)_-_env(safe-area-inset-right)),30rem)] overflow-y-auto overscroll-contain rounded-[1rem] border border-[#40546a] bg-[#0d1722] p-5 text-[#eff4f8] [box-shadow:0_30px_80px_#000] backdrop:bg-[rgba(0,0,0,0.78)] backdrop:[backdrop-filter:blur(3px)]"
        aria-labelledby={titleId}
        onClose={() => triggerRef.current?.focus()}
      >
        <div className="dialog-heading flex items-center justify-between">
          <h2 id={titleId} className="m-0">
            {t("help.title")}
          </h2>
          <button
            type="button"
            className="min-h-11 min-w-11 cursor-pointer border-0 [background:none] text-[2rem]! text-white"
            aria-label={t("help.close")}
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <ul className="pl-[1.3rem] leading-[1.7] text-[#b8c5d1]">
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
