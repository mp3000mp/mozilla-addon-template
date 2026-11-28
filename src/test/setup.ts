import { afterEach, beforeEach, vi } from 'vitest'
import { type BrowserMock, createBrowserMock } from './browser-mock'

/**
 * The mocked WebExtension API, a new one for each test. Import it in the tests instead of using the
 * global `browser`, which has the type of the real API: `import { browser } from './test/setup'`.
 */
export let browser: BrowserMock

// The scripts register listeners on document/window when imported: remove them after each test, so
// that the next import starts clean instead of stacking the listeners of every previous test.
type AddListenerArgs = Parameters<EventTarget['addEventListener']>
const addedListeners: [EventTarget, AddListenerArgs][] = []
for (const target of [document, window] as EventTarget[]) {
  const add = target.addEventListener.bind(target)
  target.addEventListener = (...args: AddListenerArgs) => {
    addedListeners.push([target, args])
    add(...args)
  }
}

beforeEach(() => {
  browser = createBrowserMock()
  vi.stubGlobal('browser', browser)
  // the entry scripts run at import: each test imports them afresh (`await import('./content')`)
  vi.resetModules()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  for (const [target, args] of addedListeners.splice(0)) target.removeEventListener(...args)
  document.body.replaceChildren()
})

/** Lets the pending promises (storage, listeners) settle. */
export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await new Promise((resolve) => setTimeout(resolve, 0))
}

/**
 * Loads the body of an extension page into the jsdom document, without its scripts: pass the HTML
 * imported with `?raw` (`import html from './options.html?raw'`), so the test uses the real ids.
 */
export function loadPage(html: string): void {
  const page = new DOMParser().parseFromString(html, 'text/html')
  page.querySelectorAll('script').forEach((script) => script.remove())
  document.body.innerHTML = page.body.innerHTML
}
