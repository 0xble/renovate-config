import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));
const rule = (group) => config.packageRules.filter((r) => r.groupName === group);

assert.equal(config.dependencyDashboard, true, 'dashboard must be on');
assert.equal(config.internalChecksFilter, 'strict', 'Renovate creates no branch until the release-age check passes');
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
assert.equal(config.vulnerabilityAlerts.automerge, true, 'security fixes automerge through the repository queue');
assert.deepEqual(config.vulnerabilityAlerts.labels, ['renovate/automerge', 'security'], 'security fixes carry the automerge and security labels');
const goDirective = config.packageRules.find((r) => r.matchDepTypes?.includes('golang'));
assert.ok(goDirective, 'go directive rule exists');
assert.deepEqual(goDirective.matchManagers, ['gomod'], 'go directive rule is scoped to go.mod');
assert.deepEqual(goDirective.matchDepNames, ['go'], 'go directive rule matches only the go directive');
assert.deepEqual(goDirective.matchDepTypes, ['golang'], 'go directive rule excludes the exact toolchain directive');
assert.equal(goDirective.rangeStrategy, 'bump', 'go directive updates are proposed');
assert.equal(goDirective.matchUpdateTypes, undefined, 'go directive rule applies before an update type exists');
const goSeparate = config.packageRules.find((r) => r.separateMinorPatch === true);
assert.deepEqual(goSeparate?.matchDatasources, ['golang-version'], 'Go patches are proposed separately from a newer Go minor');
assert.equal(goSeparate.matchUpdateTypes, undefined, 'separate-patch rule applies before an update type exists');
const [go] = rule('go toolchain + security');
assert.ok(go, 'go toolchain rule exists');
assert.deepEqual(go.matchDatasources, ['golang-version'], 'go rule matches the Go toolchain datasource');
assert.deepEqual(go.matchManagers, ['gomod', 'mise', 'github-actions'], 'go rule matches the toolchain pin managers');
assert.deepEqual(go.matchUpdateTypes, ['patch'], 'only Go patch releases automerge; minor and major stay weekly');
assert.deepEqual(go.schedule, ['at any time'], 'go patches skip the weekly window');
assert.equal(go.minimumReleaseAge, null, 'go patches skip the release hold');
assert.equal(go.automerge, true, 'go patches automerge');
assert.ok(go.labels.includes('renovate/automerge'), 'go patches carry the automerge label');
assert.ok(config.packageRules.indexOf(config.packageRules.find((r) => r.groupName === 'go toolchain + security')) > config.packageRules.findIndex((r) => r.groupName === 'non-major dependencies'), 'go rule follows the non-major rule so it wins');
const goNonPatch = config.packageRules.find((r) => r.matchDatasources?.includes('golang-version') && r.matchUpdateTypes?.includes('minor'));
assert.ok(goNonPatch, 'go minor and major updates have their own rule');
assert.deepEqual(goNonPatch.matchUpdateTypes, ['minor', 'major'], 'go non-patch rule covers minor and major');
assert.equal(goNonPatch.groupName, 'runtimes and major updates', 'go minor and major join the runtime group');
assert.equal(goNonPatch.automerge, false, 'go minor and major never automerge');
assert.equal(goNonPatch.group?.branchTopic, 'runtimes-major', 'go minor and major share the runtime branch');
assert.ok(config.packageRules.indexOf(goNonPatch) < config.packageRules.indexOf(config.packageRules.find((r) => r.groupName === 'go toolchain + security')), 'go patch rule comes last so patches win');
assert.ok(config.postUpdateOptions?.includes('gomodTidy'), 'Go module updates, security fixes included, run go mod tidy so go.sum passes the tidy check');
console.log('default policy passed');
