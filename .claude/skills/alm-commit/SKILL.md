---
name: alm-commit
description: >
  Use when committing changes in the adobe-learning-manager-components (ALM) repo.
  Triggers on "commit", "commit changes", "alm-commit", "/alm-commit", or any request to
  commit while working in the ALM project. Enforces prettier + build checks before commit
  and formats messages as JIRA:TICKET - Message.
---

# ALM Commit

Commit workflow for `adobe-learning-manager-components`. Enforces quality gate before every commit.

## Rules

**NEVER skip steps. NEVER commit if any check fails. Steps are sequential and blocking.**

## Step 1: Navigate to ui.frontend

Check if CWD is inside `ui.frontend/`. If not, use the repo root path to reach it:
```bash
cd /path/to/adobe-learning-manager-components/ui.frontend
```
All npm commands (Steps 2–3) MUST run from `ui.frontend/`.

## Step 2: Run Prettier

```bash
npm run prettier
```

- **Error** → Show exact output. **STOP. Tell user to fix formatting errors before proceeding.**
- **Success** → Continue to Step 3.

## Step 3: Run Build

```bash
npm run build
```

- **Error** → Show exact output. **STOP. Tell user to fix build errors before proceeding.**
- **Success** → Continue to Step 4.

## Step 4: Ask for JIRA Ticket ID

Use `AskUserQuestion` tool to ask:
> "What is the JIRA ticket ID for this commit? (e.g., CPRIME-12345)"

Wait for user response before proceeding.

## Step 5: Analyze Changes

Run from repo root (not ui.frontend):
```bash
git diff --stat
git status
git diff --cached --stat
```

Read the output to understand what actually changed. Write a concise imperative summary.

## Step 6: Generate Commit Message

Format:
```
JIRA:{TicketID} - {imperative description}
```

Examples:
- `JIRA:CPRIME-12345 - Fix VC permissions in Firefox`
- `JIRA:CPRIME-11111 - Add social learning widget to catalog page`
- `JIRA:CPRIME-99999 - Remove deprecated ALMRestAdapter fallback`

**Message rules:**
- Imperative mood: "Fix", "Add", "Remove", "Update" — not "Fixed", "Adding"
- ≤72 chars total
- No "This commit...", no filler words
- Based on actual diff — not just file names

## Step 7: Stage and Commit

Stage specific files (never `git add .` or `git add -A`):
```bash
git add src/path/to/changed/file.tsx src/path/to/other.module.css
git commit -m "JIRA:CPRIME-XXXXX - Description here"
```

Show user the `git log --oneline -1` output to confirm commit landed.

## Boundaries

- Runs from `adobe-learning-manager-components` repo only
- Does NOT push — user pushes manually
- Does NOT amend existing commits
- If `npm run prettier` modifies files, those changes must be staged too before committing
