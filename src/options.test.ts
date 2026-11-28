import { beforeEach, describe, expect, it } from 'vitest'
import html from './options.html?raw'
import { browser, flush, loadPage } from './test/setup'

const input = () => document.querySelector<HTMLInputElement>('#option-a')!

describe('options page', () => {
  beforeEach(async () => {
    loadPage(html)
    browser.storage.sync.data.optionA = 'saved'
    await import('./options')
  })

  it('shows the saved value once the page is loaded', async () => {
    document.dispatchEvent(new Event('DOMContentLoaded'))
    await flush()

    expect(input().value).toBe('saved')
  })

  it('saves the value on submit, without reloading the page', async () => {
    input().value = 'new'
    const submit = new Event('submit', { cancelable: true })

    document.querySelector('form')!.dispatchEvent(submit)
    await flush()

    expect(submit.defaultPrevented).toBe(true)
    expect(browser.storage.sync.data.optionA).toBe('new')
  })
})
