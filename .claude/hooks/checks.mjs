// What the hooks run, per part of the repo (engine: lib.mjs, format-on-edit.mjs, check-on-stop.mjs).
// format(file): on each Edit/Write. check(files): on Stop, changed files only, relative to `dir`.
import { bin, ext } from './lib.mjs'

const tool = (name) => bin('.', name)
// eslint only lints src/ (`lint:ci`)
const isLintable = (f) => f.startsWith('src/') && ext(f) === '.ts'

export const parts = [
  {
    name: 'addon',
    dir: '.',
    format: (f) => [
      // prettier covers the whole repo (`format:ci`), .prettierignore excluded
      { label: 'prettier', cmd: tool('prettier'), args: ['--write', '--ignore-unknown', f] },
      isLintable(f) && { label: 'eslint --fix', cmd: tool('eslint'), args: ['--fix', f] },
    ].filter(Boolean),
    check: (files) => {
      const src = files.filter((f) => f.startsWith('src/'))
      const lint = files.filter(isLintable)
      const types = lint.length > 0 || files.some((f) => /^(tsconfig\.json|package\.json)$/.test(f))
      // what web-ext lint reads: the manifest, the pages and the static files of the built extension
      const packaged = src.some((f) => f === 'src/manifest.json' || f.startsWith('src/public/') || ext(f) === '.html')
      return [
        { label: 'prettier', cmd: tool('prettier'), args: ['--check', '--ignore-unknown', ...files] },
        lint.length && { label: 'eslint', cmd: tool('eslint'), args: lint },
        // types cross files: always the full typecheck
        types && { label: 'typecheck', cmd: 'npm', args: ['run', 'typecheck'] },
        src.length && { label: 'related tests', cmd: tool('vitest'), args: ['related', '--run', '--passWithNoTests', ...src] },
        packaged && { label: 'build', cmd: 'npm', args: ['run', 'build'] },
        packaged && { label: 'web-ext lint', cmd: 'npm', args: ['run', 'lint:ext'] },
      ].filter(Boolean)
    },
  },
]
