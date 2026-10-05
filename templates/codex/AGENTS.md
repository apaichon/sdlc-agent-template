# AGENTS.md — {{PROJECT_NAME}}

{{PROJECT_DESCRIPTION}}

Tech stack: {{TECH_STACK_LIST}}.

## Roster

- `pm-agent` — defines roadmap outcomes, captures 5W1H requirements, decomposes tasks, and plans sprints. See `agents/pm-agent.md`.
- `architect-agent` — owns designs and ADRs. See `agents/architect-agent.md`.
- `ux-ui-agent` — creates reviewable ASCII wireframes, user flows, states, responsive behavior, accessibility criteria, and frontend handoffs when the `ux-ui` role is configured.
- `frontend-dev-agent` — implements accessible web and mobile-client experiences from approved UX/UI designs and API contracts when the `frontend` role is configured.
- `backend-dev-agent` — implements APIs, services, data, integrations, security, and operational behavior when the `backend` role is configured.
- `mobile-dev-agent` — implements native or cross-platform mobile work when the `mobile` role is configured.
- `fullstack-agent` — reviews and integrates frontend and backend work end to end when the `fullstack` role is configured.
- Configured roles use a `-N` suffix when their count is greater than one. See `agents/`.
- `qa-agent` — writes and runs tests. See `agents/qa-agent.md`.
- `devops-agent` — owns deployments and operations.
- `docs-agent` — keeps meta docs current.
- `sdlc-orchestrator` — runs cross-cutting operations (retros, graph export, propagation).

## Document conventions

See `CONVENTIONS.md`.

## Git workflow

GitFlow + one worktree per task. **Canonical reference: `GIT_WORKFLOW.md`.** Codex does not auto-load skills the way Claude does; instead, every agent above reads `GIT_WORKFLOW.md` and runs the documented commands directly (they're plain `git` / `gh`). Coordination across agents uses **sync / parallel / resync** modes — declared in the sprint doc by `pm-agent`, arbitrated by `sdlc-orchestrator`.

## Hook parity

Codex does not auto-register the propagation hook. Run propagation manually:

```
node scripts/sdlc-propagate.js path/to/changed/doc.md
```

Or after a session, run:

```
node scripts/sdlc-graph.js
```

to refresh the dependency graph.
