# Review angles — mozilla-addon-template

The project-specific part of `/review-plan` and `/review-code`; the procedure is in
[`consolidate.md`](consolidate.md).

- **At most 5 findings per reviewer**: the add-on is small, a longer list is mostly noise.
- It is a template: it stays minimal and generic, since every add-on built from it inherits what
  it holds.

## Plan

1. **Product and consistency**: is Today described as the code really does it? Does the target
   contradict a decision or a backlog ticket? What the user sees in Firefox (popup, options page,
   pages the content script runs on); options already saved in `browser.storage.sync` (format
   change, defaults).
2. **Security**: permissions and host permissions kept to the minimum, content script `matches`,
   messages between scripts (who can send them), page data never injected as HTML, the CSP, the
   AMO key in `.env`.
3. **Simplicity and tests**: is there a simpler way? What is missing (an error, an option unset,
   a page the script should not run on)? Does the test plan prove each behaviour, and what has to be
   checked by hand in Firefox? Where does the scope creep?

## Code

1. **Correctness**: async browser APIs awaited, listeners registered at the top of the background
   script (Manifest V3 restarts it), storage areas and defaults, behaviour that differs from the
   plan.
2. **Conventions and security**: permissions in the manifest, `innerHTML` or similar with page
   data, message senders checked; `CLAUDE.md` rules and the decisions, duplication with
   `src/utils.ts`.
3. **Tests**: does each behaviour change have a test that would fail without it? The `browser`
   mock extended for each new API, entry scripts imported with `await import()`, changed lines
   covered by the related tests (`npx vitest related <files> --run --coverage
   --coverage.include=<file> --coverage.reporter=text`), build and `web-ext lint` when the manifest
   changed.
