import { describe, expect, it, vi } from 'vitest'
import { browser } from './test/setup'
import { getOption, onOptionChanged, setOption } from './utils'

describe('getOption', () => {
  it('returns the default when nothing is saved', async () => {
    expect(await getOption('optionA')).toBe('')
  })

  it('returns the saved value', async () => {
    browser.storage.sync.data.optionA = 'saved'

    expect(await getOption('optionA')).toBe('saved')
  })
})

describe('setOption', () => {
  it('saves to storage.sync', async () => {
    await setOption('optionA', 'new')

    expect(browser.storage.sync.data).toEqual({ optionA: 'new' })
  })
})

describe('onOptionChanged', () => {
  it('calls back with the new value', async () => {
    const callback = vi.fn()
    onOptionChanged('optionA', callback)

    await setOption('optionA', 'new')

    expect(callback).toHaveBeenCalledExactlyOnceWith('new')
  })

  it('calls back with the default when the option is removed', async () => {
    browser.storage.sync.data.optionA = 'saved'
    const callback = vi.fn()
    onOptionChanged('optionA', callback)

    await browser.storage.sync.remove('optionA')

    expect(callback).toHaveBeenCalledExactlyOnceWith('')
  })

  it('ignores the other keys', async () => {
    const callback = vi.fn()
    onOptionChanged('optionA', callback)

    await browser.storage.sync.set({ other: 'value' })

    expect(callback).not.toHaveBeenCalled()
  })

  it('ignores the other storage areas', async () => {
    const callback = vi.fn()
    onOptionChanged('optionA', callback)

    await browser.storage.local.set({ optionA: 'local' })

    expect(callback).not.toHaveBeenCalled()
  })
})
