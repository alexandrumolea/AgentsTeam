// Generează agenții echipei pentru Antigravity (.agents/agents/) din sursa unică, .claude/agents/.
// Rulează după orice schimbare într-un agent:  node scripts/sync-antigravity.mjs
// (2026-12-06, Alex: „vreau să setez și în antigravity această echipă”)
import fs from "node:fs";
import path from "node:path";

const SRC = ".claude/agents";
const OUT = ".agents/agents";
// Uneltele de bază din documentația Antigravity (docs/subagents). Fără ele, un agent pornește fără unelte.
const TOOLS = ["read_file", "edit_file", "write_file", "run_command"];

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".md")) fs.unlinkSync(path.join(OUT, f));

let n = 0;
for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith(".md")).sort()) {
  const text = fs.readFileSync(path.join(SRC, file), "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.warn(`sar peste ${file}: fără frontmatter`); continue; }
  const fm = Object.fromEntries(
    m[1].split("\n").map((l) => l.match(/^([A-Za-z]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]])
  );
  if (!fm.name || !fm.description) { console.warn(`sar peste ${file}: lipsește name sau description`); continue; }
  const desc = fm.description.replace(/^["']|["']$/g, "").replace(/"/g, '\\"');
  const out = [
    "---",
    `name: ${fm.name}`,
    `description: "${desc}"`,
    "model: inherit",
    "tools:",
    ...TOOLS.map((t) => `  - ${t}`),
    "---",
    `<!-- Generat din ${SRC}/${file} de scripts/sync-antigravity.mjs. Nu edita aici: schimbi sursa și rulezi scriptul. -->`,
    "",
    m[2].trimStart(),
  ].join("\n");
  fs.writeFileSync(path.join(OUT, `${fm.name}.md`), out);
  n++;
}
console.log(`${n} agenți generați în ${OUT}/`);
