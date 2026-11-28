import { beforeEach, describe, expect, it, vi } from 'vitest'
import { browser, flush } from './test/setup'

describe('content', () => {
  let log: ReturnType<typeof vi.spyOn>

  beforeEach(async () => {
    log = vi.spyOn(console, 'log').mockImplementation(() => {})
    browser.storage.sync.data.optionA = 'saved'
    await import('./content')
    await flush()
  })

  it('logs option A on load', () => {
    expect(log).toHaveBeenCalledWith('[MP3000 content] Option A = saved')
  })

  it('logs option A when it changes', async () => {
    await browser.storage.sync.set({ optionA: 'new' })

    expect(log).toHaveBeenCalledWith('[MP3000 content] Option A = new')
  })
})
