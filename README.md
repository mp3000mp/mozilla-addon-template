# Mozilla Addon Template

A minimal Firefox WebExtension template (Vite + TypeScript).

[![CI](https://github.com/mp3000mp/mozilla-addon-template/actions/workflows/ci.yml/badge.svg)](https://github.com/mp3000mp/mozilla-addon-template/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/mp3000mp/mozilla-addon-template/branch/main/graph/badge.svg)](https://codecov.io/gh/mp3000mp/mozilla-addon-template)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](https://nodejs.org/)

## Requirements

- Node 22+ (see `.nvmrc`)

```
Mozilla account with api key
npm install --global web-ext
```

## Dev

Run both in parallel (two terminals):

    npm run dev    # rebuilds dist/ on source changes
    npm run start  # launches Firefox with the extension, reloads on dist/ changes

## Build

    npm run format
    npm run lint
    npm run typecheck
    npm run test
    npm run build
    npm run lint:ext

## Deploy

Set your AMO API key/secret in `.env` (see `.env.example`):

    npm run sign

## Working with Claude Code

This repo is developed with [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Besides [`CLAUDE.md`](CLAUDE.md), the instructions it reads at every task, it keeps a versioned project memory that anyone can read:

| Where                                                                | What                                                                                                                                                                                                              | Who changes it                               |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [`.claude/decisions/`](.claude/decisions/README.md)                  | Decisions taken with the maintainer: what, why, what was rejected (lightweight ADRs)                                                                                                                              | Claude, only with the maintainer's agreement |
| [`.claude/wiki/`](.claude/wiki/README.md)                            | Pitfalls and non-obvious context that would waste time to rediscover                                                                                                                                              | Claude, kept up to date                      |
| [`backlog/`](backlog/README.md)                                      | Work for later, one file per ticket (problem, proposal, impact); deleted once done                                                                                                                                | Claude or the maintainer                     |
| [`.claude/skills/memory-lint/`](.claude/skills/memory-lint/SKILL.md) | `/memory-lint`, run from time to time: checks the three folders above against their rules and against the code, fixes the wiki, and lists what needs the maintainer (decisions, duplicate or conflicting tickets) | Maintainer                                   |
| `.claude/settings.json`, `.claude/hooks/`                            | Guardrails: Claude never pushes; formatting on each edit, and lint, types and related tests on the changed files before Claude hands back                                                                         | Maintainer                                   |

Why: the code says _how_ and git says _when_; these files keep the _why_ and the traps, so that the next session, human or AI, does not have to rediscover them. Each folder's README holds its rules.

## License

[MIT](LICENSE)
