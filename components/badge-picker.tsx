"use client";
// README badges of one repository: a pill per language (with the badge
// itself), one code field with the Markdown of the chosen language – or of
// all of them – and a copy button.
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "./i18n";

type Badge = { lang: string; name: string; image: string; markdown: string };

export function BadgePicker({ badges }: { badges: Badge[] }) {
  const t = useT();
  const [chosen, setChosen] = useState<string>(badges[0]?.lang ?? "");
  const [copied, setCopied] = useState(false);
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);
  const group = useId();
  const all = "all";
  const text = chosen === all ? badges.map((b) => b.markdown).join("\n") : (badges.find((b) => b.lang === chosen)?.markdown ?? "");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(reset.current);
      reset.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const pick = (lang: string) => {
    setChosen(lang);
    setCopied(false);
  };
  return (
    <div className="badge-picker">
      <div className="badge-langs" role="radiogroup" aria-label={t("Sprache", "Language")}>
        {badges.map((b) => (
          <label key={b.lang} className="badge-lang">
            <input type="radio" name={group} value={b.lang} checked={chosen === b.lang} onChange={() => pick(b.lang)} />
            <img src={b.image} alt={b.name} height={20} />
          </label>
        ))}
        <label className="badge-lang">
          <input type="radio" name={group} value={all} checked={chosen === all} onChange={() => pick(all)} />
          <span>{t("Alle Sprachen", "All languages")}</span>
        </label>
      </div>
      <div className="badge-code">
        <pre>
          <code>{text}</code>
        </pre>
        <button type="button" className="button small copy-button" data-copied={copied || undefined} onClick={copy}>
          <span className="copy-faces" aria-hidden="true">
            <span className="copy-rest">{t("Kopieren", "Copy")}</span>
            <span className="copy-done">
              <svg viewBox="0 0 17 17">
                <path d="M3 9l4 4 7.5-8" />
              </svg>
              {t("Kopiert", "Copied")}
            </span>
          </span>
          <span className="visually-hidden" aria-live="polite">
            {copied ? t("Kopiert", "Copied") : t("Kopieren", "Copy")}
          </span>
        </button>
      </div>
    </div>
  );
}
