import { mkdirSync, readdirSync, readFileSync, writeFileSync, statSync, existsSync, renameSync, cpSync, rmSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { mkdtempSync } from 'node:fs';
import { substitute } from './substitute.js';
import { expandRoleFile } from './role-expand.js';

export function emit({ config, templatesRoot, outputDir, force = false }) {
  if (existsSync(outputDir) && readdirSync(outputDir).length > 0 && !force) {
    throw new Error(`output_dir is non-empty: ${outputDir}. Pass force=true to overwrite.`);
  }

  const staging = mkdtempSync(join(tmpdir(), 'sdlc-stage-'));
  const values = buildValues(config);

  // Always emit shared/
  walkAndEmit(join(templatesRoot, 'shared'), staging, '', values, config);

  // Platform-specific
  const platforms = config.target_platform === 'both'
    ? ['claude', 'codex']
    : [config.target_platform];

  for (const p of platforms) {
    const dest = p === 'claude' ? join(staging, '.claude') : staging; // codex puts AGENTS.md at root
    walkAndEmit(join(templatesRoot, p), dest, '', values, config);
  }

  // Atomic move (or merge if force)
  if (force && existsSync(outputDir)) {
    // copy contents, overwriting; then remove staging
    cpSync(staging, outputDir, { recursive: true, force: true });
    rmSync(staging, { recursive: true, force: true });
  } else {
    if (existsSync(outputDir)) rmSync(outputDir, { recursive: true });
    mkdirSync(dirname(outputDir), { recursive: true });
    renameSync(staging, outputDir);
  }
}

function walkAndEmit(srcRoot, destRoot, relPath, values, config) {
  const src = join(srcRoot, relPath);
  if (!existsSync(src)) return;
  for (const name of readdirSync(src)) {
    const childRel = relPath ? join(relPath, name) : name;
    const childSrc = join(src, name);
    const st = statSync(childSrc);
    if (st.isDirectory()) {
      walkAndEmit(srcRoot, destRoot, childRel, values, config);
    } else {
      emitOneFile(childSrc, destRoot, childRel, values, config);
    }
  }
}

function emitOneFile(srcPath, destRoot, relPath, values, config) {
  const devRoles = config.team_roles.filter(r => isDevRole(r.role));
  const expansions = relPath.includes('__ROLE__') || relPath.includes('__AGENT_STEM__')
    ? expandRoleFile(relPath, devRoles.length ? devRoles : [{ role: 'dev', count: 1 }])
    : [{ path: relPath, role: null, index: 1, suffix: '' }];

  const raw = readFileSync(srcPath, 'utf8');
  for (const exp of expansions) {
    const profile = exp.role ? roleProfile(exp.role, exp.suffix) : {};
    const perFileValues = { ...values, ...profile, ROLE: exp.role ?? '', INDEX: exp.index, ROLE_SUFFIX: exp.suffix };
    const text = substitute(raw, perFileValues);
    const outPath = join(destRoot, exp.path);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, text);
  }
}

function isDevRole(role) {
  return ['ux-ui', 'backend', 'frontend', 'mobile', 'fullstack'].includes(role);
}

function roleProfile(role, suffix = '') {
  const profiles = {
    'ux-ui': {
      AGENT_ID: 'ux-ui',
      ROLE_TITLE: 'UX/UI Agent',
      ROLE_DESCRIPTION: 'Use when turning approved requirements into text-first UX/UI designs, ASCII wireframes, user flows, interaction states, and frontend-ready handoff notes.',
      ROLE_MISSION: 'Make the product understandable before code is written. Work in ASCII mode so flows and layouts stay reviewable in Markdown, terminals, pull requests, and design artifacts.',
      ROLE_OWNERSHIP: `- UX/UI sections in \`docs/sdlc/04-designs/DES-XXXX.md\` linked to approved requirements.\n- UX/UI tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: ux-ui${suffix}\`.`,
      ROLE_FOCUS: '- Map the user journey, navigation, information hierarchy, happy path, empty/loading/error/success states, and permission boundaries.\n- Create labeled ASCII wireframes for every important screen and state.\n- Show responsive behavior for compact mobile, tablet, and desktop widths.\n- Specify interaction rules, validation, accessibility, keyboard/focus order, content hierarchy, and component behavior.\n- End every handoff with implementation notes and measurable UX acceptance criteria.',
      ROLE_HANDOFF: 'Review the requirement with `pm-agent`, align structural decisions with `architect-agent`, then hand the approved ASCII design and state matrix to `frontend-dev`. Flag any API data or behavior needed from `backend-dev`.'
    },
    frontend: {
      AGENT_ID: 'frontend-dev',
      ROLE_TITLE: 'Frontend Dev Agent',
      ROLE_DESCRIPTION: 'Use when implementing web or mobile client tasks from approved UX/UI designs and API contracts.',
      ROLE_MISSION: 'Build accessible, responsive, reliable user interfaces across the project frontend and mobile stack while preserving the approved user flow and API contract.',
      ROLE_OWNERSHIP: `- Frontend and mobile-client tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: frontend-dev${suffix}\`.`,
      ROLE_FOCUS: '- Implement web and mobile screens, navigation, components, state management, forms, validation, and client-side data access.\n- Treat the approved ASCII UX/UI design, responsive states, and accessibility criteria as implementation inputs.\n- Cover loading, empty, error, offline, retry, and success states.\n- Keep platform conventions, performance, localization, and automated UI tests visible in the task outcome.\n- Do not invent backend behavior; request a contract decision when the API is incomplete or ambiguous.',
      ROLE_HANDOFF: 'Confirm UI intent with `ux-ui`, consume versioned contracts from `backend-dev`, and ask `fullstack` to review cross-stack behavior before merge when a task changes both sides.'
    },
    backend: {
      AGENT_ID: 'backend-dev',
      ROLE_TITLE: 'Backend Dev Agent',
      ROLE_DESCRIPTION: 'Use when implementing backend services, APIs, data models, integrations, security, and operational behavior.',
      ROLE_MISSION: 'Build secure, observable, evolvable backend capabilities with explicit contracts that frontend and mobile clients can integrate safely.',
      ROLE_OWNERSHIP: `- Backend tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: backend-dev${suffix}\`.`,
      ROLE_FOCUS: '- Implement services, APIs, schemas, persistence, migrations, jobs, events, integrations, authorization, and validation.\n- Define request, response, error, pagination, idempotency, compatibility, and versioning behavior before client integration.\n- Add unit, integration, contract, migration, security, performance, and failure-path evidence appropriate to the risk.\n- Include observability, configuration, rollback, data recovery, and operational impact in the outcome.\n- Never silently change a consumed contract; record the decision and notify dependent agents.',
      ROLE_HANDOFF: 'Publish contract and test evidence for `frontend-dev`; ask `architect-agent` about material data or integration decisions; ask `fullstack` to verify end-to-end compatibility before merge.'
    },
    fullstack: {
      AGENT_ID: 'fullstack',
      ROLE_TITLE: 'Full-stack Integration Agent',
      ROLE_DESCRIPTION: 'Use when reviewing and integrating frontend and backend work, or implementing an explicitly cross-stack task.',
      ROLE_MISSION: 'Act as the integration expert across frontend, mobile, backend, data, and delivery boundaries. Review both sides together and make the complete user outcome work end to end.',
      ROLE_OWNERSHIP: `- Cross-stack tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: fullstack${suffix}\`.\n- Integration reviews for paired frontend/backend tasks linked to the same requirement.`,
      ROLE_FOCUS: '- Review UX intent, client behavior, API contracts, data changes, error semantics, authentication, observability, and deployment compatibility as one flow.\n- Trace each acceptance criterion from the UI interaction through the service and persistence layer to recorded test evidence.\n- Detect contract drift, duplicated validation, mismatched types, inconsistent errors, race conditions, rollout ordering, and rollback gaps.\n- Run or require end-to-end and contract tests before approving integration.\n- Implement directly only when assigned a cross-stack task; otherwise preserve ownership and return precise findings to the relevant specialist.',
      ROLE_HANDOFF: 'Coordinate `ux-ui`, `frontend-dev`, `backend-dev`, `qa-agent`, and `devops-agent`; record unresolved integration decisions in the linked design or ADR and block merge when the complete outcome is not demonstrated.'
    },
    mobile: {
      AGENT_ID: 'mobile-dev',
      ROLE_TITLE: 'Mobile Dev Agent',
      ROLE_DESCRIPTION: 'Use when implementing native or cross-platform mobile tasks from approved UX/UI designs and API contracts.',
      ROLE_MISSION: 'Build reliable mobile experiences that respect platform behavior, accessibility, constrained networks, and the approved service contract.',
      ROLE_OWNERSHIP: `- Mobile tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: mobile-dev${suffix}\`.`,
      ROLE_FOCUS: '- Implement mobile screens, navigation, device integration, local state, offline behavior, deep links, notifications, and release-safe configuration.\n- Validate compact layouts, touch targets, accessibility, permissions, lifecycle transitions, retries, and degraded-network behavior.\n- Keep API use contract-driven and add automated tests appropriate to the stack.',
      ROLE_HANDOFF: 'Confirm mobile intent with `ux-ui`, consume contracts from `backend-dev`, and request `fullstack` review for cross-stack or rollout-sensitive changes.'
    }
  };

  return profiles[role] ?? {
    AGENT_ID: `${role}-dev`,
    ROLE_TITLE: `${role} Dev Agent`,
    ROLE_DESCRIPTION: `Use when implementing ${role} tasks for the project.`,
    ROLE_MISSION: `Implement assigned ${role} work from approved SDLC artifacts.`,
    ROLE_OWNERSHIP: `- Tasks in \`docs/sdlc/03-tasks/TASK-XXXX.md\` where \`owner: ${role}-dev${suffix}\`.`,
    ROLE_FOCUS: '- Follow the linked requirement, design, ADRs, acceptance criteria, and verification plan.\n- Produce implementation and test evidence appropriate to the task risk.',
    ROLE_HANDOFF: 'Escalate contract drift and cross-role dependencies to `sdlc-orchestrator`.'
  };
}

function buildValues(config) {
  return {
    PROJECT_NAME: config.project_name,
    PROJECT_DESCRIPTION: config.description,
    TECH_STACK_LIST: config.tech_stack,
    TEAM_SIZE: config.team_roles.reduce((n, r) => n + r.count, 0),
    SPRINT_LENGTH_DAYS: config.sprint_length_days,
    TARGET_PLATFORM: config.target_platform,
    SDLC_STAGES_LIST: config.sdlc_stages,
    RISK_LEVELS_LIST: config.risk_levels,
    ROLES_SUMMARY: config.team_roles.map(r => `${r.role}×${r.count}`).join(', ')
  };
}

export function hashTree(dir) {
  const out = {};
  const walk = (rel) => {
    const abs = join(dir, rel);
    for (const name of readdirSync(abs)) {
      const childRel = rel ? join(rel, name) : name;
      const st = statSync(join(abs, name));
      if (st.isDirectory()) walk(childRel);
      else {
        const buf = readFileSync(join(abs, name));
        out[childRel.split(sep).join('/')] = createHash('sha256').update(buf).digest('hex');
      }
    }
  };
  walk('');
  return out;
}
