import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emit } from '../lib/emit.js';
import { validateConfig, loadConfigFile } from '../lib/validate-config.js';

const SKILL_DIR = dirname(dirname(fileURLToPath(import.meta.url)));
const EXAMPLE = join(SKILL_DIR, 'examples/webapp-team-of-5/config.yaml');

test('end-to-end: example config generates a complete project tree', () => {
  const raw = loadConfigFile(EXAMPLE);
  const { ok, config, errors } = validateConfig(raw);
  if (!ok) throw new Error('config invalid: ' + errors.join(', '));

  const outDir = mkdtempSync(join(tmpdir(), 'e2e-')) + '/proj';
  emit({
    config: { ...config, output_dir: outDir },
    templatesRoot: join(SKILL_DIR, 'templates'),
    outputDir: outDir
  });

  // Shared
  assert.ok(existsSync(join(outDir, 'README.md')));
  assert.ok(existsSync(join(outDir, 'CONVENTIONS.md')));
  assert.ok(existsSync(join(outDir, '.gitignore')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/_templates/roadmap.md')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/_templates/requirement.md')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/01-roadmap/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/02-requirements/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/03-tasks/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/04-designs/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/05-adrs/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/06-tests/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/07-deployments/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/08-operations/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/09-sprints/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'docs/sdlc/10-growth/.gitkeep')));
  assert.ok(existsSync(join(outDir, 'scripts/sdlc-graph.js')));
  assert.ok(existsSync(join(outDir, 'scripts/sdlc-propagate.js')));
  assert.ok(existsSync(join(outDir, 'scripts/next-id.js')));

  // Claude
  assert.ok(existsSync(join(outDir, '.claude/agents/pm-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/architect-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/backend-dev-agent-1.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/backend-dev-agent-2.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/frontend-dev-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/qa-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/devops-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/docs-agent.md')));
  assert.ok(existsSync(join(outDir, '.claude/agents/sdlc-orchestrator.md')));
  assert.ok(existsSync(join(outDir, '.claude/skills/sprint-retrospective/SKILL.md')));
  assert.ok(existsSync(join(outDir, '.claude/skills/roadmap-author/SKILL.md')));
  assert.ok(existsSync(join(outDir, '.claude/skills/task-author/SKILL.md')));
  assert.ok(existsSync(join(outDir, '.claude/skills/task-progress-update/SKILL.md')));
  assert.ok(existsSync(join(outDir, '.claude/hooks/sdlc-propagate.sh')));
  assert.ok(existsSync(join(outDir, '.claude/settings.snippet.json')));

  // Codex
  assert.ok(existsSync(join(outDir, 'AGENTS.md')));
  assert.ok(existsSync(join(outDir, 'agents/pm-agent.md')));
  assert.ok(existsSync(join(outDir, 'agents/backend-dev-agent-1.md')));

  // Placeholders were substituted
  const readme = readFileSync(join(outDir, 'README.md'), 'utf8');
  assert.match(readme, /chore-tracker/);
  assert.match(readme, /TypeScript, Next.js, Postgres, Vercel/);
  assert.match(readme, /total: 5/);

  // Agent placeholders substituted
  const pm = readFileSync(join(outDir, '.claude/agents/pm-agent.md'), 'utf8');
  assert.match(pm, /PM Agent — chore-tracker/);

  const requirement = readFileSync(join(outDir, 'docs/sdlc/_templates/requirement.md'), 'utf8');
  assert.match(requirement, /## 5W1H canvas/);
  assert.match(requirement, /## Requirement workflow/);
  assert.match(requirement, /## Outcome/);

  const task = readFileSync(join(outDir, 'docs/sdlc/_templates/task.md'), 'utf8');
  assert.match(task, /## 5W1H execution canvas/);
  assert.match(task, /## Execution workflow/);
  assert.match(task, /## Outcome/);
});
