# Decisions: general

Newest first.

- **2026-11-29**: `web-ext lint` runs with `--warnings-as-errors` (in `lint:ext`, so local, hook and CI agree). _Why_: the template has 0 warnings, and a warning ignored in a template is inherited by every add-on copied from it; AMO review flags the same things. Rejected: only in CI (a warning would pass locally then fail in CI). Trap: a web-ext upgrade can add new warnings and break CI without a code change.
- **2026-11-29**: the template ships tests (Vitest + jsdom, mocked `browser` in `src/test/`) although its code is trivial. _Why_: the harness (mock, setup, page loading) is the costly part to write, and every add-on copied from it starts with it; `--passWithNoTests` dropped so that a test glob that collects nothing fails. Rejected: no tests until the code grows.
