#!/usr/bin/env node
/**
 * validate-audit.mjs — empirically validate a test-effectiveness audit.
 *
 * For each "claim" (a mutation the audit predicted the suite would/wouldn't catch),
 * this applies the mutation to the source, runs the scoped tests, restores the file,
 * and compares the real outcome to the audit's prediction. It then reports an
 * agreement rate — a measured confidence score for that slice of the audit.
 *
 * SAFETY: the source file is edited only in-memory-backed bursts. The original is
 * held in memory AND written to a sibling `<file>.auditbak` before mutating, and is
 * always restored in a finally block and on SIGINT. It never leaves a file mutated
 * on a normal exit. Still: commit or stash your work before running, as a backstop.
 *
 * Usage:
 *   node validate-audit.mjs claims.json
 *   node validate-audit.mjs claims.json --runs 1        # repeats per claim (flaky guard)
 */

import { readFileSync, writeFileSync, existsSync, rmSync, copyFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';

const args = process.argv.slice(2);
const configPath = args.find((a) => !a.startsWith('--'));
const runsFlag = args.indexOf('--runs');
const RUNS = runsFlag !== -1 ? Math.max(1, parseInt(args[runsFlag + 1], 10) || 1) : 1;

if (!configPath) {
  console.error('Usage: node validate-audit.mjs <claims.json> [--runs N]');
  process.exit(2);
}

const cfg = JSON.parse(readFileSync(resolve(configPath), 'utf8'));
const BASE_CMD = cfg.testCommand || 'npx jest --silent';
const claims = cfg.claims || [];

// Track any file we've backed up so SIGINT can restore everything.
const activeBackups = new Map(); // absPath -> originalContent

function restore(absPath) {
  if (activeBackups.has(absPath)) {
    writeFileSync(absPath, activeBackups.get(absPath), 'utf8');
    activeBackups.delete(absPath);
  }
  const bak = absPath + '.auditbak';
  if (existsSync(bak)) rmSync(bak);
}
function restoreAll() {
  for (const p of [...activeBackups.keys()]) restore(p);
}
process.on('SIGINT', () => {
  console.error('\nInterrupted — restoring source files...');
  restoreAll();
  process.exit(130);
});

/** Run the (optionally scoped) test command. Returns {passed, ms}. */
function runTests(claim) {
  let cmd = BASE_CMD;
  if (claim.testPathPattern) cmd += ` ${JSON.stringify(claim.testPathPattern)}`;
  if (claim.testNameFilter) cmd += ` -t ${JSON.stringify(claim.testNameFilter)}`;
  const started = Date.now();
  try {
    execSync(cmd, { stdio: 'ignore', timeout: (claim.timeoutSec || 300) * 1000 });
    return { passed: true, ms: Date.now() - started };
  } catch {
    return { passed: false, ms: Date.now() - started };
  }
}

/** Apply find->replace exactly once. Returns true on success, false if not uniquely found. */
function applyMutation(absPath, find, replace) {
  const original = readFileSync(absPath, 'utf8');
  const idx = original.indexOf(find);
  if (idx === -1) return { ok: false, reason: 'find-string not present' };
  if (original.indexOf(find, idx + find.length) !== -1)
    return { ok: false, reason: 'find-string appears more than once (make it unique)' };
  // back up
  activeBackups.set(absPath, original);
  copyFileSync(absPath, absPath + '.auditbak');
  writeFileSync(absPath, original.slice(0, idx) + replace + original.slice(idx + find.length), 'utf8');
  return { ok: true };
}

const results = [];
const baselineCache = new Map(); // scopeKey -> passed

function scopeKey(c) {
  return `${c.testPathPattern || ''}::${c.testNameFilter || ''}`;
}

console.log(`\nValidating ${claims.length} claim(s) against: ${BASE_CMD}\n`);

for (const claim of claims) {
  const absPath = resolve(claim.file);
  const label = claim.id || `${claim.file}: ${claim.find?.slice(0, 30)}`;

  if (!existsSync(absPath)) {
    results.push({ label, status: 'SKIP', note: 'file not found' });
    continue;
  }

  // 1. Baseline: the scoped tests must be green BEFORE mutating, or "survives" is meaningless.
  const key = scopeKey(claim);
  if (!baselineCache.has(key)) {
    const base = runTests(claim);
    baselineCache.set(key, base.passed);
  }
  if (!baselineCache.get(key)) {
    results.push({ label, status: 'SKIP', note: 'baseline tests already failing for this scope' });
    continue;
  }

  // 2. Mutate, run, restore.
  const applied = applyMutation(absPath, claim.find, claim.replace);
  if (!applied.ok) {
    results.push({ label, status: 'SKIP', note: applied.reason });
    continue;
  }

  let survivedRuns = 0;
  try {
    for (let i = 0; i < RUNS; i++) {
      const r = runTests(claim);
      if (r.passed) survivedRuns++; // tests still pass => mutation SURVIVED (not caught)
    }
  } finally {
    restore(absPath);
  }

  // Mutation "survives" if the tests still passed on every run.
  const survived = survivedRuns === RUNS;
  const flakyUnderMutation = survivedRuns > 0 && survivedRuns < RUNS;
  const predictedSurvive = claim.predictSurvives === true;
  const agree = survived === predictedSurvive;

  results.push({
    label,
    status: agree ? 'AGREE' : 'DISAGREE',
    predicted: predictedSurvive ? 'survives (unprotected)' : 'killed (protected)',
    actual: survived ? 'survived' : 'killed',
    flaky: flakyUnderMutation ? `${survivedRuns}/${RUNS} survived` : '',
    auditVerdict: claim.auditVerdict || '',
  });
}

restoreAll(); // belt and suspenders

// ---- Report ----
const evaluated = results.filter((r) => r.status === 'AGREE' || r.status === 'DISAGREE');
const agrees = results.filter((r) => r.status === 'AGREE').length;
const rate = evaluated.length ? Math.round((agrees / evaluated.length) * 100) : 0;

// False negative = audit claimed PROTECTED (predictSurvives false) but mutation SURVIVED.
//   -> the dangerous kind: the audit over-credited protection that isn't real.
// False positive = audit claimed UNPROTECTED (predictSurvives true) but mutation was KILLED.
//   -> the audit was over-pessimistic; a test did catch it.
const falseNeg = results.filter((r) => r.status === 'DISAGREE' && r.actual === 'survived').length;
const falsePos = results.filter((r) => r.status === 'DISAGREE' && r.actual === 'killed').length;

console.log('Claim                                             Predicted            Actual     Result');
console.log('-'.repeat(92));
for (const r of results) {
  const lab = (r.label || '').padEnd(48).slice(0, 48);
  if (r.status === 'SKIP') {
    console.log(`${lab} ${'—'.padEnd(20)} ${'—'.padEnd(10)} SKIP (${r.note})`);
  } else {
    const flaky = r.flaky ? `  [flaky: ${r.flaky}]` : '';
    console.log(`${lab} ${r.predicted.padEnd(20)} ${r.actual.padEnd(10)} ${r.status}${flaky}`);
  }
}
console.log('-'.repeat(92));
console.log(`\nEvaluated: ${evaluated.length}   Skipped: ${results.length - evaluated.length}`);
console.log(`Agreement (confidence for this slice): ${agrees}/${evaluated.length} = ${rate}%`);
console.log(`Disagreements: ${falseNeg} false-negative (audit over-credited protection)` +
            `, ${falsePos} false-positive (audit under-credited).`);
if (falseNeg > 0)
  console.log(`\n⚠  ${falseNeg} branch(es) the audit called protected were NOT caught when mutated — ` +
              `those are the audit's most costly errors; inspect them first.`);
console.log('');
process.exit(0);
