import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../security-only.json', import.meta.url), 'utf8'));
const defaultConfig = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));
const allPackagesRule = config.packageRules.find((rule) =>
  rule.matchPackageNames?.length === 1 && rule.matchPackageNames[0] === '*');
const defaultGoDirective = defaultConfig.packageRules.find((rule) => rule.matchDepTypes?.includes('golang'));
const defaultGoPatch = defaultConfig.packageRules.find((rule) => rule.groupName === 'go toolchain + security');

assert.equal(config.automerge, false, 'security-only root must never automerge');
assert.equal(config.platformAutomerge, false, 'security-only must not request platform automerge');
assert.equal(config.lockFileMaintenance.enabled, false, 'security-only must disable lockfile maintenance');
assert.equal(config.lockFileMaintenance.automerge, false, 'disabled lockfile maintenance must not inherit automerge');
assert.ok(allPackagesRule, 'security-only must include an all-packages rule');
assert.equal(allPackagesRule.enabled, false, 'security-only must disable routine updates');
assert.equal(allPackagesRule.automerge, false, 'routine updates must not inherit automerge');
assert.equal(config.vulnerabilityAlerts.enabled, true, 'security-only must keep vulnerability alerts enabled');
assert.equal(config.vulnerabilityAlerts.automerge, false, 'security fixes must never automerge');
assert.equal(config.vulnerabilityAlerts.groupName, 'security fixes', 'security fixes must share 1 PR per repository');
assert.equal(config.prConcurrentLimit, 1, 'security-only must keep at most 1 open Renovate PR');
assert.deepEqual(config.vulnerabilityAlerts.labels, ['security'], 'security-only fixes must not carry the automerge label the default preset adds');
assert.equal(allPackagesRule.automerge, false, 'the all-packages rule also overrides the default go toolchain automerge');
assert.equal(defaultGoDirective?.rangeStrategy, 'bump', 'the inherited default proposes go directive updates');
assert.equal(defaultGoPatch?.automerge, true, 'the inherited default automerges Go patch releases');
assert.equal(allPackagesRule.enabled, false, 'security-only still disables inherited Go directive updates');


console.log('security-only explicit no-automerge policy passed');