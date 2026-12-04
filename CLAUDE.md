# CLAUDE.md

Guidance for Claude Code on this repo. Human docs live in `README.md`; don't duplicate them here.

## Project memory

- At task start, read the indexes `.claude/decisions/README.md` and `.claude/wiki/README.md`, then only the relevant pages: each index line says when to read its page, so that only the relevant one gets opened.
- Write to the memory only when the user asks or after something significant (rules in each folder's README): a short, accurate memory beats an exhaustive log.

Where does a piece of information go?

1. Needed for every task? → this `CLAUDE.md`
2. Work for later? → a ticket in `backlog/` (rules and skeleton in `backlog/README.md`)
3. A choice made with the user, and its why? → `.claude/decisions/` (never change one without asking)
4. A pitfall or non-obvious fact? → `.claude/wiki/` (fix it yourself when it turns wrong)
5. Readable in the code or in git? → nowhere. When in doubt: nowhere.

Write every rule (here or in the memory) as one bullet in the imperative, followed by its _why_ and, when there is one, the trap it avoids: `- Run PHP commands as uid 1000: as root they leave root-owned files in var/ that break the tests.` A rule without its why gets applied to the letter, and "fixed" when it looks odd.

- Don't edit `todo.txt` (gitignored) nor treat it as a spec: it is the user's personal notepad.

## Overview

A minimal Firefox WebExtension template (Manifest V3), meant to be copied as the starting point of a new add-on.

| Path                | Content                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| `src/manifest.json` | The manifest: permissions, background script, content script, options page |
| `src/background.ts` | Background script                                                          |
| `src/content.ts`    | Content script (injected on the pages matched in the manifest)             |
| `src/options.*`     | Options page                                                               |
| `src/utils.ts`      | Typed access to the options in `browser.storage.sync`, with defaults       |
| `src/public/`       | Static files copied as is (icons)                                          |
| `src/test/`         | Test helpers: mocked `browser` API, setup run before each test file        |

Stack: TypeScript, Vite + `vite-plugin-web-extension` (builds `src/` into `dist/`), Vitest, web-ext (run, lint, sign). Node version: `.nvmrc`.

## Commands

```bash
npm run dev                 # rebuilds dist/ on source changes
npm run start               # Firefox with the extension, reloads on dist/ changes
npm run format              # prettier --write . ; `format:ci` checks
npm run lint                # eslint src --fix ; `lint:ci` checks
npm run typecheck           # tsc --noEmit
npm run test:cov            # tests + coverage (what CI uploads to Codecov)
npm run build && npm run lint:ext   # build, then web-ext lint of dist/
npx vitest related <files> --run    # only the tests related to these files (import graph)
```

- Rely on `npm run typecheck` alone to check types: Vite and Vitest just strip them, so a green build or test run proves nothing about types.
- Never run `npm run sign` unless the user asks: it uploads the add-on to addons.mozilla.org with the API key from `.env`.

## Related tests

- Don't run the whole suite while working, nor to say you're done: run the tests related to what changed. CI runs everything. If no related test is found, too bad, CI is there.
- Test `src/foo.ts` in `src/foo.test.ts`, next to it: `vitest.config.ts` only collects `src/**/*.test.ts`.

## Writing tests

- Use the `browser` exported by `src/test/setup.ts`, not the global: the global has the type of the real API, so the mock's helpers (`data`, `fire()`) would not typecheck. Add to `src/test/browser-mock.ts` the APIs the code starts using: a missing one only shows up as `undefined is not a function` at run time.
- Import an entry script (`background`, `content`, `options`) inside the test with `await import()`, never at the top: it runs at import, and the setup resets the modules before each test so that each one starts from a fresh script.
- Reproduce a bug with a failing test before fixing it: a fix for a problem you never saw fail cannot be verified.
- Revert-verify every new test: put the old code back for a moment and check that the test fails, with the expected error and not another one. A test that also passes on the old code protects existing behaviour, it does not prove the fix. Restore the fix and check `git diff` before going on.
- When a fix has several parts, revert each one on its own: each part needs a test that fails without it.
- Add or adapt tests with every behaviour change: untested code is code CI cannot protect.
- Check that the lines you added or changed are covered by the related tests, comparing the uncovered lines with `git diff`: they are what makes the overall coverage drop, and this needs no full run. Only the related tests count, so a file mostly tested elsewhere looks less covered than it is. CI prints the overall coverage (`npm run test:cov`, compared by Codecov).
  - `npx vitest related <files> --run --coverage --coverage.include=<file> --coverage.reporter=text`, one `--coverage.include` per file (a list after the `=` would be taken as test filters).

## Hooks (`.claude/settings.json`, details in `.claude/hooks/checks.mjs`)

- After each Edit/Write, the touched file is formatted (prettier, the whole repo minus `.prettierignore`) and lint-fixed (eslint, `src/**/*.ts`).
- On Stop, if the working tree changed since the last green run: prettier and eslint on the changed files, the full typecheck (types cross files), the related tests, and the build plus `web-ext lint` when the manifest, a page or a static file changed. A failure is sent back to you to fix (3 attempts max).
- Let the Stop hook run these checks when you finish: run them yourself only to iterate, or when the hook skipped a step or hooks are off. Run by hand just before finishing, they run twice.

## Big changes

- Treat a change as big when it changes the manifest's permissions, adds an entry script or a page, or changes the format of what is stored; the user can force it or skip it in a word. Just do the rest: on a small diff a review cycle costs more than it catches.
- For a big change, write the plan in `.claude/plans/<topic>.md` with the current vs target behaviour when it is not trivial: the user validates a change of behaviour, not only code, and that is where regressions hide.
- Run `/review-plan` on your own once the plan is written and wait for the user to settle it; run `/review-code` on your own once the code is done: three reviewers with separate angles catch what one pass anchored on its own plan misses.
- Treat the plan as a working file, not memory: `/review-code` moves out of it what must last, then deletes it, otherwise it drifts from the code.

## Working conventions

- Use Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `ci:`). The type of each commit reads at a glance in `git log`.
- Make **one feature or fix per commit**, including what it needs to land: config, fixes required to make it pass, docs, memory and backlog updates. Split only what is unrelated (a dependency upgrade next to a feature, a drive-by refactor). Reading how a feature was built should not mean jumping between 15 commits.
- Commit a big change yourself once the user has settled the `/review-code` report and done the checks by hand: they reviewed it through that report. Anything else, commit only when the user asks: without a review cycle, they review the working tree before anything enters the history.
- If signing fails, stop and ask the user to unlock their GPG key; never bypass signing (`--no-gpg-sign`, `-c commit.gpgsign=false`): unsigned commits would enter the history.
- Never push: the user pushes, and it is denied in `.claude/settings.json` anyway. The user reviews before publishing.
- **No AI attribution**: no `Co-Authored-By` trailer and no authorship credit to Claude, Anthropic or any other AI tool in code, commit messages, pull request titles and bodies, or comments. The git history is not an advertising space. Documenting the tooling (`CLAUDE.md`, `.claude/`, a README section on working with Claude Code) is not credit: keep it.
