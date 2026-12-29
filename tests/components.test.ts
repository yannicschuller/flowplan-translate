import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FIXTURES, useTempData } from "./helpers";
import { components, parseComponents, txtFiles } from "../lib/components";
import { DatabaseSync } from "node:sqlite";
import { db, migrate, one, SCHEMA_VERSION } from "../lib/db";
import { glossary, languageNote } from "../lib/glossary";

useTempData();

test("components.json: every catalogue, valid, every language for web app, app, desktop and website (pt-BR where its files are)", () => {
  const list = components();
  assert.deepEqual(list.map((c) => c.id), [
    "flowplan-web",
    "flowplan-app-system",
    "flowplan-app-ui",
    "flowplan-app-capture",
    "flowplan-app-intents",
    "flowplan-app-widget-suite",
    "flowplan-app-store",
    "flowplan-desktop",
    "flowplan-website",
    "flowplan-website-demo",
  ]);
  const web = list[0];
  // Korean: the web app only (flowplan#1919). Brazilian Portuguese: not in the store listing and on the website (no files there).
  const noPtBr = ["flowplan-app-store", "flowplan-website", "flowplan-website-demo"];
  for (const c of list) {
    assert.deepEqual(c.targets, ["fr", "zh", "ru", "pl", "pt", ...(noPtBr.includes(c.id) ? [] : ["pt-BR"]), "zh-Hant", "es", "hi", ...(c === web ? ["ko"] : [])], c.id);
    // Its file lies beside the European one.
    if (!noPtBr.includes(c.id)) assert.equal((c.files as Record<string, string>)["pt-BR"], (c.files as Record<string, string>).pt.replace(/pt\.json$/, "pt-BR.json"), c.id);
  }
  assert.equal((web.files as Record<string, string>)["pt-BR"], "locales/pt-BR.json");
  assert.equal((web.files as Record<string, string>).de, "locales/reference/de.json");
  assert.equal((web.files as Record<string, string>).ru, "locales/ru.json");
  assert.equal((web.files as Record<string, string>).pl, "locales/pl.json");
  assert.equal((web.files as Record<string, string>).pt, "locales/pt.json");
  // Traditional Chinese (flowplan#1057): the web app, every app catalogue, the desktop app and the website.
  assert.equal((web.files as Record<string, string>)["zh-Hant"], "locales/zh-Hant.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-system")!.files as Record<string, string>)["zh-Hant"], "locales/zh-Hant.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-ui")!.files as Record<string, string>)["zh-Hant"], "locales/ui/zh-Hant.json");
  assert.equal((list.find((c) => c.id === "flowplan-desktop")!.files as Record<string, string>)["zh-Hant"], "locales/zh-Hant.json");
  // Spanish (flowplan#1244): web app, every app catalogue and the desktop app.
  assert.equal((web.files as Record<string, string>).es, "locales/es.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-system")!.files as Record<string, string>).es, "locales/es.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-ui")!.files as Record<string, string>).es, "locales/ui/es.json");
  assert.equal((list.find((c) => c.id === "flowplan-desktop")!.files as Record<string, string>).es, "locales/es.json");
  // Hindi: the same catalogues as Spanish.
  assert.equal((web.files as Record<string, string>).hi, "locales/hi.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-system")!.files as Record<string, string>).hi, "locales/hi.json");
  assert.equal((list.find((c) => c.id === "flowplan-app-ui")!.files as Record<string, string>).hi, "locales/ui/hi.json");
  assert.equal((list.find((c) => c.id === "flowplan-desktop")!.files as Record<string, string>).hi, "locales/hi.json");
  const ui = list.find((c) => c.id === "flowplan-app-ui")!;
  assert.equal((ui.files as Record<string, string>).pt, "locales/ui/pt.json");
  assert.equal((list.find((c) => c.id === "flowplan-desktop")!.files as Record<string, string>).ru, "locales/ru.json");
  const store = list.find((c) => c.id === "flowplan-app-store")!;
  assert.equal(txtFiles(store, "zh").get("app-store/name"), "store/app-store/zh-Hans/name.txt");
  assert.equal(txtFiles(store, "zh").get("google-play/title"), "store/google-play/zh-CN/title.txt");
  // Apple's and Google's folder names: pt-PT in both, pl / pl-PL, ru / ru-RU.
  assert.equal(txtFiles(store, "pt").get("app-store/name"), "store/app-store/pt-PT/name.txt");
  assert.equal(txtFiles(store, "pt").get("google-play/title"), "store/google-play/pt-PT/title.txt");
  // Spanish: es-ES in both stores.
  assert.equal(txtFiles(store, "es").get("app-store/name"), "store/app-store/es-ES/name.txt");
  assert.equal(txtFiles(store, "es").get("google-play/title"), "store/google-play/es-ES/title.txt");
  // Hindi: hi in the App Store, hi-IN on Google Play.
  assert.equal(txtFiles(store, "hi").get("app-store/keywords"), "store/app-store/hi/keywords.txt");
  assert.equal(txtFiles(store, "hi").get("google-play/short_description"), "store/google-play/hi-IN/short_description.txt");
  assert.equal(txtFiles(store, "pl").get("app-store/keywords"), "store/app-store/pl/keywords.txt");
  assert.equal(txtFiles(store, "pl").get("google-play/short_description"), "store/google-play/pl-PL/short_description.txt");
  assert.equal(txtFiles(store, "ru").get("app-store/subtitle"), "store/app-store/ru/subtitle.txt");
  assert.equal(txtFiles(store, "ru").get("google-play/full_description"), "store/google-play/ru-RU/full_description.txt");
  // Traditional Chinese: zh-Hant in the App Store, zh-TW on Google Play.
  assert.equal(txtFiles(store, "zh-Hant").get("app-store/name"), "store/app-store/zh-Hant/name.txt");
  assert.equal(txtFiles(store, "zh-Hant").get("google-play/title"), "store/google-play/zh-TW/title.txt");
  assert.ok(![...txtFiles(store, "en").values()].some((p) => /release_notes|changelog|url|video/.test(p)), "no release notes, URLs or video");
  assert.deepEqual(store.limits["app-store/keywords"], { bytes: 100, keywords: true });
  const website = list.find((c) => c.id === "flowplan-website")!;
  assert.equal(website.repo, "yannicschuller/flowplan-website");
  assert.equal(website.format, "nested-json");
  assert.equal((website.files as Record<string, string>).zh, "locales/site/zh.json");
  // The website in every language (flowplan-website#20): the site and the demo.
  for (const lang of ["ru", "pl", "pt", "zh-Hant", "es", "hi"]) {
    assert.equal((website.files as Record<string, string>)[lang], `locales/site/${lang}.json`);
    assert.equal((list.find((c) => c.id === "flowplan-website-demo")!.files as Record<string, string>)[lang], `locales/demo/${lang}.json`);
  }
  assert.throws(() => parseComponents('{"components":[{"id":"x","repo":"a/b","format":"po","targets":["fr"],"files":{}}]}'), /format/);
  assert.throws(() => parseComponents('{"components":[{"id":"x","repo":"a/b","format":"flat-json","targets":["de"],"files":{}}]}'), /targets/);
  assert.throws(() => parseComponents('{"components":[{"id":"x","repo":"a/b","format":"flat-json","targets":["ru","ru"],"files":{"en":"en.json","ru":"ru.json"}}]}'), /targets/);
  assert.throws(
    () => parseComponents('{"components":[{"id":"x","repo":"a/b","format":"flat-json","targets":["fr","ru"],"files":{"en":"en.json","fr":"fr.json"}}]}'),
    /no valid file for ru/,
  );
  assert.deepEqual(parseComponents('{"components":[{"id":"x","repo":"a/b","format":"flat-json","targets":["ru"],"files":{"en":"en.json","ru":"ru.json"}}]}')[0].targets, ["ru"]);
  assert.throws(
    () => parseComponents('{"components":[{"id":"x","repo":"a/b","format":"flat-json","targets":["fr"],"files":{"en":"../etc/passwd","fr":"fr.json"}}]}'),
    /no valid file for en/,
  );
});

test("database: versioned migrations, components upserted, glossary seeded from the catalogues' renderings", () => {
  db();
  assert.equal(one<{ version: number }>("SELECT version FROM schema_version")!.version, SCHEMA_VERSION);
  assert.equal(one<{ n: number }>("SELECT COUNT(*) AS n FROM components WHERE active=1")!.n, components().length);
  const fr = JSON.parse(readFileSync(join(FIXTURES, "flowplan/locales/fr.json"), "utf8"));
  const zh = JSON.parse(readFileSync(join(FIXTURES, "flowplan/locales/zh.json"), "utf8"));
  for (const term of ["Workspace", "Database", "Page"]) {
    if (fr[term]) assert.equal(glossary("fr").find((g) => g.term === term)!.translation, fr[term]);
    if (zh[term]) assert.equal(glossary("zh").find((g) => g.term === term)!.translation, zh[term]);
  }
  assert.match(languageNote("fr"), /vous/);
  // Russian (migration 4): every core term, and the formal address as the note.
  assert.equal(glossary("ru").length, glossary("fr").length);
  assert.equal(glossary("ru").find((g) => g.term === "Workspace")!.translation, "Рабочее пространство");
  assert.equal(glossary("ru").find((g) => g.term === "Database")!.translation, "База данных");
  assert.equal(glossary("ru").find((g) => g.term === "Journal")!.translation, "Дневник");
  assert.match(languageNote("ru"), /«вы».*never «ты»/);
  // Polish (migration 5): every core term, and the informal address as the note.
  const plFile = JSON.parse(readFileSync(join(FIXTURES, "flowplan/locales/pl.json"), "utf8"));
  assert.ok("Workspace" in plFile, "the fixture catalogue has the web app's keys");
  assert.equal(glossary("pl").length, glossary("fr").length);
  assert.equal(glossary("pl").find((g) => g.term === "Workspace")!.translation, "Obszar roboczy");
  assert.equal(glossary("pl").find((g) => g.term === "Database")!.translation, "Baza danych");
  assert.equal(glossary("pl").find((g) => g.term === "Journal")!.translation, "Dziennik");
  assert.equal(glossary("pl").find((g) => g.term === "Record")!.translation, "Rekord");
  assert.match(glossary("pl").find((g) => g.term === "Record")!.note, /^Deutsch: Eintrag$/);
  assert.match(languageNote("pl"), /„ty”.*never the formal „Pan”/);
  // Seeding never overwrites a reviewer's term: migration 5 again over an edited Polish term.
  const conn = new DatabaseSync(":memory:");
  migrate(conn);
  conn.prepare("UPDATE glossary SET translation=? WHERE lang='pl' AND term='Workspace'").run("Przestrzeń robocza");
  conn.prepare("DELETE FROM glossary WHERE lang='pl' AND term='Tag'").run();
  conn.prepare("UPDATE schema_version SET version=4").run();
  migrate(conn);
  const term = (t: string) => (conn.prepare("SELECT translation FROM glossary WHERE lang='pl' AND term=?").get(t) as { translation: string }).translation;
  assert.equal(term("Workspace"), "Przestrzeń robocza");
  assert.equal(term("Tag"), "Tag");
  assert.equal((conn.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  conn.close();
  // European Portuguese (migration 6): every core term as the contributed
  // catalogue renders it, and pt-PT with "o seu/a sua" as the note.
  assert.equal(glossary("pt").length, glossary("fr").length);
  assert.equal(glossary("pt").find((g) => g.term === "Workspace")!.translation, "Espaço de trabalho");
  assert.equal(glossary("pt").find((g) => g.term === "Database")!.translation, "Base de dados");
  assert.equal(glossary("pt").find((g) => g.term === "Record")!.translation, "Registo");
  assert.equal(glossary("pt").find((g) => g.term === "Look")!.translation, "Aspeto");
  assert.match(glossary("pt").find((g) => g.term === "Record")!.note, /^Deutsch: Eintrag$/);
  assert.match(languageNote("pt"), /pt-PT.*definições.*“o seu\/a sua”.*never “tu”/);
  // Migration 6 again over an edited Portuguese term keeps it.
  const again = new DatabaseSync(":memory:");
  migrate(again);
  again.prepare("UPDATE glossary SET translation=? WHERE lang='pt' AND term='Dashboard'").run("Painel de controlo");
  again.prepare("UPDATE schema_version SET version=5").run();
  migrate(again);
  assert.equal((again.prepare("SELECT translation FROM glossary WHERE lang='pt' AND term='Dashboard'").get() as { translation: string }).translation, "Painel de controlo");
  assert.equal((again.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  again.close();
  // Traditional Chinese (migration 7): every core term the Simplified seed
  // covers, in Traditional characters and Taiwan usage, and its note.
  const zhHant = glossary("zh-Hant");
  assert.deepEqual(zhHant.map((g) => g.term).sort(), glossary("zh").map((g) => g.term).sort());
  const hant = (t: string) => zhHant.find((g) => g.term === t)!.translation;
  assert.equal(hant("Workspace"), "工作區");
  assert.equal(hant("Database"), "資料庫");
  assert.equal(hant("Journal"), "日記");
  assert.equal(hant("Page"), "頁面");
  assert.equal(hant("Space"), "空間");
  assert.equal(hant("Record"), "記錄");
  assert.equal(hant("View"), "檢視");
  assert.equal(hant("Calendar"), "行事曆");
  assert.match(zhHant.find((g) => g.term === "Record")!.note, /^Deutsch: Eintrag$/);
  // Never a Simplified-only character (the Simplified forms of the seed's own characters).
  for (const g of zhHant) assert.doesNotMatch(g.translation, /[区据库页块记录务签标员间历视级设览]/u, g.term);
  assert.match(languageNote("zh-Hant"), /Traditional Chinese \(zh-Hant\).*Taiwan.*«你».*not «您».*「」/);
  // The Simplified seed and note stay as they were.
  assert.equal(glossary("zh").find((g) => g.term === "Workspace")!.translation, "工作区");
  assert.match(languageNote("zh"), /^Simplified Chinese/);
  // Migration 7 again over an edited and a deleted Traditional term keeps the edit, refills the gap, keeps the note.
  const hantDb = new DatabaseSync(":memory:");
  migrate(hantDb);
  hantDb.prepare("UPDATE glossary SET translation=? WHERE lang='zh-Hant' AND term='Dashboard'").run("資訊看板");
  hantDb.prepare("DELETE FROM glossary WHERE lang='zh-Hant' AND term='Tag'").run();
  hantDb.prepare("UPDATE language_notes SET note=? WHERE lang='zh-Hant'").run("Reviewer note");
  hantDb.prepare("UPDATE schema_version SET version=6").run();
  migrate(hantDb);
  const hantTerm = (t: string) => (hantDb.prepare("SELECT translation FROM glossary WHERE lang='zh-Hant' AND term=?").get(t) as { translation: string }).translation;
  assert.equal(hantTerm("Dashboard"), "資訊看板");
  assert.equal(hantTerm("Tag"), "標籤");
  assert.equal((hantDb.prepare("SELECT note FROM language_notes WHERE lang='zh-Hant'").get() as { note: string }).note, "Reviewer note");
  assert.equal((hantDb.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  hantDb.close();
  // Spanish (migration 8): every core term in neutral Spanish, and "tú" as the note.
  const es = glossary("es");
  assert.deepEqual(es.map((g) => g.term).sort(), glossary("fr").map((g) => g.term).sort());
  const esTerm = (t: string) => es.find((g) => g.term === t)!.translation;
  assert.equal(esTerm("Workspace"), "Espacio de trabajo");
  assert.equal(esTerm("Database"), "Base de datos");
  assert.equal(esTerm("Whiteboard"), "Pizarra");
  assert.equal(esTerm("Journal"), "Diario");
  assert.equal(esTerm("Record"), "Registro");
  assert.equal(esTerm("Dashboard"), "Panel");
  assert.equal(esTerm("Look"), "Apariencia");
  assert.equal(esTerm("Marketplace"), "Marketplace");
  assert.match(es.find((g) => g.term === "Record")!.note, /^Deutsch: Eintrag$/);
  assert.match(languageNote("es"), /Neutral Spanish.*Spain.*Latin America.*«tú».*never «usted».*¿/);
  // Migration 8 again over an edited and a deleted Spanish term keeps the edit, refills the gap, keeps the note.
  const esDb = new DatabaseSync(":memory:");
  migrate(esDb);
  esDb.prepare("UPDATE glossary SET translation=? WHERE lang='es' AND term='Dashboard'").run("Tablero");
  esDb.prepare("DELETE FROM glossary WHERE lang='es' AND term='Tag'").run();
  esDb.prepare("UPDATE language_notes SET note=? WHERE lang='es'").run("Reviewer note");
  esDb.prepare("UPDATE schema_version SET version=7").run();
  migrate(esDb);
  const esDbTerm = (t: string) => (esDb.prepare("SELECT translation FROM glossary WHERE lang='es' AND term=?").get(t) as { translation: string }).translation;
  assert.equal(esDbTerm("Dashboard"), "Tablero");
  assert.equal(esDbTerm("Tag"), "Etiqueta");
  assert.equal((esDb.prepare("SELECT note FROM language_notes WHERE lang='es'").get() as { note: string }).note, "Reviewer note");
  assert.equal((esDb.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  // Migration 9: what each component's last import was made from (lib/sync.ts).
  assert.ok(esDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='component_imports'").get());
  assert.ok(SCHEMA_VERSION >= 9);
  esDb.close();
  // Hindi (migration 10): every core term, English loanwords in Devanagari, and "आप" as the note.
  const hi = glossary("hi");
  assert.deepEqual(hi.map((g) => g.term).sort(), glossary("fr").map((g) => g.term).sort());
  const hiTerm = (t: string) => hi.find((g) => g.term === t)!.translation;
  assert.equal(hiTerm("Workspace"), "वर्कस्पेस");
  assert.equal(hiTerm("Database"), "डेटाबेस");
  assert.equal(hiTerm("Whiteboard"), "व्हाइटबोर्ड");
  assert.equal(hiTerm("Workflow"), "वर्कफ़्लो");
  assert.equal(hiTerm("Look"), "रूप-रंग");
  assert.equal(hiTerm("Member"), "सदस्य");
  assert.equal(hiTerm("Tag"), "टैग");
  assert.match(hi.find((g) => g.term === "Record")!.note, /^Deutsch: Eintrag$/);
  assert.match(languageNote("hi"), /Standard Hindi in Devanagari.*«आप».*never «तुम».*danda ।.*Western digits/);
  // Migration 10 again over an edited and a deleted Hindi term keeps the edit, refills the gap, keeps the note.
  const hiDb = new DatabaseSync(":memory:");
  migrate(hiDb);
  hiDb.prepare("UPDATE glossary SET translation=? WHERE lang='hi' AND term='Member'").run("मेंबर");
  hiDb.prepare("DELETE FROM glossary WHERE lang='hi' AND term='Tag'").run();
  hiDb.prepare("UPDATE language_notes SET note=? WHERE lang='hi'").run("Reviewer note");
  hiDb.prepare("UPDATE schema_version SET version=9").run();
  migrate(hiDb);
  const hiDbTerm = (t: string) => (hiDb.prepare("SELECT translation FROM glossary WHERE lang='hi' AND term=?").get(t) as { translation: string }).translation;
  assert.equal(hiDbTerm("Member"), "मेंबर");
  assert.equal(hiDbTerm("Tag"), "टैग");
  assert.equal((hiDb.prepare("SELECT note FROM language_notes WHERE lang='hi'").get() as { note: string }).note, "Reviewer note");
  assert.equal((hiDb.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  hiDb.close();
  // Brazilian Portuguese (migration 11): every core term in Brazil's words, "você" as the note.
  const br = glossary("pt-BR");
  assert.deepEqual(br.map((g) => g.term).sort(), glossary("fr").map((g) => g.term).sort());
  const brTerm = (t: string) => br.find((g) => g.term === t)!.translation;
  assert.equal(brTerm("Database"), "Banco de dados");
  assert.equal(brTerm("Record"), "Registro");
  assert.equal(brTerm("View"), "Visualização");
  assert.equal(brTerm("Look"), "Visual");
  assert.ok(br.every((g) => g.translation && /^Deutsch: /.test(g.note)));
  assert.match(languageNote("pt-BR"), /Brazilian Portuguese \(pt-BR\).*configurações.*“você”.*gerund/);
  // The European terms stay beside it.
  assert.equal(glossary("pt").find((g) => g.term === "Record")!.translation, "Registo");
  // Migration 11 on a database from before it, where a reviewer already added a term and a note.
  const brDb = new DatabaseSync(":memory:");
  migrate(brDb);
  brDb.prepare("UPDATE glossary SET translation=? WHERE lang='pt-BR' AND term='Look'").run("Aparência");
  brDb.prepare("DELETE FROM glossary WHERE lang='pt-BR' AND term='Tag'").run();
  brDb.prepare("UPDATE language_notes SET note=? WHERE lang='pt-BR'").run("Reviewer note");
  brDb.prepare("UPDATE schema_version SET version=10").run();
  migrate(brDb);
  const brDbTerm = (t: string) => (brDb.prepare("SELECT translation FROM glossary WHERE lang='pt-BR' AND term=?").get(t) as { translation: string }).translation;
  assert.equal(brDbTerm("Look"), "Aparência");
  assert.equal(brDbTerm("Tag"), "Etiqueta");
  assert.equal((brDb.prepare("SELECT note FROM language_notes WHERE lang='pt-BR'").get() as { note: string }).note, "Reviewer note");
  assert.equal((brDb.prepare("SELECT version FROM schema_version").get() as { version: number }).version, SCHEMA_VERSION);
  brDb.close();
  // Korean (migration 12, flowplan#1919): every core term, on a database from before it as well.
  const ko = glossary("ko");
  assert.deepEqual(ko.map((g) => g.term).sort(), glossary("fr").map((g) => g.term).sort());
  assert.ok(ko.every((g) => g.translation && /^Deutsch: /.test(g.note)));
  assert.equal(ko.find((g) => g.term === "Record")!.translation, "레코드");
  assert.match(languageNote("ko"), /합니다체.*을\(를\)/);
  const koDb = new DatabaseSync(":memory:");
  migrate(koDb);
  koDb.prepare("DELETE FROM glossary WHERE lang='ko'").run();
  koDb.prepare("DELETE FROM language_notes WHERE lang='ko'").run();
  koDb.prepare("UPDATE schema_version SET version=11").run();
  migrate(koDb);
  assert.equal((koDb.prepare("SELECT COUNT(*) AS n FROM glossary WHERE lang='ko'").get() as { n: number }).n, ko.length);
  assert.equal(SCHEMA_VERSION, 12);
  koDb.close();
});
