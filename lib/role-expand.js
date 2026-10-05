// Expand a role template file path to one path per role × count.
// __ROLE__ preserves the historical "<role>-dev-agent" convention.
// __AGENT_STEM__ allows specialist names such as ux-ui-agent and fullstack-agent.

const TOKEN = '__ROLE__';
const AGENT_STEM_TOKEN = '__AGENT_STEM__';

export function expandRoleFile(templatePath, devRoles) {
  if (!templatePath.includes(TOKEN) && !templatePath.includes(AGENT_STEM_TOKEN)) {
    return [{ path: templatePath, role: null, index: 1, suffix: '' }];
  }
  const out = [];
  for (const { role, count } of devRoles) {
    const expandedPath = templatePath
      .replaceAll(TOKEN, role)
      .replaceAll(AGENT_STEM_TOKEN, agentStem(role));
    if (count === 1) {
      out.push({
        path: expandedPath,
        role,
        index: 1,
        suffix: ''
      });
    } else {
      for (let i = 1; i <= count; i++) {
        const base = expandedPath;
        // insert "-i" before the extension
        const dot = base.lastIndexOf('.');
        const withSuffix = dot >= 0 ? `${base.slice(0, dot)}-${i}${base.slice(dot)}` : `${base}-${i}`;
        out.push({ path: withSuffix, role, index: i, suffix: `-${i}` });
      }
    }
  }
  return out;
}

export function agentStem(role) {
  if (role === 'ux-ui') return 'ux-ui-agent';
  if (role === 'fullstack') return 'fullstack-agent';
  return `${role}-dev-agent`;
}
