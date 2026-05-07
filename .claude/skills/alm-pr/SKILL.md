---
name: alm-pr
description: Use when raising a pull request in the adobe-learning-manager-components repo - checks for clean working tree, asks for base branch and JIRA ticket ID, builds PR description from all branch commits, and creates PR with pugalia and mohittandon as reviewers
---

# alm-pr

PR creation workflow for adobe-learning-manager-components. Builds full description from branch commits, formats title with JIRA ticket.

## Steps

**Step 1: Verify clean working tree**
```bash
git status --short
```
If any uncommitted changes exist → stop. Tell user to commit first using the `alm-commit` skill. Do NOT continue.

**Step 2: Ask for base branch and JIRA ticket ID**

Use AskUserQuestion with both questions:
- `"What is the target base branch? (e.g. production, develop)"`
- `"What is the JIRA ticket ID? (e.g. CPRIME-12345)"`

**Step 3: Gather all branch changes**
```bash
git log <base>..HEAD --oneline
git diff <base>...HEAD --stat
git log <base>..HEAD --pretty=format:"%s" 
```
Read all commit messages and file changes to build an accurate PR description.

**Step 4: Build PR title**
```
JIRA:{TicketID} - <concise one-line summary derived from commit messages>
```

Example:
```
JIRA:CPRIME-111591 - Modularize chatStore and fix streaming message order
```

**Step 5: Create PR**

Use `gh pr create` with a HEREDOC body:
```bash
gh pr create \
  --base <base-branch> \
  --title "JIRA:{TicketID} - <summary>" \
  --reviewer pugalia \
  --reviewer mohittandon \
  --reviewer sunegi \
  --body "$(cat <<'EOF'
## Summary
<bullet list of what changed — one line per logical change, derived from commits>

## Changes
<grouped list of files changed and what changed in each, from git diff --stat and commit messages>

## Test Plan
- [ ] <checklist items for reviewer to verify, based on what changed>

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

**Step 6: Report PR URL** to user.

## Rules

- NEVER proceed if working tree has uncommitted changes
- NEVER use a generic description — base it on actual commits and diff
- NEVER hardcode the base branch — always ask
- Always add both reviewers: `pugalia`, `mohittandon`
- Always use `AskUserQuestion` for base branch and ticket ID, never guess
- Title must start with `JIRA:{TicketID} -`
