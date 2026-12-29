import type { Metadata } from "next";
import Link from "next/link";
import { pageT } from "@/lib/page";
import { PlaceholderText } from "@/components/placeholder-text";
import type { PlaceholderStyle } from "@/lib/types";

// The rules for translators, for every language here (French, Simplified
// Chinese, Russian, Polish, both Portuguese and more) and per language. Static
// text, no data.
export const dynamic = "force-dynamic";

const DISCORD = "https://discord.gg/bCEdB6MPrR";
const ISSUES = "https://github.com/yannicschuller/flowplan/issues";
const STYLES: PlaceholderStyle[] = ["brace", "printf", "dollar"];

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await pageT();
  return { title: t("Leitfaden", "Guidelines") };
}

// One example row: a label and the text, with placeholders as chips.
function Example({ label, text, lang, bad }: { label: string; text: string; lang: string; bad?: boolean }) {
  return (
    <>
      <dt className={bad ? "bad" : undefined}>{label}</dt>
      <dd className="text" lang={lang}>
        <PlaceholderText text={text} styles={STYLES} />
      </dd>
    </>
  );
}

export default async function Guide() {
  const { t } = await pageT();
  return (
    <>
      <div className="page-head">
        <h1>{t("Leitfaden fürs Übersetzen", "Translation guidelines")}</h1>
        <p className="lede">
          {t(
            "Ein paar kurze Regeln, damit Flowplan in jeder Sprache aus einem Guss wirkt. Der Editor prüft vieles davon beim Tippen und weist dich darauf hin.",
            "A few short rules so Flowplan reads as one piece in every language. The editor checks much of this while you type and points it out.",
          )}
        </p>
      </div>
      <div className="stack guide">
        <section className="card stack" aria-labelledby="g-source">
          <h2 id="g-source">{t("Englisch ist maßgeblich", "English is the source of truth")}</h2>
          <ul>
            <li>
              {t(
                "Übersetze aus dem englischen Ausgangstext. Er bestimmt den Sinn und auch Groß- und Kleinschreibung, Satzzeichen, Leerzeichen am Anfang und Ende und Zeichen wie · … und :.",
                "Translate from the English source. It sets the meaning and also casing, punctuation, leading and trailing spaces and symbols like · … and :.",
              )}
            </li>
            <li>
              {t(
                "Deutsch ist nur eine Referenz für den Sinn. Im Deutschen schreibt man Substantive groß – das ist Grammatik und kein Hinweis für deine Sprache.",
                "German is only a reference for the meaning. German capitalises nouns by grammar – that is no hint for your language.",
              )}
            </li>
          </ul>
          <dl className="guide-example">
            <Example label={t("Englisch", "English")} text=" · container in total: {0} (with file cache)" lang="en" />
            <Example label={t("Deutsch", "German")} text=" · Container insgesamt: {0} (mit Dateicache)" lang="de" />
            <Example label={t("Französisch ✓", "French ✓")} text={" · conteneurs au total : {0} (avec cache de fichiers)"} lang="fr" />
            <Example label={t("Französisch ✗", "French ✗")} text={" · Conteneurs au total : {0} (avec cache de fichiers)"} lang="fr" bad />
          </dl>
        </section>

        <section className="card stack" aria-labelledby="g-fragments">
          <h2 id="g-fragments">{t("Satzteile", "Fragments")}</h2>
          <ul>
            <li>
              {t(
                "Viele Texte sind Satzteile, die der Code an anderen Text anhängt. Behalte Groß- oder Kleinschreibung und die Zeichen und Leerzeichen am Anfang und Ende genau wie im Ausgangstext.",
                "Many texts are fragments that the code joins to other text. Keep the casing and the symbols and spaces at the start and end exactly like the source.",
              )}
            </li>
            <li>{t("Kein Punkt am Ende, wenn der Ausgangstext keinen hat – und umgekehrt.", "No final period if the source has none – and the other way round.")}</li>
            <li>
              {t(
                "Der Editor zeigt bei solchen Texten den Hinweis „Satzteil“ und warnt (ohne zu blockieren), wenn deine Übersetzung am Anfang oder Ende abweicht.",
                "The editor marks such texts as a “Fragment” and warns (without blocking) when your translation differs at the start or end.",
              )}
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-placeholders">
          <h2 id="g-placeholders">{t("Platzhalter", "Placeholders")}</h2>
          <ul>
            <li>
              {t("Platzhalter wie ", "Placeholders like ")}
              <PlaceholderText text="{0}, {name}, %s, %1$s, ${applicationName}" styles={STYLES} />
              {t(
                " bleiben alle erhalten, genau so geschrieben – nicht übersetzen, keine Leerzeichen hinein. Ohne sie lässt sich nicht speichern.",
                " must all stay, written exactly the same – don't translate them or add spaces inside. Without them saving is blocked.",
              )}
            </li>
            <li>{t("Die Reihenfolge darf sich ändern, wenn deine Sprache es braucht.", "Their order may change if your language needs it.")}</li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-names">
          <h2 id="g-names">{t("Namen, Tasten und Code", "Names, keys and code")}</h2>
          <ul>
            <li>
              {t("Produktnamen bleiben unübersetzt: Flowplan, Flowplan Translate, GitHub, iCloud …", "Product names stay untranslated: Flowplan, Flowplan Translate, GitHub, iCloud …")}
            </li>
            <li>
              {t("Tastennamen bleiben, wie sie auf der Tastatur stehen: ", "Keyboard keys stay as printed on the keyboard: ")}
              <span className="kbd">Ctrl</span> <span className="kbd">⌘</span> <span className="kbd">Shift</span> <span className="kbd">Enter</span> <span className="kbd">Esc</span>
            </li>
            <li>
              {t("Markdown und Code bleiben, wie sie sind: ", "Markdown and inline code stay as they are: ")}
              <code>**…**</code> <code>`…`</code> <code>[…](https://…)</code>
              {t(" – übersetze nur den Text, nicht den Code oder die Adresse.", " – translate only the words, not the code or the address.")}
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-length">
          <h2 id="g-length">{t("Länge", "Length")}</h2>
          <ul>
            <li>
              {t(
                "Bei Buttons, Beschriftungen und Menüs bleib nah an der Länge des Ausgangstexts – sonst wird abgeschnitten oder umbrochen.",
                "For buttons, labels and menus stay close to the length of the source – otherwise it gets cut off or wraps.",
              )}
            </li>
            <li>{t("Store-Texte haben feste Grenzen; der Editor zählt mit.", "Store texts have fixed limits; the editor counts along.")}</li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-fr">
          <h2 id="g-fr">
            <span lang="fr">Français</span> <span className="muted">· {t("Französisch", "French")}</span>
          </h2>
          <ul>
            <li>{t("Überall die Sie-Form „vous“, nie „tu“.", "Formal “vous” everywhere, never “tu”.")}</li>
            <li>
              {t(
                "Französische Typografie: ein Leerzeichen vor : ; ! ? und innerhalb von « ». Ein normales Leerzeichen genügt, ein geschütztes ist nicht nötig.",
                "French typography: a space before : ; ! ? and inside « ». A normal space is fine; no non-breaking space needed.",
              )}
              <dl className="guide-example">
                <Example label="✓" text={"Supprimer « {0} » ?"} lang="fr" />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe von Apple, Google und Microsoft (z. B. „Réglages“ auf iPhone und iPad, „Paramètres“ auf Android und Windows) und Flowplans ",
                "Use the official Apple, Google and Microsoft terms (e.g. “Réglages” on iPhone and iPad, “Paramètres” on Android and Windows) and Flowplan's ",
              )}
              <Link href="/glossary?lang=fr">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-zh">
          <h2 id="g-zh">
            <span lang="zh">简体中文</span> <span className="muted">· {t("Chinesisch (vereinfacht)", "Chinese (Simplified)")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Im chinesischen Text vollbreite Satzzeichen: ，。：；！？（）“”. Platzhalter, Code, Adressen und Tastennamen behalten ihre ASCII-Zeichen.",
                "Full-width punctuation in Chinese text: ，。：；！？（）“”. Placeholders, code, addresses and key names keep their ASCII characters.",
              )}
            </li>
            <li>
              {t(
                "Keine Leerzeichen zwischen chinesischen Zeichen. Zwischen Chinesisch und lateinischen Wörtern, Zahlen oder Platzhaltern steht ein Leerzeichen, wie in den bestehenden Texten:",
                "No spaces between Chinese characters. Between Chinese and Latin words, numbers or placeholders there is a space, as in the existing texts:",
              )}
              <dl className="guide-example">
                <Example label="✓" text=" · 从 Git 接管了 {0} 个" lang="zh" />
              </dl>
            </li>
            <li>
              {t("Verwende die offiziellen Begriffe der Plattformen (z. B. „设置“ für Settings) und Flowplans ", "Use the platforms' official terms (e.g. “设置” for Settings) and Flowplan's ")}
              <Link href="/glossary?lang=zh">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-zh-hant">
          <h2 id="g-zh-hant">
            <span lang="zh-Hant">繁體中文</span> <span className="muted">· {t("Chinesisch (traditionell)", "Chinese (Traditional)")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Langzeichen mit den Begriffen aus Taiwan, wie Apple, Google und Microsoft sie für Taiwan verwenden (設定, 檔案, 資料夾, 資料庫, 行事曆) – nie Kurzzeichen und keine Zeichen für Zeichen umgewandelten Begriffe aus dem vereinfachten Chinesisch (nicht 設置, 文件, 數據庫).",
                "Traditional characters with the terms used in Taiwan, as Apple, Google and Microsoft write them for Taiwan (設定, 檔案, 資料夾, 資料庫, 行事曆) – never Simplified characters, and not the Simplified terms converted character by character (not 設置, 文件, 數據庫).",
              )}
            </li>
            <li>
              {t(
                "Anrede mit „你“ wie im vereinfachten Chinesisch, nicht „您“. Vollbreite Satzzeichen wie dort (，。：；！？（）), Anführungszeichen 「」 (darin 『』), und dieselben Leerzeichen zwischen Chinesisch und lateinischen Wörtern, Zahlen oder Platzhaltern:",
                "Address with “你” as in Simplified Chinese, not “您”. Full-width punctuation as there (，。：；！？（）), quotes 「」 (nested 『』), and the same spaces between Chinese and Latin words, numbers or placeholders:",
              )}
              <dl className="guide-example">
                <Example label="✓" text=" · 從 Git 接管了 {0} 個" lang="zh-Hant" />
              </dl>
            </li>
            <li>
              {t("Verwende Flowplans ", "Use Flowplan's ")}
              <Link href="/glossary?lang=zh-Hant">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-ru">
          <h2 id="g-ru">
            <span lang="ru">Русский</span> <span className="muted">· {t("Russisch", "Russian")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Überall die Sie-Form „вы“ (klein geschrieben, wie bei Apple, Google und Microsoft), nie „ты“; Aufforderungen ebenso: „Нажмите“, „Выберите“.",
                "Formal “вы” everywhere (lowercase, as Apple, Google and Microsoft write it), never “ты”; requests the same way: “Нажмите”, “Выберите”.",
              )}
            </li>
            <li>
              {t(
                "Anführungszeichen « », kein Leerzeichen vor : ; ! ?. Russisch hat mehrere Pluralformen, der Code aber keine Pluralregeln: Bei Zahlen wähle eine Form, die zu jeder Anzahl passt.",
                "Quotes « », no space before : ; ! ?. Russian has several plural forms but the code has no plural rules: with numbers, pick a form that fits any count.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · записей: {0}" lang="ru" />
                <Example label="✗" text=" · {0} записи" lang="ru" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe der Plattformen (z. B. „Настройки“ für Settings) und Flowplans ",
                "Use the platforms' official terms (e.g. “Настройки” for Settings) and Flowplan's ",
              )}
              <Link href="/glossary?lang=ru">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-pl">
          <h2 id="g-pl">
            <span lang="pl">Polski</span> <span className="muted">· {t("Polnisch", "Polish")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Überall die Du-Form „ty“, wie im bisherigen Katalog (Pronomen großgeschrieben: „Twój“, „Tobie“), nie „Pan“/„Pani“; Aufforderungen ebenso: „Kliknij“, „Wybierz“.",
                "Informal “ty” everywhere, as in the existing catalogue (pronouns capitalised: “Twój”, “Tobie”), never “Pan”/“Pani”; requests the same way: “Kliknij”, “Wybierz”.",
              )}
            </li>
            <li>
              {t(
                "Anführungszeichen „ ”, kein Leerzeichen vor : ; ! ?. Polnisch hat mehrere Pluralformen, der Code aber keine Pluralregeln: Bei Zahlen wähle eine Form, die zu jeder Anzahl passt.",
                "Quotes „ ”, no space before : ; ! ?. Polish has several plural forms but the code has no plural rules: with numbers, pick a form that fits any count.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · rekordy: {0}" lang="pl" />
                <Example label="✗" text=" · {0} rekordów" lang="pl" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe der Plattformen (z. B. „Ustawienia“ für Settings) und Flowplans ",
                "Use the platforms' official terms (e.g. “Ustawienia” for Settings) and Flowplan's ",
              )}
              <Link href="/glossary?lang=pl">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-pt">
          <h2 id="g-pt">
            <span lang="pt-PT">Português (Portugal)</span> <span className="muted">· {t("Portugiesisch (Portugal)", "Portuguese (Portugal)")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Europäisches Portugiesisch (pt-PT) nach der Rechtschreibreform von 1990 („ação“, „registo“, „aspeto“), nicht brasilianisch: „definições“, „ecrã“, „ficheiro“, „ligação“, „utilizador“, „guardar“ – nicht „configurações“, „tela“, „arquivo“, „usuário“, „salvar“.",
                "European Portuguese (pt-PT) after the 1990 spelling agreement (“ação”, “registo”, “aspeto”), not Brazilian: “definições”, “ecrã”, “ficheiro”, “ligação”, “utilizador”, “guardar” – not “configurações”, “tela”, “arquivo”, “usuário”, “salvar”.",
              )}
            </li>
            <li>
              {t(
                "Höflich ohne „você“, wie im bisherigen Katalog: das Verb in der dritten Person und „o seu/a sua“ („Guarde as suas alterações“), nie „tu“.",
                "Polite without “você”, as in the existing catalogue: the verb in the third person and “o seu/a sua” (“Guarde as suas alterações”), never “tu”.",
              )}
            </li>
            <li>
              {t(
                "Anführungszeichen “ ” wie im Katalog. Der Code hat keine Pluralregeln: Bei Zahlen wähle eine Form, die auch zu 1 passt.",
                "Quotes “ ” as in the catalogue. The code has no plural rules: with numbers, pick a form that also fits 1.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · registos: {0}" lang="pt-PT" />
                <Example label="✗" text=" · {0} registos" lang="pt-PT" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe der Plattformen für Portugal (z. B. „Definições“ für Settings, „ecrã principal“ für Home Screen) und Flowplans ",
                "Use the platforms' official terms for Portugal (e.g. “Definições” for Settings, “ecrã principal” for Home Screen) and Flowplan's ",
              )}
              <Link href="/glossary?lang=pt">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-pt-br">
          <h2 id="g-pt-br">
            <span lang="pt-BR">Português (Brasil)</span> <span className="muted">· {t("Portugiesisch (Brasilien)", "Portuguese (Brazil)")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Brasilianisches Portugiesisch (pt-BR), nicht europäisches: „configurações“, „tela“, „arquivo“, „usuário“, „senha“, „salvar“, „compartilhar“ – nicht „definições“, „ecrã“, „ficheiro“, „utilizador“, „palavra-passe“, „guardar“, „partilhar“.",
                "Brazilian Portuguese (pt-BR), not European: “configurações”, “tela”, “arquivo”, “usuário”, “senha”, “salvar”, “compartilhar” – not “definições”, “ecrã”, “ficheiro”, “utilizador”, “palavra-passe”, “guardar”, “partilhar”.",
              )}
            </li>
            <li>
              {t(
                "Anrede mit „você“ und „seu/sua“ („Salve suas alterações“), nie „tu“. Laufendes im Gerundium: „Carregando…“, nicht „A carregar…“.",
                "Address with “você” and “seu/sua” (“Salve suas alterações”), never “tu”. Ongoing actions in the gerund: “Carregando…”, not “A carregar…”.",
              )}
            </li>
            <li>
              {t(
                "Anführungszeichen “ ” wie im Katalog. Der Code hat keine Pluralregeln: Bei Zahlen wähle eine Form, die auch zu 1 passt.",
                "Quotes “ ” as in the catalogue. The code has no plural rules: with numbers, pick a form that also fits 1.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · registros: {0}" lang="pt-BR" />
                <Example label="✗" text=" · {0} registros" lang="pt-BR" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe der Plattformen für Brasilien (z. B. „Configurações“ für Settings, „Tela de Início“ für Home Screen) und Flowplans ",
                "Use the platforms' official terms for Brazil (e.g. “Configurações” for Settings, “Tela de Início” for Home Screen) and Flowplan's ",
              )}
              <Link href="/glossary?lang=pt-BR">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-ko">
          <h2 id="g-ko">
            <span lang="ko">한국어</span> <span className="muted">· {t("Koreanisch", "Korean")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Knöpfe, Menüeinträge und Überschriften als Nomen ohne Endung („저장“, „페이지 만들기“). Meldungen im 합니다체 („저장했습니다.“), Anleitungen mit -세요, Fragen mit -할까요?",
                "Buttons, menu entries and headings as nouns without an ending (“저장”, “페이지 만들기”). Messages in 합니다체 (“저장했습니다.”), instructions with -세요, questions with -할까요?",
              )}
            </li>
            <li>
              {t(
                "Kein „당신“ oder „귀하“: Lass das Subjekt weg. „Dein …“ entfällt oder wird zu „내“.",
                "No “당신” or “귀하”: leave the subject out. “Your …” is dropped or becomes “내”.",
              )}
            </li>
            <li>
              {t(
                "Nach einem Platzhalter ist der letzte Laut unbekannt: Formuliere ohne Partikel oder schreibe beide („을(를)“, „이(가)“). Zahlen mit Zählwort.",
                "After a placeholder the last sound is unknown: word it without a particle or write both (“을(를)”, “이(가)”). Numbers with a counter.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text="{0} pages" lang="en" />
                <Example label="✓" text="페이지 {0}개" lang="ko" />
                <Example label="✗" text="{0} 페이지들" lang="ko" bad />
              </dl>
            </li>
            <li>
              {t("Verwende Flowplans ", "Use Flowplan's ")}
              <Link href="/glossary?lang=ko">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-es">
          <h2 id="g-es">
            <span lang="es">Español</span> <span className="muted">· {t("Spanisch", "Spanish")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Neutrales Spanisch, das sich in Spanien und in Lateinamerika natürlich liest: keine regionalen Wörter, kein Slang. Wo sich beide unterscheiden, nimm das Wort, das beide verstehen („archivo“ statt „fichero“, „dispositivo“ statt „ordenador“ oder „computadora“).",
                "Neutral Spanish that reads naturally in Spain and in Latin America: no regional words, no slang. Where the two differ, pick the word both understand (“archivo” rather than “fichero”, “dispositivo” rather than “ordenador” or “computadora”).",
              )}
            </li>
            <li>
              {t(
                "Anrede mit „tú“ („Guarda tus cambios“, „Elige una vista“), nie „usted“ und nie „vos“; sprich die eine Person an, die liest, statt „vosotros“ oder „ustedes“.",
                "Address with “tú” (“Guarda tus cambios”, “Elige una vista”), never “usted” and never “vos”; speak to the one person reading rather than “vosotros” or “ustedes”.",
              )}
            </li>
            <li>
              {t(
                "Frage- und Ausrufezeichen auch am Anfang (¿…?, ¡…!). Der Code hat keine Pluralregeln: Bei Zahlen wähle eine Form, die auch zu 1 passt.",
                "Opening question and exclamation marks too (¿…?, ¡…!). The code has no plural rules: with numbers, pick a form that also fits 1.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · registros: {0}" lang="es" />
                <Example label="✗" text=" · {0} registros" lang="es" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Begriffe der Plattformen, die in beiden Regionen gelten, und Flowplans ",
                "Use the platforms' official terms that hold in both regions, and Flowplan's ",
              )}
              <Link href="/glossary?lang=es">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-hi">
          <h2 id="g-hi">
            <span lang="hi">हिन्दी</span> <span className="muted">· {t("Hindi", "Hindi")}</span>
          </h2>
          <ul>
            <li>
              {t(
                "Standard-Hindi in Devanagari, wie es die Hindi-Oberflächen von Google und Microsoft schreiben: eingeführte englische Lehnwörter in Devanagari („डेटाबेस“, „टेम्पलेट“, „सेटिंग्स“) statt neu gebildeter Sanskrit-Wörter, und kein Hindi in lateinischer Schrift.",
                "Standard Hindi in Devanagari, as Google's and Microsoft's Hindi interfaces write it: established English loanwords in Devanagari (“डेटाबेस”, “टेम्पलेट”, “सेटिंग्स”) rather than coined Sanskrit words, and no Hindi in Latin script.",
              )}
            </li>
            <li>
              {t(
                "Höfliche Anrede mit „आप“ („अपने बदलाव सेव करें“, „कोई व्यू चुनें“), nie „तुम“ oder „तू“.",
                "Polite address with “आप” (“अपने बदलाव सेव करें”, “कोई व्यू चुनें”), never “तुम” or “तू”.",
              )}
            </li>
            <li>
              {t(
                "Der Danda । beendet einen Satz statt des Punkts – nie in Zahlen, Versionen, Adressen oder Code („1.5“, „v2.0“, „flowplan.org“ bleiben). ? und ! wie in der Quelle, westliche Ziffern (0–9). Der Code hat keine Pluralregeln: Bei Zahlen wähle eine Form, die auch zu 1 passt.",
                "The danda । ends a sentence instead of the full stop – never inside numbers, versions, addresses or code (“1.5”, “v2.0”, “flowplan.org” stay). ? and ! as in the source, Western digits (0–9). The code has no plural rules: with numbers, pick a form that also fits 1.",
              )}
              <dl className="guide-example">
                <Example label={t("Englisch", "English")} text=" · {0} records" lang="en" />
                <Example label="✓" text=" · रिकॉर्ड: {0}" lang="hi" />
                <Example label="✗" text=" · {0} रिकॉर्ड्स" lang="hi" bad />
              </dl>
            </li>
            <li>
              {t(
                "Verwende die offiziellen Hindi-Begriffe der Plattformen und Flowplans ",
                "Use the platforms' official Hindi terms and Flowplan's ",
              )}
              <Link href="/glossary?lang=hi">{t("Glossar", "glossary")}</Link>.
            </li>
          </ul>
        </section>

        <section className="card stack" aria-labelledby="g-unsure">
          <h2 id="g-unsure">{t("Wenn du unsicher bist", "When you're unsure")}</h2>
          <ul>
            <li>
              {t("Frag im Kanal #translations auf dem ", "Ask in the #translations channel on the ")}
              <a href={DISCORD}>{t("Flowplan-Discord", "Flowplan Discord")}</a>
              {t(" oder eröffne ein ", " or open an ")}
              <a href={ISSUES}>{t("Issue", "issue")}</a>.
            </li>
            <li>
              {t(
                "Nenn dabei den Schlüssel des Textes (oben im Editor), damit andere ihn finden – und hinterlass eine kurze Notiz, was du dir überlegt hast.",
                "Mention the text's key (at the top of the editor) so others find it – and leave a short note on what you considered.",
              )}
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
