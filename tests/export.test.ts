import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { FIXTURES, signIn, useTempData } from "./helpers";
import { startGitHubMock } from "./github-mock";
import { one, all } from "../lib/db";
import { syncRepo } from "../lib/sync";
import { acceptSuggestion, entryDetail, saveTranslation } from "../lib/store";
import { createPullRequest } from "../lib/export";
import { HttpError } from "../lib/http";

useTempData();
const REPO = "yannicschuller/flowplan";
const files = (dir: string) => {
  const out: Record<string, string> = {};
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out[relative(dir, p)] = readFileSync(p, "utf8");
    }
  };
  walk(dir);
  return out;
};
const id = (key: string) => one<{ id: number }>("SELECT id FROM strings WHERE component_id='flowplan-web' AND key=?", key)!.id;
const missingFr = () => all<{ key: string }>(
  `SELECT s.key FROM strings s LEFT JOIN translations t ON t.string_id=s.id AND t.lang='fr' AND t.status IN ('accepted','exported')
   WHERE s.component_id='flowplan-web' AND t.id IS NULL ORDER BY s.position`,
).map((r) => r.key);

const gh = await startGitHubMock();

test("pull requests: new, update of the open one, closed → new, nothing to export", async () => {
  const original = files(join(FIXTURES, "flowplan"));
  gh.commitFiles(REPO, "main", { ...original, "README.md": "# Flowplan\n" });
  const state = await syncRepo(REPO);
  assert.deepEqual(state.errors, []);
  assert.equal(state.sha, gh.repos.get(REPO)!.branches.get("main"));

  const translator = { ...signIn("helper").user, role: "translator" as const };
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  await assert.rejects(createPullRequest(translator, REPO), (e: HttpError) => e.status === 403);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");

  // A translator's suggestion, accepted by the reviewer; a reviewer's own edit in zh.
  const [first, next] = missingFr();
  const target = entryDetail(id(first), "fr")!;
  const source = target.string.source;
  saveTranslation(translator, id(first), "fr", `${source} (fr)`);
  const suggestion = entryDetail(id(first), "fr")!.suggestions[0];
  acceptSuggestion(reviewer, suggestion.id);
  saveTranslation(reviewer, id("Page"), "zh", "页");

  const pr = await createPullRequest(reviewer, REPO);
  assert.equal(pr.created, true);
  assert.deepEqual(pr.files.sort(), ["locales/fr.json", "locales/zh.json"]);
  assert.deepEqual(pr.languages, { fr: 1, zh: 1 });
  const repo = gh.repos.get(REPO)!;
  const pull = repo.pulls.get(pr.number)!;
  assert.match(pull.head, /^translate\/\d{4}-\d{2}-\d{2}-[0-9a-f]{6}$/);
  assert.equal(pull.base, "main");
  assert.match(pull.body, /\| fr \| 1 \|/);
  assert.match(pull.body, /<details><summary>Changed texts \(2\)<\/summary>/);
  assert.match(pull.body, /\[helper\]\(https:\/\/github\.com\/helper\)/);
  // The commit: only the two changed files, the rest as on main.
  const head = repo.commits.get(repo.branches.get(pull.head)!)!;
  const mainSha = repo.branches.get("main")!;
  assert.deepEqual(head.parents, [mainSha]);
  assert.match(head.message, new RegExp(`Co-authored-by: helper <${translator.github_id}\\+helper@users\\.noreply\\.github\\.com>`));
  assert.doesNotMatch(head.message, /Other-Helper/);
  const treeCall = gh.calls.filter((c) => c.path.endsWith("/git/trees"));
  assert.deepEqual((treeCall[0].body as { tree: { path: string }[] }).tree.map((t) => t.path).sort(), ["locales/fr.json", "locales/zh.json"]);
  for (const p of ["locales/en.json", "locales/reference/de.json", "README.md"]) assert.equal(head.files.get(p), repo.commits.get(mainSha)!.files.get(p));
  const fr = head.files.get("locales/fr.json")!;
  const changedLines = fr.split("\n").filter((line, i) => line !== original["locales/fr.json"].split("\n")[i]);
  assert.equal(changedLines.length, 1);
  assert.equal(JSON.parse(fr)[first], `${source} (fr)`);
  assert.equal(Object.keys(JSON.parse(fr)).join(), Object.keys(JSON.parse(original["locales/fr.json"])).join(), "same keys, same order");
  // Marked exported with the number.
  assert.equal(one<{ n: number }>("SELECT COUNT(*) AS n FROM translations WHERE status='exported' AND pr_number=?", pr.number)!.n, 2);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");

  // Main moves on; a second accepted text goes into the open pull request.
  gh.commitFiles(REPO, "main", { "README.md": "# Flowplan\n\nMore.\n" }, "unrelated");
  const other = { ...signIn("Other-Helper").user, role: "translator" as const };
  saveTranslation(other, id(next), "fr", `${entryDetail(id(next), "fr")!.string.source} (fr)`);
  acceptSuggestion(reviewer, entryDetail(id(next), "fr")!.suggestions[0].id);
  const update = await createPullRequest(reviewer, REPO);
  assert.equal(update.created, false);
  assert.equal(update.number, pr.number);
  assert.equal(repo.pulls.size, 1);
  const head2 = repo.commits.get(repo.branches.get(pull.head)!)!;
  assert.deepEqual(head2.parents, [head.sha, repo.branches.get("main")], "a merge of the new main");
  assert.equal(head2.files.get("README.md"), "# Flowplan\n\nMore.\n");
  assert.match(head2.message, /Co-authored-by: helper/);
  assert.match(head2.message, /Co-authored-by: Other-Helper <\d+\+Other-Helper@users\.noreply\.github\.com>/);
  assert.match(repo.pulls.get(pr.number)!.body, /Changed texts \(3\)/);
  assert.equal(JSON.parse(head2.files.get("locales/fr.json")!)[first], `${source} (fr)`, "earlier changes stay");

  // Closed on GitHub without merging: the next export opens a new one with everything.
  repo.pulls.get(pr.number)!.state = "closed";
  const reopened = await createPullRequest(reviewer, REPO);
  assert.equal(reopened.created, true);
  assert.notEqual(reopened.number, pr.number);
  assert.equal(reopened.texts, 3);
  assert.equal(one<{ state: string }>("SELECT state FROM pull_requests WHERE number=?", pr.number)!.state, "closed");

  // Merged: the next sync sees the values in main – accepted, nothing pending.
  const merged = repo.commits.get(repo.branches.get(repo.pulls.get(reopened.number)!.head)!)!;
  gh.commitFiles(REPO, "main", Object.fromEntries(merged.files), "merge");
  await syncRepo(REPO);
  assert.equal(one<{ n: number }>("SELECT COUNT(*) AS n FROM translations WHERE status='exported'")!.n, 0);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
});

test("keys missing in the target file are skipped and reported, never added", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  const main = repo.commits.get(repo.branches.get("main")!)!;
  // fr.json on main lost a key (the catalogue script has not run yet).
  const fr = JSON.parse(main.files.get("locales/fr.json")!);
  const [gone, kept] = Object.keys(fr).filter((k) => !fr[k]);
  delete fr[gone];
  gh.commitFiles(REPO, "main", { "locales/fr.json": JSON.stringify(fr, null, 2) + "\n" });
  saveTranslation(reviewer, id(gone), "fr", `${entryDetail(id(gone), "fr")!.string.source} (fr)`);
  saveTranslation(reviewer, id(kept), "fr", `${entryDetail(id(kept), "fr")!.string.source} (fr)`);
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.skipped.map((s) => [s.key, s.reason]), [[gone, "key not in the target file"]]);
  const written = JSON.parse(gh.fileAt(REPO, repo.pulls.get(pr.number)!.head, "locales/fr.json")!);
  assert.ok(!(gone in written));
  assert.equal(written[kept], `${entryDetail(id(kept), "fr")!.string.source} (fr)`);
  assert.match(repo.pulls.get(pr.number)!.body, /Not included \(1\)/);
});

test("Russian: an accepted ru text is written to locales/ru.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  // The previous test's pull request is merged first.
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/ru.json")!;
  saveTranslation(reviewer, id("Database"), "ru", "База данных");
  saveTranslation(reviewer, id(" · {0} records"), "ru", " · записей: {0}");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/ru.json"]);
  assert.deepEqual(pr.languages, { ru: 2 });
  const written = gh.fileAt(REPO, repo.pulls.get(pr.number)!.head, "locales/ru.json")!;
  assert.equal(JSON.parse(written).Database, "База данных", "Cyrillic as is, not escaped");
  assert.match(written, /"Database": "База данных"/);
  assert.equal(JSON.parse(written)[" · {0} records"], " · записей: {0}");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 2, "only the two changed lines");
  assert.match(repo.pulls.get(pr.number)!.body, /\| ru \| 2 \|/);
});

test("Polish: an accepted pl text is written to locales/pl.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  // The previous test's pull request is merged first.
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/pl.json")!;
  saveTranslation(reviewer, id("Database"), "pl", "Baza danych");
  saveTranslation(reviewer, id(" · {0} records"), "pl", " · rekordy: {0}");
  saveTranslation(reviewer, id("Workspace"), "pl", "Obszar roboczy – „źdźbło”");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/pl.json"]);
  assert.deepEqual(pr.languages, { pl: 3 });
  const written = gh.fileAt(REPO, repo.pulls.get(pr.number)!.head, "locales/pl.json")!;
  assert.equal(JSON.parse(written).Database, "Baza danych");
  assert.match(written, /"Workspace": "Obszar roboczy – „źdźbło”"/, "Polish letters and quotes as is, not escaped");
  assert.equal(JSON.parse(written)[" · {0} records"], " · rekordy: {0}");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 3, "only the three changed lines");
  assert.match(repo.pulls.get(pr.number)!.body, /\| pl \| 3 \|/);
});

test("Portuguese: an accepted pt text is written to locales/pt.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/pt.json")!;
  saveTranslation(reviewer, id("Database"), "pt", "Base de dados");
  saveTranslation(reviewer, id(" · {0} records"), "pt", " · registos: {0}");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/pt.json"]);
  assert.deepEqual(pr.languages, { pt: 2 });
  const written = gh.fileAt(REPO, repo.pulls.get(pr.number)!.head, "locales/pt.json")!;
  assert.equal(JSON.parse(written).Database, "Base de dados");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 2, "only the two changed lines");
  assert.match(repo.pulls.get(pr.number)!.body, /\| pt \| 2 \|/);
});

test("Spanish: an accepted es text is written to locales/es.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/es.json")!;
  const portuguese = gh.fileAt(REPO, "main", "locales/pt.json")!;
  saveTranslation(reviewer, id("Database"), "es", "Base de datos");
  saveTranslation(reviewer, id(" · {0} records"), "es", " · registros: {0}");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/es.json"]);
  assert.deepEqual(pr.languages, { es: 2 });
  const head = repo.pulls.get(pr.number)!.head;
  const written = gh.fileAt(REPO, head, "locales/es.json")!;
  assert.equal(JSON.parse(written).Database, "Base de datos");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 2, "only the two changed lines");
  assert.equal(gh.fileAt(REPO, head, "locales/pt.json"), portuguese, "Portuguese untouched");
  assert.match(repo.pulls.get(pr.number)!.body, /\| es \| 2 \|/);
});

test("Hindi: an accepted hi text is written to locales/hi.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/hi.json")!;
  const spanish = gh.fileAt(REPO, "main", "locales/es.json")!;
  saveTranslation(reviewer, id("Database"), "hi", "डेटाबेस");
  saveTranslation(reviewer, id(" · {0} records"), "hi", " · रिकॉर्ड: {0}");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/hi.json"]);
  assert.deepEqual(pr.languages, { hi: 2 });
  const head = repo.pulls.get(pr.number)!.head;
  const written = gh.fileAt(REPO, head, "locales/hi.json")!;
  assert.equal(JSON.parse(written).Database, "डेटाबेस");
  assert.match(written, /"Database": "डेटाबेस"/, "Devanagari written as text, not escaped");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 2, "only the two changed lines");
  assert.equal(gh.fileAt(REPO, head, "locales/es.json"), spanish, "Spanish untouched");
  assert.match(repo.pulls.get(pr.number)!.body, /\| hi \| 2 \|/);
});

test("Traditional Chinese: an accepted zh-Hant text is written to locales/zh-Hant.json, only there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  for (const pull of repo.pulls.values())
    if (pull.state === "open") {
      gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
      Object.assign(pull, { state: "closed", merged: true });
    }
  await syncRepo(REPO);
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  const before = gh.fileAt(REPO, "main", "locales/zh-Hant.json")!;
  const simplified = gh.fileAt(REPO, "main", "locales/zh.json")!;
  saveTranslation(reviewer, id("Database"), "zh-Hant", "資料庫");
  saveTranslation(reviewer, id(" · {0} records"), "zh-Hant", " · {0} 筆記錄");
  const pr = await createPullRequest(reviewer, REPO);
  assert.deepEqual(pr.files, ["locales/zh-Hant.json"]);
  assert.deepEqual(pr.languages, { "zh-Hant": 2 });
  const head = repo.pulls.get(pr.number)!.head;
  const written = gh.fileAt(REPO, head, "locales/zh-Hant.json")!;
  assert.equal(JSON.parse(written).Database, "資料庫");
  assert.equal(Object.keys(JSON.parse(written)).join(), Object.keys(JSON.parse(before)).join(), "same keys, same order");
  assert.equal(written.split("\n").filter((line, i) => line !== before.split("\n")[i]).length, 2, "only the two changed lines");
  assert.equal(gh.fileAt(REPO, head, "locales/zh.json"), simplified, "Simplified Chinese untouched");
  assert.match(repo.pulls.get(pr.number)!.body, /\| zh-Hant \| 2 \|/);
});

test("Brazilian Portuguese before locales/pt-BR.json is on main: nothing lost, the rest exported; written once the file is there", async () => {
  const reviewer = { ...signIn("yannicschuller").user, role: "reviewer" as const };
  const repo = gh.repos.get(REPO)!;
  const path = "locales/pt-BR.json";
  const merge = () => {
    for (const pull of repo.pulls.values())
      if (pull.state === "open") {
        gh.commitFiles(REPO, "main", Object.fromEntries(repo.commits.get(repo.branches.get(pull.head)!)!.files), "merge");
        Object.assign(pull, { state: "closed", merged: true });
      }
  };
  merge();
  const catalogue = gh.fileAt(REPO, "main", path)!;
  repo.commits.get(gh.commitFiles(REPO, "main", {}, "without pt-BR"))!.files.delete(path);
  const state = await syncRepo(REPO, { force: true });
  assert.deepEqual(state.errors.map((e) => e.message), [`file not found: ${path}`]);
  // Translating works already; only the export waits for the file.
  saveTranslation(reviewer, id("Database"), "pt-BR", "Banco de dados");
  await assert.rejects(createPullRequest(reviewer, REPO), (e: HttpError) => e.code === "nothing_to_export");
  saveTranslation(reviewer, id("Page"), "es", "Página");
  const first = await createPullRequest(reviewer, REPO);
  assert.deepEqual(first.files, ["locales/es.json"]);
  assert.deepEqual(first.skipped.filter((s) => s.lang === "pt-BR").map((s) => [s.lang, s.key, s.reason]), [["pt-BR", "Database", `file not found: ${path}`]]);
  merge();
  // The file arrives: the tool's value is kept and goes into the next pull request.
  gh.commitFiles(REPO, "main", { [path]: catalogue });
  assert.deepEqual((await syncRepo(REPO)).errors, []);
  assert.equal(entryDetail(id("Database"), "pt-BR")!.current!.text, "Banco de dados");
  const portuguese = gh.fileAt(REPO, "main", "locales/pt.json")!;
  const second = await createPullRequest(reviewer, REPO);
  assert.deepEqual(second.files, [path]);
  const head = repo.pulls.get(second.number)!.head;
  assert.equal(JSON.parse(gh.fileAt(REPO, head, path)!).Database, "Banco de dados");
  assert.equal(gh.fileAt(REPO, head, "locales/pt.json"), portuguese, "European Portuguese untouched");
});

test("a repository without the App's installation: a readable sync error, other repositories still sync", async () => {
  const desktop = await syncRepo("yannicschuller/flowplan-desktop");
  assert.deepEqual(desktop.errors.map((e) => [e.code, e.message]), [["app_not_installed", "The GitHub App is not installed on yannicschuller/flowplan-desktop."]]);
  const web = await syncRepo(REPO);
  assert.deepEqual(web.errors, []);
});
