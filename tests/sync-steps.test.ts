// A sync that keeps the server responsive: the import in short steps gives
// the same result as in one transaction, unchanged files are neither
// downloaded nor imported again, and a download cut off midway is tried again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { FIXTURES, fixtureSnapshot, signIn, useTempData } from "./helpers";
import { startGitHubMock } from "./github-mock";
import { all, one, run } from "../lib/db";
import { component } from "../lib/components";
import { importSnapshot, importSnapshotInSteps, queueSync, syncRepo } from "../lib/sync";
import { saveTranslation } from "../lib/store";
import { FETCH_RETRY_DELAYS } from "../lib/github";

useTempData();
const REPO = "yannicschuller/flowplan";
const WEB = "flowplan-web";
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
const edit = (text: string, changes: Record<string, string>) => JSON.stringify({ ...JSON.parse(text), ...changes }, null, 2) + "\n";

// The database's texts and translations by key (ids differ between runs).
const dump = () => ({
  strings: all<Record<string, unknown>>("SELECT key,source,source_hash,de_reference,context,file,position,removed FROM strings WHERE component_id=? ORDER BY key", WEB),
  translations: all<Record<string, unknown>>(
    "SELECT s.key,t.lang,t.text,t.based_on_hash,t.status,t.author_id FROM translations t JOIN strings s ON s.id=t.string_id WHERE s.component_id=? ORDER BY s.key,t.lang,t.status,t.text",
    WEB,
  ),
  repo: all<Record<string, unknown>>("SELECT s.key,r.lang,r.text FROM repo_values r JOIN strings s ON s.id=r.string_id WHERE s.component_id=? ORDER BY s.key,r.lang", WEB),
});
const reset = () => {
  run("DELETE FROM repo_values");
  run("DELETE FROM translations");
  run("DELETE FROM strings");
};

test("the import in steps gives exactly what the import in one transaction gives, and lets other work run between steps", async () => {
  const c = component(WEB)!;
  const root = join(FIXTURES, "flowplan");
  const first = fixtureSnapshot(WEB, root);
  const en = first.get("locales/en.json")!;
  const fr = first.get("locales/fr.json")!;
  const [k1, k2, k3] = Object.keys(JSON.parse(en));
  // Second snapshot: a changed source, a removed text, a value edited in the repository.
  const enNext = JSON.stringify(Object.fromEntries(Object.entries({ ...JSON.parse(en), [k1]: "Changed source" }).filter(([k]) => k !== k2)), null, 2) + "\n";
  const second = fixtureSnapshot(WEB, root, { "locales/en.json": enNext, "locales/fr.json": edit(fr, { [k3]: "Édité dans le dépôt" }) });
  const reviewer = signIn("yannicschuller").user;
  const id = (key: string) => one<{ id: number }>("SELECT id FROM strings WHERE component_id=? AND key=?", WEB, key)!.id;

  const scenario = async (importer: (files: Map<string, string | null>) => unknown) => {
    reset();
    const results = [await importer(first)];
    // A reviewer's own value between the two syncs.
    saveTranslation({ ...reviewer, role: "reviewer" }, id(k1), "zh", "工具的值");
    results.push(await importer(second));
    return { results, db: dump() };
  };
  const whole = await scenario((files) => importSnapshot(c, files, 1000));
  let ticks = 0;
  let ticking = true;
  const tick = () => {
    ticks++;
    if (ticking) setImmediate(tick);
  };
  setImmediate(tick);
  const steps = await scenario((files) => importSnapshotInSteps(c, files, 1000, 5));
  ticking = false;
  assert.deepEqual(steps.results, whole.results);
  assert.deepEqual(steps.db, whole.db);
  assert.equal(whole.results[1] && (whole.results[1] as { changed: number }).changed, 1);
  // 24 texts in steps of 5, for 7 target languages: dozens of pauses.
  assert.ok(ticks > 30, `other work ran between the steps (${ticks} ticks)`);
});

const gh = await startGitHubMock();
const downloads = () => gh.calls.filter((call) => /\/contents\/locales\/[\w-]+\.json$|\/contents\/locales\/reference\/de\.json$/.test(call.path)).length;

test("a sync skips components whose files did not change, without downloading them; Sync now imports anyway", async () => {
  reset();
  run("DELETE FROM component_imports");
  const original = files(join(FIXTURES, "flowplan"));
  gh.commitFiles(REPO, "main", { ...original, "README.md": "# Flowplan\n" });
  const first = await syncRepo(REPO);
  assert.deepEqual(first.errors, []);
  assert.equal(downloads(), 10, "en, de and eight target languages");
  const before = dump();

  // A push that touches no catalogue: only the directory listings are read.
  gh.commitFiles(REPO, "main", { "README.md": "# Flowplan\n\nMore.\n" }, "unrelated");
  const calls = gh.calls.length;
  const second = await syncRepo(REPO);
  assert.equal(downloads(), 10, "nothing downloaded");
  assert.deepEqual(
    gh.calls.slice(calls).map((c) => c.path.replace(/^\/repos\/[^/]+\/[^/]+/, "")).sort(),
    ["/contents/locales", "/contents/locales/reference", "/git/ref/heads/main"],
  );
  assert.equal(second.sha, gh.repos.get(REPO)!.branches.get("main"));
  assert.deepEqual(second.errors, first.errors);
  assert.deepEqual(second.notes, first.notes);
  assert.deepEqual(dump(), before);

  // A changed catalogue: imported again.
  const [key] = Object.keys(JSON.parse(original["locales/fr.json"]));
  gh.commitFiles(REPO, "main", { "locales/fr.json": edit(original["locales/fr.json"], { [key]: "Nouveau" }) }, "fr");
  await syncRepo(REPO);
  assert.equal(downloads(), 20);
  assert.equal(
    one<{ text: string }>("SELECT t.text FROM translations t JOIN strings s ON s.id=t.string_id WHERE s.key=? AND t.lang='fr' AND t.status='accepted'", key)!.text,
    "Nouveau",
  );
  // "Sync now" (forced): everything again, unchanged or not.
  await queueSync(REPO, { force: true });
  assert.equal(downloads(), 30);
  // A file that is gone counts as a change too.
  gh.commitFiles(REPO, "main", {}, "noop");
  const repo = gh.repos.get(REPO)!;
  repo.commits.get(repo.branches.get("main")!)!.files.delete("locales/es.json");
  const gone = await syncRepo(REPO);
  assert.deepEqual(gone.errors.map((e) => e.message), ["file not found: locales/es.json"]);
  const again = await syncRepo(REPO);
  assert.deepEqual(again.errors.map((e) => e.message), ["file not found: locales/es.json"], "the skipped import's errors are reported again");
});

test("a download cut off midway is tried again; when it keeps failing, the sync reports it and imports next time", async () => {
  FETCH_RETRY_DELAYS.splice(0, FETCH_RETRY_DELAYS.length, 1, 1);
  const original = files(join(FIXTURES, "flowplan"));
  const [key] = Object.keys(JSON.parse(original["locales/fr.json"]));
  gh.commitFiles(REPO, "main", { ...original, "locales/fr.json": edit(original["locales/fr.json"], { [key]: "Encore" }) }, "fr again");
  gh.faults.truncate.set("locales/fr.json", 1);
  const retried = await syncRepo(REPO);
  assert.deepEqual(retried.errors, []);
  assert.equal(gh.faults.truncate.get("locales/fr.json"), 0, "the cut-off download happened");
  const fr = () =>
    one<{ text: string }>("SELECT t.text FROM translations t JOIN strings s ON s.id=t.string_id WHERE s.key=? AND t.lang='fr' AND t.status='accepted'", key)!.text;
  assert.equal(fr(), "Encore");

  gh.commitFiles(REPO, "main", { "locales/fr.json": edit(original["locales/fr.json"], { [key]: "Toujours" }) }, "fr once more");
  gh.faults.truncate.set("locales/fr.json", 3);
  const failed = await syncRepo(REPO);
  assert.equal(failed.errors.length, 1);
  assert.equal(failed.errors[0].component, WEB);
  assert.match(failed.errors[0].message, /locales\/fr\.json: terminated/);
  assert.equal(fr(), "Encore", "nothing imported from a broken download");
  // Not marked as imported: the next sync imports the same files.
  const next = await syncRepo(REPO);
  assert.deepEqual(next.errors, []);
  assert.equal(fr(), "Toujours");
});
