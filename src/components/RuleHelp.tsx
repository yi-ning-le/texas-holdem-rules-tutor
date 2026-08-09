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
        className="control-button min-h-11 min-w-11 cursor-pointer rounded-[0.65rem] border border-transparent bg-transparent text-[#dce5ee] hover:border-[#2f4358] hover:bg-[#111a23] min-[760px]:px-[0.65rem] [&>span:first-child]:block [&>span:first-child]:text-[1rem] min-[760px]:[&>span:first-child]:inline min-[760px]:[&>span:first-child]:text-[1.15rem] [&>.control-label]:block [&>.control-label]:text-[0.62rem] [&>.control-label]:leading-none min-[760px]:[&>.control-label]:ml-[0.35rem] min-[760px]:[&>.control-label]:inline min-[760px]:[&>.control-label]:text-[0.75rem]"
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
          <button className="button-primary flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 font-bold! text-white no-underline [background:linear-gradient(135deg,#1769e9,#3987ff)] [box-shadow:0_10px_28px_rgba(23,105,233,0.25)] transition [&:hover:not(:disabled)]:brightness-[1.12] [&:hover:not(:disabled)]:[transform:translateY(-1px)]">
            {t("help.gotIt")}
          </button>
        </form>
      </dialog>
    </>
  );
}
