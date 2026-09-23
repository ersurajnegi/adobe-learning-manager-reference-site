# Proving a new test with the mutation harness

A new test only counts once you've shown it turns **red** on a realistic bug in the changed line
and **green** again on the real code. The suite was already passing before you added the test, so
"tests pass" proves nothing on its own. This file is the full proof procedure and the exact
`claims-*.json` shape to use.

Harness: `ui.frontend/src/Validate_audit/validate-audit.mjs` (see its `HANDOFF.md` and
`VALIDATION.md`). It backs up the file, applies your `find`→`replace` mutation, runs the scoped
tests, restores the file in a `finally` (and on Ctrl-C), and reports whether each mutant was
`killed` or `survived`.

## The claim shape (for NEW tests)

Write (or append to) `ui.frontend/src/Validate_audit/claims-<feature>.json`. One claim per
changed branch. Because you are proving a *new* test protects the branch, every claim uses
`predictSurvives: false` — the harness must report the mutant **killed** (a test failed).

```jsonc
{
  "testCommand": "npx jest --silent",
  "claims": [
    {
      "id": "trainingcard-locked-badge",
      "file": "ui.frontend/src/almLib/components/TrainingCard/TrainingCard.tsx",
      "find": "isLocked ? <LockBadge /> : null",
      "replace": "isLocked ? null : null",
      "auditVerdict": "NEW",
      "predictSurvives": false,
      "testPathPattern": "tests/.*TrainingCard"
    }
  ]
}
```

Field rules:

- `file` — path **relative to `ui.frontend/`** (that is the harness's working dir). Getting this
  wrong makes the claim SKIP with "file not found".
- `find` — an **exact, unique** substring of the changed line. The harness refuses ambiguous
  matches, so it can't mutate the wrong place. Prefer the same realistic change you named when
  branch-mapping (flip a conditional, shift a boundary `>`→`>=`, swap `&&`↔`||` / `===`↔`!==`,
  drop a side effect, alter a return).
- `replace` — the mutated line. It must compile (keep it type-valid) but break the behavior the
  new test asserts.
- `predictSurvives: false` — you predict a test will catch it. `killed` = success.
- `testPathPattern` — scope to just this spec so runs are fast.

## Running it

```bash
cd ui.frontend
node src/Validate_audit/validate-audit.mjs src/Validate_audit/claims-<feature>.json
node src/Validate_audit/validate-audit.mjs src/Validate_audit/claims-<feature>.json --runs 5
```

Always run **from `ui.frontend/`** — running it from inside `Validate_audit/` makes every claim
SKIP with "file not found", because the claim `file` paths are relative to `ui.frontend/`.

## Reading the result

- `killed` on your `predictSurvives:false` claim → the new test caught the realistic bug. The
  branch is genuinely protected. This is the outcome you want.
- `survived` → your assertion isn't reaching the real behavior. **Fix the test, not the
  mutation** — never loosen `find`/`replace` to make it pass. Go back and strengthen the
  assertion, then re-run.
- `SKIP` → usually the scoped tests were already red at baseline, or `find` wasn't uniquely
  present, or `file` was wrong. Fix the claim and rerun.
- `[flaky]` (with `--runs`) → the covering test is nondeterministic; fix the flakiness (fake
  timers, missing `await`, shared mock state) before trusting the proof.

## Manual loop (trivial pure utils, no harness needed)

For a small pure function where wiring a claim is overkill, hand-apply the same loop and never
leave the file mutated:

1. Confirm the scoped spec is green at baseline.
2. Apply the realistic change to the source line.
3. Run the scoped spec — your new test **must fail**.
4. Revert the change.
5. Run again — **must pass**.
