import { beforeEach, describe, expect, it, vi } from 'vitest'
import { browser, flush } from './test/setup'

describe('background', () => {
  let log: ReturnType<typeof vi.spyOn>

  beforeEach(async () => {
    log = vi.spyOn(console, 'log').mockImplementation(() => {})
    browser.storage.sync.data.optionA = 'saved'
    await import('./background')
  })

  it('logs option A on install', async () => {
    await browser.runtime.onInstalled.fire({ reason: 'install' })
    await flush()

    expect(log).toHaveBeenCalledWith('[MP3000 bg] Option A = saved')
  })

  it('logs option A when it changes', async () => {
    await browser.storage.sync.set({ optionA: 'new' })

    expect(log).toHaveBeenCalledWith('[MP3000 bg] Option A = new')
  })
})
