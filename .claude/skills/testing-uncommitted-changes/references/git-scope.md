# Establishing scope from the git working tree

The scope of this skill is the **uncommitted diff only**: staged + unstaged + untracked. This
file is the full procedure for turning `git status`/`git diff` into a concrete list of
production files and the exact changed lines within each. Run these from the repo root (or pass
`-C <repo>`).

## 1. Enumerate every uncommitted change

```bash
git status --porcelain          # every change incl. untracked (??) and staged-new (A)
git diff                        # unstaged hunks (working tree vs index)
git diff --staged               # staged hunks (index vs HEAD)
```

Porcelain status codes you care about:

| Code | Meaning | In scope? |
|------|---------|-----------|
| ` M` / `M ` / `MM` | modified (unstaged / staged / both) | yes — the changed hunks |
| `A ` / `AM` | newly added (staged) | yes — whole file is new |
| `??` | untracked (brand-new file, never added) | yes — whole file is new |
| ` D` / `D ` | deleted | no — nothing to test; note it |
| `R ` | renamed | test only if the body also changed |

To see the body of an untracked file (it won't show in `git diff`):

```bash
git diff --no-index /dev/null <path/to/new/file.tsx>
```

## 2. Filter to testable production source

Keep only files that are **production source under `ui.frontend/src`**. Drop:

- `ui.frontend/src/tests/**`, `*.spec.*`, `*.test.*` — these are the tests, not the SUT.
- Build/generated output (`ui.frontend/build/**`, `target/**`, `coverage/**`, `*.chunk.js`).
- Config, styles-only changes (`*.css`/`*.scss` with no logic), `*.md`, `*.json` fixtures.
- Anything outside `ui.frontend/src` (Java under `core/`, `ui.apps/`, etc. — out of scope).

Type-only diffs (a changed `interface`/`type`/enum with no runtime branch) are also out of
scope per `test-rules.md` "What NOT to Test" — note them and move on.

## 3. Capture the exact changed hunks per file

For each surviving file, record the `+` lines and their line ranges from the diff. Only those
lines — plus a brand-new file's entire body — are in scope. A changed branch that is *reachable*
only through an unchanged sibling guard means you read the guard to reach the branch, but you
still assert only the changed behavior, not the guard's.

Useful narrowing commands:

```bash
git diff -- <path>                          # just this file's unstaged hunks
git diff --staged -- <path>                 # just this file's staged hunks
git diff --unified=0 -- <path>              # tight hunks, no surrounding context
git diff --stat                             # quick per-file added/removed line counts
```

## 4. Three-adapter reminder (API data methods)

If a changed file is an API data method, the repo's `AGENTS.md` "Pluggable API Adapter" rule
means the same logical method exists in `ALMCustomHooks`, `CommerceCustomHooks`, and
`ESCustomHooks`. The diff may only touch one adapter — cover only the adapter(s) the diff
actually changed. Do **not** expand to the other adapters unless they are also in the diff (that
would be scope creep).

## Output of this step

A concrete work list: one entry per in-scope production file, each with its changed-hunk line
ranges (or "new file — whole body"). That list drives the per-file loop in the main workflow.
