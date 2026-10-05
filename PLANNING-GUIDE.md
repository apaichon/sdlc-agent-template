# Planning-First SDLC Guide

Use this guide to start with a short project description, coordinate the generated sub-agents, and produce a complete SDLC document pack for human review before implementation begins.

## Expected output

The planning workflow creates proposed artifacts in the numbered SDLC folders:

| Folder | Artifact | Owner |
|---|---|---|
| `docs/sdlc/01-roadmap/` | Roadmap outcomes and milestones | `pm-agent` |
| `docs/sdlc/02-requirements/` | 5W1H requirements and acceptance criteria | `pm-agent` |
| `docs/sdlc/03-tasks/` | Bounded implementation tasks and workflows | `pm-agent` |
| `docs/sdlc/04-designs/` | Solution designs and pre-implementation contracts | `architect-agent` |
| `docs/sdlc/05-adrs/` | Architecture decisions and trade-offs | `architect-agent` |
| `docs/sdlc/06-tests/` | Test specifications and acceptance coverage | `qa-agent` |
| `docs/sdlc/07-deployments/` | Proposed deployment and rollback plans | `devops-agent` |
| `docs/sdlc/08-operations/` | Operational-readiness and runbook drafts | `devops-agent` |
| `docs/sdlc/09-sprints/` | Proposed sprint goal and commitment | `pm-agent` |
| `docs/sdlc/10-growth/` | Retrospective growth notes created after delivery | `sdlc-orchestrator` |

All planning artifacts remain at `status: proposed` until a human reviews and approves them.

## 1. Install or update the template

Ensure `sdlc-agent-template` v0.2.0 or later is installed in the skills directory used by Claude Code or Codex. Older versions do not include the numbered folders and 5W1H requirement/task templates.

For an existing Git installation, update it from its installation directory:

```bash
git pull --ff-only
```

## 2. Create a small project configuration

Create a YAML file such as `inventory-app.yaml`:

```yaml
project_name: inventory-app
description: A small web application that helps shop owners track inventory, receive low-stock alerts, and review stock movements.
tech_stack: [TypeScript, Next.js, PostgreSQL]
team_roles:
  - {role: product, count: 1}
  - {role: architect, count: 1}
  - {role: fullstack, count: 1}
  - {role: qa, count: 1}
  - {role: devops, count: 1}
sprint_length_days: 14
target_platform: both
output_dir: ./inventory-app
```

The minimum useful project description should identify:

- The intended users.
- The problem or opportunity.
- The main expected outcomes.
- The preferred technology stack.
- Any important constraints or non-goals.

## 3. Generate the project

Invoke the template with the configuration file:

```text
/sdlc-agent-template ./inventory-app.yaml --yes
```

Without `--yes`, the template shows the generation plan and asks for confirmation.

## 4. Generate the planning documents

Open the generated project in Claude Code or Codex and submit the following orchestration prompt:

```text
Act as the SDLC orchestrator and coordinate the project sub-agents.

PROJECT BRIEF:
A small web application that helps shop owners track inventory,
receive low-stock alerts, and review stock movements.

MODE: PLANNING AND DOCUMENTATION ONLY.

Do not implement code, create implementation branches, run deployments,
or mark anything done. Create a complete SDLC review pack and stop for
human approval.

Coordinate the agents in this order:

1. pm-agent
   - Create ROADMAP documents in docs/sdlc/01-roadmap.
   - Create requirements in docs/sdlc/02-requirements.
   - Complete every requirement's 5W1H canvas, Mermaid graph,
     workflow, measurable outcome, scope, and acceptance criteria.
   - Link each requirement to its roadmap outcome using advances:.

2. architect-agent
   - Create designs in docs/sdlc/04-designs.
   - Create ADRs in docs/sdlc/05-adrs for decisions with meaningful
     alternatives or trade-offs.
   - Link designs to requirements and ADRs.
   - Do not approve incomplete pre-implementation specifications.

3. pm-agent
   - After the designs exist, decompose them into bounded tasks under
     docs/sdlc/03-tasks.
   - Complete each task's 5W1H canvas, execution graph, workflow,
     implementation plan, dependencies, outcome, and definition of done.
   - Create the proposed sprint in docs/sdlc/09-sprints.

4. qa-agent
   - Create test specifications in docs/sdlc/06-tests.
   - Link tests to tasks and requirements.
   - Define setup, steps, expected results, and acceptance coverage.
   - Do not execute tests yet.

5. devops-agent
   - Create a proposed deployment plan in docs/sdlc/07-deployments.
   - Create an operational-readiness or runbook draft in
     docs/sdlc/08-operations.
   - Do not invent an incident and do not perform a deployment.

6. docs-agent
   - Review all documents for missing placeholders, broken references,
     inconsistent outcomes, ambiguous ownership, and missing links.
   - Ensure IDs and dependency relationships are consistent.

7. sdlc-orchestrator
   - Run node scripts/sdlc-graph.js.
   - Verify that the dependency graph has no unexpected dangling links.
   - Produce a review summary containing:
     ID, title, owner, risk, dependencies, expected outcome, and
     recommended approval decision.

Keep every new artifact at status: proposed.
Record reasonable assumptions explicitly.
Collect unresolved decisions under "Questions for review."
Stop after presenting the review summary and wait for my approval.
```

Replace the example project brief with the actual project description. Keep the planning constraints intact so implementation cannot begin accidentally.

## 5. Review and revise

Review the generated Markdown documents, Mermaid diagrams, dependencies, risks, outcomes, and acceptance criteria. Then submit:

```text
Apply my review feedback to the SDLC documents. Do not implement code.
Show the revised dependency graph and list exactly which artifacts are
ready for approval and which remain blocked.
```

Useful review questions include:

- Does each requirement describe Who, What, When, Where, Why, and How?
- Is every expected outcome observable or measurable?
- Does each task trace to an approved requirement and design?
- Are decisions with meaningful alternatives captured in ADRs?
- Do test specifications cover the requirement acceptance criteria?
- Are deployment, rollback, monitoring, and operational ownership clear?
- Are assumptions, risks, dependencies, and non-goals explicit?

## 6. Approve the plan without implementing

When the review pack is satisfactory, submit:

```text
Approve the reviewed roadmap, requirements, designs, ADRs, tasks, tests,
deployment plan, operational-readiness plan, and sprint. Show the
implementation order and wait for my explicit "start implementation"
instruction. Do not implement yet.
```

The agents should update only the reviewed artifacts that are ready. Anything with unresolved questions or dependencies should remain `proposed` or become `blocked`.

## 7. Start implementation explicitly

Implementation begins only after a separate instruction such as:

```text
Start implementation for the approved tasks in SPRINT-XXXX.
Follow the dependency order, task ownership, design locks, Git workflow,
test requirements, and review gates recorded in the SDLC documents.
Stop and report any conflict between the implementation and the approved
plan instead of silently changing scope.
```

## Operational-document note

Before implementation, `08-operations` should contain an operational-readiness or runbook draft. Do not create a fictional incident record. Actual incident or operations-event documents should be created only when the corresponding event occurs.

