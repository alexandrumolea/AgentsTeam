# AgentsTeam în Antigravity (punte)

> 2026-12-06 (Alex: „vreau să setez și în antigravity această echipă”). Fișierul ăsta e doar o punte: regulile casei stau în `CLAUDE.md`, care e sursa unică. Nu scrie reguli aici; schimbă `CLAUDE.md`.

## Cum se citește echipa în Antigravity
- Regulile casei, mai jos, sunt aceleași ca în Claude Code. Sesiunea principală e Tudor.
- Unde `CLAUDE.md` spune „Agent tool, `subagent_type` = numele agentului”, în Antigravity delegi cu `invoke_subagent` către agentul cu acel nume.
- Agenții sunt în `.agents/agents/`, generați din `.claude/agents/` cu `node scripts/sync-antigravity.mjs`. Nu-i edita acolo; editezi `.claude/agents/<nume>.md` și rulezi scriptul.
- Skill-urile: `.agents/skills` e o scurtătură spre `.claude/skills`.
- Memoria lui Tudor e încărcată din `.agents/rules/tudor-memorie.md`.
- Conectorii (Trello, Gmail, Calendar, Wispr) nu vin din Claude: se adaugă în Antigravity, la Customizations > MCP Servers. Dacă un conector lipsește, spune-i lui Alex în loc să ghicești.

---

@[Regulile casei](CLAUDE.md)
