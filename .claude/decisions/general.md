# Decisions: general

Newest first.

- **2026-11-29**: the template ships tests (Vitest + jsdom, mocked `browser` in `src/test/`) although its code is trivial. _Why_: the harness (mock, setup, page loading) is the costly part to write, and every add-on copied from it starts with it; `--passWithNoTests` dropped so that a test glob that collects nothing fails. Rejected: no tests until the code grows.
