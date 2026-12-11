import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));
const rule = (group) => config.packageRules.filter((r) => r.groupName === group);

assert.equal(config.dependencyDashboard, true, 'dashboard must be on');
assert.equal(config.platformAutomerge, true, 'routine updates use platform automerge');
assert.ok(rule('non-major dependencies').every((r) => r.automerge === true), 'non-major group automerges');
for (const group of ['runtimes and major updates', 'trigger.dev']) {
  assert.ok(rule(group).length > 0, `${group} rule exists`);
  assert.ok(rule(group).every((r) => r.automerge === false), `${group} never automerges`);
}
const runtimes = rule('runtimes and major updates').flatMap((r) => r.matchDepNames ?? []);
for (const name of ['node', 'python', 'bun', 'uv', 'ansible', 'docker']) {
  assert.ok(runtimes.includes(name), `${name} is in the runtime group`);
}
assert.ok(rule('runtimes and major updates').some((r) => r.matchUpdateTypes?.includes('major')), 'majors are in the runtime group');
assert.ok(rule('trigger.dev').some((r) => r.matchDepNames?.includes('trigger.dev')), 'trigger.dev CLI is grouped with the SDK');
assert.ok(rule('runtimes and major updates').every((r) => r.group?.branchTopic === 'runtimes-major'), 'majors and runtime minors share 1 branch, not a separate major- branch');
assert.equal(config.vulnerabilityAlerts.enabled, true, 'vulnerability alerts stay on');
console.log('default policy passed');
