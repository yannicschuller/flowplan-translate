"use client";
// Editing a glossary term in a dialog (a bottom sheet on phones): the same
// form as before (POST /api/glossary), just no longer squeezed into the
// table cell.
import { useId, useRef } from "react";
import { useT } from "./i18n";

export function TermDialog({ id, lang, langName, next, term, translation, note }: { id: number; lang: string; langName: string; next: string; term: string; translation: string; note: string }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" className="button small ghost" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {t("Bearbeiten", "Edit")}
        <span className="visually-hidden"> – {term}</span>
      </button>
      <dialog
        ref={dialog}
        className="sheet"
        aria-labelledby={titleId}
        // A click on the backdrop (the dialog element itself) closes it.
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <form method="post" action="/api/glossary" className="sheet-form">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="next" value={next} />
          <header className="sheet-head">
            <h2 id={titleId}>{t("Begriff bearbeiten", "Edit term")}</h2>
            <button type="button" className="sheet-close" onClick={close} aria-label={t("Schließen", "Close")}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <div className="sheet-body">
            <fieldset className="group">
              <legend>{t("Begriff", "Term")}</legend>
              <label>
                {t("Englisch", "English")}
                <input name="term" defaultValue={term} required maxLength={100} lang="en" autoFocus />
              </label>
              <label>
                {langName}
                <input name="translation" defaultValue={translation} required maxLength={200} lang={lang} />
              </label>
            </fieldset>
            <fieldset className="group">
              <legend>{t("Notiz", "Note")}</legend>
              <label>
                <span className="visually-hidden">{t("Notiz", "Note")}</span>
                <input name="note" defaultValue={note} maxLength={500} />
              </label>
            </fieldset>
          </div>
          <footer className="sheet-foot">
            <button type="button" className="button" onClick={close}>
              {t("Abbrechen", "Cancel")}
            </button>
            <button type="submit" className="button primary">
              {t("Speichern", "Save")}
            </button>
          </footer>
        </form>
      </dialog>
    </>
  );
}
