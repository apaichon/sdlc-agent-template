import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const SKILL_DIR = dirname(dirname(fileURLToPath(import.meta.url)));
const SCRIPT = join(SKILL_DIR, 'templates/shared/scripts/next-id.js');

function nextId(project, type) {
  return execFileSync('node', [SCRIPT, type], { cwd: project, encoding: 'utf8' }).trim();
}

test('next-id scans the numbered roadmap, requirement, and task directories', () => {
  const project = mkdtempSync(join(tmpdir(), 'next-id-'));
  const roadmap = join(project, 'docs/sdlc/01-roadmap');
  const requirements = join(project, 'docs/sdlc/02-requirements');
  const tasks = join(project, 'docs/sdlc/03-tasks');
  mkdirSync(roadmap, { recursive: true });
  mkdirSync(requirements, { recursive: true });
  mkdirSync(tasks, { recursive: true });
  writeFileSync(join(roadmap, 'ROADMAP-0002-outcome.md'), '');
  writeFileSync(join(requirements, 'REQ-0012-capability.md'), '');
  writeFileSync(join(tasks, 'TASK-0041-work.md'), '');

  assert.equal(nextId(project, 'roadmap'), 'ROADMAP-0003');
  assert.equal(nextId(project, 'requirement'), 'REQ-0013');
  assert.equal(nextId(project, 'task'), 'TASK-0042');
});
