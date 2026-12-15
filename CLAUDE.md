# Claude instructions

**[AGENT.md](AGENT.md) is the single source of truth for this project.** It is imported below, so its
contents load automatically with this file.

@AGENT.md

---

## Claude-specific notes

- **Never restate an AGENT.md rule here.** A rule duplicated in two files is a
  rule that will drift. When a convention changes — git workflow, tooling,
  session tracking, docs/plans policy, gitignore policy — edit `AGENT.md` and
  nothing else. This file holds only things that are true for Claude Code and
  no other agent.
- The `@AGENT.md` line above is Claude Code import syntax, not a markdown
  link. Do not "tidy" it into a normal link — that would silently stop the
  shared rules from loading into context.
- Scratch/temporary files go in the session scratchpad directory, not the repo.
  Anything plan-shaped that must live in the repo goes under `plans/`.
- **Live preview after every page edit.** Whenever a session changes what the
  site looks like, publish a fresh live preview as a new claude.ai artifact and
  give the user its link, then delete the previous preview artifact that you
  created (only your own previews; never one the user made). Keep exactly one
  preview alive. Build it for the sandboxed artifact frame: `base: './'` and a
  `HashRouter` in place of `BrowserRouter` (a preview-only Vite config in the
  scratchpad that rewrites `src/App.jsx` at build time; never commit that
  swap), and leave out PDFs and `404.html`. Never write the artifact's link or
  slug into the repo.
