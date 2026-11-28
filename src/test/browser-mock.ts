import { type Mock, vi } from 'vitest'

/* eslint-disable @typescript-eslint/no-explicit-any -- a mock of a loosely typed API */
type AnyFunction = (...args: any[]) => any

/** A WebExtension event that keeps its listeners, so that tests can fire it. */
export function createEvent() {
  const listeners: AnyFunction[] = []
  return {
    listeners,
    addListener: vi.fn((listener: AnyFunction) => {
      listeners.push(listener)
    }),
    removeListener: vi.fn((listener: AnyFunction) => {
      const index = listeners.indexOf(listener)
      if (index !== -1) listeners.splice(index, 1)
    }),
    hasListener: (listener: AnyFunction) => listeners.includes(listener),
    /** @returns what each listener returned */
    async fire(...args: any[]): Promise<any[]> {
      return Promise.all([...listeners].map((listener) => listener(...args)))
    },
  }
}

type StorageChanges = Record<string, { oldValue?: unknown; newValue?: unknown }>

/**
 * An in-memory storage area with Firefox's get() signatures. Like Firefox, set() and remove()
 * fire the area's own `onChanged` and the global `storage.onChanged` (with the area name), so the
 * code under test sees its own writes.
 */
export function createStorageArea(name: string, globalOnChanged: ReturnType<typeof createEvent>) {
  const data: Record<string, unknown> = {}
  const onChanged = createEvent()
  const notify = async (changes: StorageChanges) => {
    await onChanged.fire(changes)
    await globalOnChanged.fire(changes, name)
  }
  return {
    data,
    onChanged,
    get: vi.fn(async (keys?: string | string[] | Record<string, unknown> | null) => {
      if (keys === undefined || keys === null) return structuredClone(data)
      if (typeof keys === 'string') keys = [keys]
      if (Array.isArray(keys)) {
        return Object.fromEntries(keys.filter((key) => key in data).map((key) => [key, structuredClone(data[key])]))
      }
      // object of default values
      return Object.fromEntries(
        Object.entries(keys).map(([key, value]) => [key, key in data ? structuredClone(data[key]) : value]),
      )
    }) as Mock,
    set: vi.fn(async (items: Record<string, unknown>) => {
      const changes: StorageChanges = {}
      for (const [key, value] of Object.entries(items)) {
        changes[key] = { oldValue: data[key], newValue: structuredClone(value) }
        data[key] = structuredClone(value)
      }
      await notify(changes)
    }),
    remove: vi.fn(async (keys: string | string[]) => {
      const changes: StorageChanges = {}
      for (const key of ([] as string[]).concat(keys)) {
        if (!(key in data)) continue
        changes[key] = { oldValue: data[key] }
        delete data[key]
      }
      await notify(changes)
    }),
  }
}

/** The part of the WebExtension API the add-on uses: extend it along with the code. */
export function createBrowserMock() {
  const onChanged = createEvent()
  return {
    storage: {
      onChanged,
      local: createStorageArea('local', onChanged),
      sync: createStorageArea('sync', onChanged),
    },
    runtime: {
      onInstalled: createEvent(),
      onMessage: createEvent(),
      sendMessage: vi.fn(),
    },
  }
}

export type BrowserMock = ReturnType<typeof createBrowserMock>
