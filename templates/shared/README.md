# {{PROJECT_NAME}}

{{PROJECT_DESCRIPTION}}

## Tech stack

{{TECH_STACK_LIST}}

## Team

{{ROLES_SUMMARY}} (total: {{TEAM_SIZE}})

## SDLC

See `CONVENTIONS.md` for the numbered document layout and `docs/sdlc/_templates/` for blank artifact templates. Begin with `01-roadmap`, capture 5W1H requirements in `02-requirements`, and track executable work in `03-tasks`.

Run `node scripts/sdlc-graph.js` to generate the dependency graph.

## Git workflow

GitFlow (`main` / `develop` / `feature/*` / `release/*` / `hotfix/*`) with **one worktree per task** under `.worktrees/<TASK-ID>/`. Read `GIT_WORKFLOW.md` once for the rules; agents invoke the `git-workflow` skill (`.claude/skills/git-workflow/SKILL.md`) for every git action. Coordination across agents uses **sync / parallel / resync** modes — see `CONVENTIONS.md`.

## Roster

Agents live under `.claude/agents/` (Claude Code) and/or `AGENTS.md` + `agents/` (Codex):

- `pm-agent` — roadmap outcomes, 5W1H requirements, task decomposition, and sprint planning.
- `architect-agent` — designs and ADRs.
- `ux-ui-agent` — ASCII wireframes, user flows, interaction states, responsive behavior, accessibility, and implementation handoff (when configured).
- `frontend-dev-agent` — frontend and mobile-client implementation from approved UX/UI designs and API contracts (when configured).
- `backend-dev-agent` — services, APIs, data, integrations, security, and operational behavior (when configured).
- `mobile-dev-agent` — native or cross-platform mobile implementation (when configured).
- `fullstack-agent` — end-to-end review and integration across frontend and backend (when configured).
- Role agents use a `-N` suffix when more than one agent of the same role is configured.
- `qa-agent` — tests and quality gates.
- `devops-agent` — deployments and operations.
- `docs-agent` — documentation consistency.
- `sdlc-orchestrator` — propagation, graph export, retrospectives, and coordination.

Claude helper skills live under `.claude/skills/`:

- Planning and authoring: `roadmap-author`, `requirement-author`, `design-author`, `adr-writer`, `task-author`, `sprint-planner`.
- Delivery: `task-implementer`, `git-workflow`, `code-reviewer`, `test-writer`, `test-runner`, `deploy-runner`.
- Operations and governance: `incident-responder`, `task-progress-update`, `sdlc-graph-export`, `risk-review`, `sprint-retrospective`, `docs-updater`.

## Optional: enable auto-propagation hook

The skill ships an opt-in PostToolUse hook that auto-propagates status changes across linked SDLC docs. To enable, copy the snippet from `.claude/settings.snippet.json` into your `.claude/settings.json`.
