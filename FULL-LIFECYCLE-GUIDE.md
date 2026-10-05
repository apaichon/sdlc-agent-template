# Full SDLC Lifecycle Guide

This guide explains how to use the generated agent team for a complete delivery loop:

```text
Planning → Approval → Build → Testing → Bug Fix → Release → Deployment → Retrospective → Next Plan
```

The SDLC ledger under `docs/sdlc/` is the source of truth. Git branches, pull requests, tests, releases, and deployments must remain linked to their corresponding artifact IDs.

## Lifecycle overview

| Stage | Primary agents | Main artifacts | Exit gate |
|---|---|---|---|
| Planning | `pm-agent`, `architect-agent` | ROADMAP, REQ, DES, ADR, TASK, SPRINT | Human approves scope, outcome, design, and work order |
| Build | Development agents | TASK, source code, feature PR | Review passes and implementation matches the design |
| Testing | `qa-agent` | TEST, test results, defect links | Required tests and CI pass |
| Bug fix | Development agent, `qa-agent` | Bug TASK, TEST, optional OPS | Root cause fixed and regression tests pass |
| Release | `devops-agent` | Release branch, SemVer tag, DEP | Release checks pass and immutable tag exists |
| Deployment | `devops-agent` | DEP, optional OPS | Deployment and smoke checks succeed |
| Retrospective | `sdlc-orchestrator` | Sprint retro, velocity, growth, improvement TASKs | Lessons and next actions are recorded |

## Artifact locations

| Folder | Purpose |
|---|---|
| `docs/sdlc/01-roadmap/` | Outcomes and milestones |
| `docs/sdlc/02-requirements/` | 5W1H requirements and acceptance criteria |
| `docs/sdlc/03-tasks/` | Executable tasks, defects, and improvement work |
| `docs/sdlc/04-designs/` | Solution designs and locked implementation contracts |
| `docs/sdlc/05-adrs/` | Architecture decisions and trade-offs |
| `docs/sdlc/06-tests/` | Test specifications and execution results |
| `docs/sdlc/07-deployments/` | Release, rollout, and rollback records |
| `docs/sdlc/08-operations/` | Operational events, incidents, and runbooks |
| `docs/sdlc/09-sprints/` | Sprint plans, velocity, and retrospectives |
| `docs/sdlc/10-growth/` | Role growth notes created from retrospectives |

## Core operating rules

- Keep the SDLC graph connected through `advances:`, `implements:`, `designed_by:`, `verified_by:`, `deployed_in:`, `blocks:`, `blocked_by:`, and `related:`.
- Use `node scripts/next-id.js <type>` for every new artifact ID.
- Use `node scripts/sdlc-graph.js` after significant planning or status changes.
- Keep incomplete documents at `proposed`; use `approved` only after review.
- A task with `status: in_progress` and an `owner:` is locked to that owner.
- Never edit implementation code in the main checkout. Use one worktree per task.
- Never commit directly to `main` or `develop`.
- Never merge without passing tests, CI, and code review.
- Never rewrite or delete a published release tag. Roll back with `git revert` and a new patch release.

## Phase 1: Scaffold the project

Create a small configuration file:

```yaml
project_name: inventory-app
description: A web application that helps shop owners track inventory, receive low-stock alerts, and review stock movements.
tech_stack: [TypeScript, Next.js, PostgreSQL]
team_roles:
  - {role: product, count: 1}
  - {role: architect, count: 1}
  - {role: fullstack, count: 2}
  - {role: qa, count: 1}
  - {role: devops, count: 1}
sprint_length_days: 14
target_platform: both
output_dir: ./inventory-app
```

Generate the project:

```text
/sdlc-agent-template ./inventory-app.yaml --yes
```

Then open the generated directory in Claude Code or Codex.

## Phase 2: Plan the work

Planning should produce the complete review pack before implementation begins:

1. `pm-agent` creates roadmap outcomes and 5W1H requirements.
2. `architect-agent` creates designs and required ADRs.
3. `pm-agent` decomposes approved designs into bounded tasks.
4. `qa-agent` creates test specifications linked to tasks and requirements.
5. `devops-agent` drafts deployment, rollback, monitoring, and operational-readiness plans.
6. `pm-agent` creates the sprint and selects `sync`, `parallel`, or `resync` coordination.
7. `docs-agent` checks consistency and missing links.
8. `sdlc-orchestrator` exports the graph and presents the review summary.

Use the detailed planning prompt in [`PLANNING-GUIDE.md`](./PLANNING-GUIDE.md), or submit this shorter command:

```text
Coordinate all project agents in planning-only mode.
Create the roadmap, 5W1H requirements, designs, necessary ADRs, bounded
tasks, test specifications, deployment plan, operational-readiness plan,
and sprint plan. Keep every artifact proposed, refresh the SDLC graph,
report unresolved questions, and stop for human review. Do not implement.
```

### Planning approval gate

Before approving implementation, verify:

- Every requirement has a measurable outcome and Given/When/Then acceptance criteria.
- Every design implements approved requirements.
- Required design contracts and pre-implementation checks are locked.
- Material design trade-offs are recorded in ADRs.
- Every task identifies its owner, dependencies, implementation surface, tests, and definition of done.
- Tests cover requirement acceptance criteria and important failure modes.
- Deployment, rollback, observability, and operational ownership are explicit.
- The dependency graph has no unexpected dangling links.

Approve only ready artifacts:

```text
Apply my planning feedback. Mark only review-complete artifacts approved.
Keep unresolved artifacts proposed or blocked. Refresh the dependency
graph and show the approved task order. Do not implement yet.
```

## Phase 3: Open the sprint

The sprint plan should contain its goal, committed task IDs, dates, and coordination mode.

Use `sync` when tasks share contracts or files. Use `parallel` only when the design proves the work surfaces are independent. Use `resync` to recover from contract drift or conflicting parallel work.

```text
Open SPRINT-XXXX using the approved tasks. Confirm task owners,
dependencies, points, risks, and coordination mode. Report the planned
execution order and any tasks that cannot start.
```

## Phase 4: Build

For each approved task, the assigned development agent follows this lifecycle:

1. Read the task, linked requirements, design, and ADRs.
2. Confirm the design lock is complete.
3. Claim the task with `task-progress-update <TASK-ID> in_progress`.
4. Create the isolated worktree with `git-workflow start <TASK-ID>`.
5. Implement only the task's approved scope.
6. Run affected tests through `test-runner`.
7. Run `code-reviewer` against the diff.
8. Fix review findings and repeat review until it passes.
9. Commit with `git-workflow commit <TASK-ID> "<type>(<scope>): <subject>"`.
10. Synchronize with `git-workflow sync <TASK-ID>`.
11. Open the pull request with `git-workflow open-pr <TASK-ID>`.

Copy-ready build command:

```text
Implement the approved tasks in SPRINT-XXXX according to their dependency
order and coordination mode. Use one worktree and feature branch per task.
For each task, read its linked requirement, design, and ADRs; implement
only approved scope; run affected tests; run code review; and open a PR
against develop. Do not merge any PR until QA, CI, and review gates pass.
Stop and block the task if the implementation conflicts with the design.
```

### Build gate

A pull request is ready for QA only when:

- The implementation is inside the task worktree.
- The task, requirement, design, ADR, and test IDs are linked in the commit and PR.
- The affected automated tests pass locally.
- The code reviewer records `Review — PASS`.
- Scope changes are returned to planning instead of hidden in the implementation.

## Phase 5: Test and validate

The `qa-agent` validates each PR branch against its linked TEST artifacts.

1. Run the tests specified in `verified_by:`.
2. Run appropriate regression, integration, security, accessibility, and performance checks based on risk.
3. Record the result in each TEST artifact's `last_run` field.
4. Confirm the implementation satisfies the requirement acceptance criteria and task outcome.
5. On failure, block the linked task and enter the bug-fix loop.
6. On success, approve the PR for merge.

```text
Validate all open PRs for SPRINT-XXXX. Run each task's linked TEST
artifacts plus risk-appropriate regression checks. Update last_run with
the actual result. If a test fails, block the task and create a linked
bug task. If all required tests, CI, and acceptance checks pass, report
the PR as ready to merge. Do not hide or waive failures.
```

### Test gate

Merge a feature PR only when:

- CI is green.
- Required TEST artifacts record a passing latest run.
- Requirement acceptance criteria are demonstrated.
- The code review passes.
- High- or critical-risk work has the required additional human approval.

After the gate passes:

```text
Merge the approved PR for TASK-XXXX with git-workflow merge, clean up its
worktree with git-workflow cleanup, record outcome evidence, and update
the task to done. Refresh propagation and the dependency graph.
```

## Phase 6: Bug-fix loop

### Defect found before release

1. `qa-agent` records the failing TEST result.
2. The linked implementation task becomes `blocked`.
3. Create a new TASK tagged `bug` unless the original task is still open and the repair clearly remains inside its approved scope.
4. Link the bug task to the failing TEST, requirement, design, and original task.
5. Record reproduction steps, expected behavior, actual behavior, severity, suspected surface, and regression evidence.
6. Assign an owner and use the normal worktree, review, PR, and test lifecycle.
7. Rerun the failing test and appropriate regression suite.
8. Mark the bug task done only after the TEST artifact records a passing latest run.

```text
Triage the failed test for TASK-XXXX. Record reproducible expected and
actual behavior, severity, risk, and affected requirement/design links.
Block affected work. Create a linked bug task when the repair is separate
work, assign an owner, implement it in its own worktree, add or update the
regression test, run code review, and re-run the affected test suite.
Unblock dependent work only after the latest test result passes.
```

### Production defect

For a production incident:

1. `devops-agent` invokes `incident-responder` and creates an OPS artifact.
2. Record severity, impact, timeline, containment, and affected release tag.
3. Create a linked bug task and regression TEST.
4. For an emergency repair, start a `hotfix/<X.Y.Z>-<slug>` branch from `main`.
5. Implement, review, and test the repair.
6. Merge the hotfix to `main`, tag a new patch version, and back-merge to `develop`.
7. Create a new DEP artifact for the patch deployment.
8. Never move or delete the original release tag.

```text
Handle the production defect as an incident. Create an OPS artifact,
record impact and containment, create a linked bug task and regression
test, and use the hotfix workflow from main. Require review and passing
tests before merging. Tag a new patch release, deploy through deploy-runner,
and back-merge the fix to develop. Preserve all existing release tags.
```

## Phase 7: Prepare the release

When all committed tasks intended for the release are merged into `develop`:

1. Confirm required tasks are `done` and tests have passing latest results.
2. Confirm no unresolved critical defects or risks remain.
3. Select the next SemVer release, normally `vX.Y.0` for a planned release.
4. Run `git-workflow release-start <X.Y.0>`.
5. Allow only stabilization fixes on the release branch.
6. Run the full release test suite and smoke tests.
7. Obtain required human approvals.
8. Run `git-workflow release-finish <X.Y.0>` to merge, tag `main`, and back-merge into `develop`.

```text
Prepare release X.Y.0 from develop. Verify included task IDs, passing
test evidence, risk closure, changelog, rollback readiness, and human
approvals. Start the release branch, accept only stabilization fixes,
run the complete release suite, and stop before release-finish if any
required check fails.
```

### Release gate

- All included tasks and tests are traceable.
- The full release test suite passes.
- No unresolved release-blocking defects remain.
- Rollout, rollback, monitoring, and ownership are ready.
- The release version and included task list are confirmed.

## Phase 8: Deploy

Use `deploy-runner` to create and execute the deployment:

1. Generate the next deployment ID.
2. Create the DEP artifact under `docs/sdlc/07-deployments/`.
3. Record environment, SemVer version, immutable Git tag, release branch, and included task IDs.
4. Execute the approved deployment procedure.
5. Run smoke and health checks.
6. Confirm logs, metrics, traces, and alerts behave as expected.
7. On success, mark the DEP artifact done and propagate `deployed_in:` to tasks.
8. On failure, keep the deployment blocked or in progress and follow the rollback plan.

```text
Deploy release vX.Y.Z to <environment> using deploy-runner. Create the
DEP artifact, verify the release tag and included tasks, execute the
approved rollout, run smoke and health checks, and validate monitoring.
Mark deployment done only after success evidence is recorded. On failure,
stop rollout and execute the documented rollback; do not rewrite history.
```

### Rollback

If rollback is required:

- Use `git revert` for the offending merge; never reset or force-push shared history.
- Do not delete or move the failed release tag.
- Create an OPS artifact describing the event.
- Block affected tasks or requirements when appropriate.
- Cut and deploy a new patch version after the correction passes review and tests.

## Phase 9: Close the sprint and run the retrospective

At sprint end, invoke:

```text
sprint-retrospective SPRINT-XXXX
```

The orchestrator should:

1. Calculate velocity, completion rate, carry-over, risk opened/closed, and work completed per role.
2. Create `docs/sdlc/09-sprints/<SPRINT-ID>-retro.md`.
3. Update `docs/sdlc/09-sprints/_velocity.json`.
4. Capture what went well, what did not, and why.
5. Convert every agreed action item into a real TASK tagged `process-improvement`.
6. Update role growth notes under `docs/sdlc/10-growth/`.
7. Carry unfinished tasks into planning rather than silently marking them done.
8. Refresh the dependency graph and risk review.

```text
Close SPRINT-XXXX. Run the sprint retrospective, calculate delivery and
risk metrics, identify carry-over, capture what went well and what did
not, create process-improvement tasks for agreed actions, update growth
notes, refresh the SDLC graph, and recommend adjustments for the next
sprint. Do not change incomplete tasks to done.
```

## Phase 10: Begin the next loop

Use the retrospective evidence to update the next roadmap, requirements, designs, task estimates, test coverage, coordination mode, and operational controls.

```text
Use the SPRINT-XXXX retrospective, open risks, production evidence, and
carry-over to propose the next sprint. Show changes to priorities,
estimates, dependencies, test strategy, and coordination mode. Keep the
next sprint proposed until human review.
```

## Full-loop orchestration prompt

Use this prompt when you want the orchestrator to manage an already approved sprint through delivery while preserving every gate:

```text
Coordinate the full SDLC loop for SPRINT-XXXX:

1. Verify the roadmap, requirements, designs, ADRs, tasks, tests,
   deployment plan, and sprint are approved and correctly linked.
2. Build approved tasks in dependency order using one worktree and PR
   per task.
3. Run code review, task tests, CI, acceptance validation, and regression
   checks before merge.
4. For failures, block affected tasks and run the documented bug-fix loop.
5. Merge only work that passes all gates.
6. Prepare, approve, tag, and deploy the release through the release and
   deployment workflows.
7. Record operational outcomes and create incident artifacts if needed.
8. Close the sprint with a retrospective, metrics, growth notes, and
   process-improvement tasks.

Never skip a review, test, approval, release, or deployment gate.
Never silently expand scope or rewrite published Git history.
Pause and ask for human review at any high-risk decision, unresolved
contract conflict, failed release gate, or production rollback.
```

## Definition of a completed loop

A lifecycle loop is complete only when:

- Approved scope is linked from roadmap through deployment.
- Implemented tasks have review and passing test evidence.
- Defects are resolved or explicitly carried over with owners.
- The deployed version maps to an immutable Git tag and DEP artifact.
- Operational outcomes are recorded.
- The sprint retrospective and improvement tasks exist.
- The graph and risk review reflect the final state.

