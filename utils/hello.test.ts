import { describe, expect, it } from 'vitest'
import { HELLO_HEAD_SCRIPT, HELLO_SEEN_KEY, isHelloLift } from './hello'

describe('isHelloLift', () => {
  it('matches the keyframes name as written and as Vue scopes it', () => {
    expect(isHelloLift('hello-lift')).toBe(true)
    expect(isHelloLift('hello-lift-54b69692')).toBe(true)
  })

  it('does not match the other greeting animations', () => {
    expect(isHelloLift('hello-curve-54b69692')).toBe(false)
    expect(isHelloLift('hello-flash')).toBe(false)
    expect(isHelloLift('hello-lifted')).toBe(false)
  })
})

describe('HELLO_HEAD_SCRIPT', () => {
  function run(stored: string | null) {
    const classes = new Set<string>()
    const store = new Map<string, string>(stored ? [[HELLO_SEEN_KEY, stored]] : [])
    const sessionStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    }
    const document = { documentElement: { classList: { add: (c: string) => classes.add(c) } } }
    new Function('sessionStorage', 'document', HELLO_HEAD_SCRIPT)(sessionStorage, document)
    return { classes, store }
  }

  it('lets a first visit play the greeting and remembers it', () => {
    const { classes, store } = run(null)
    expect(classes.has('hello-seen')).toBe(false)
    expect(store.get(HELLO_SEEN_KEY)).toBe('1')
  })

  it('hides the greeting on a later load in the same visit', () => {
    expect(run('1').classes.has('hello-seen')).toBe(true)
  })

  it('never throws when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('SecurityError')
      },
    }
    expect(() => new Function('sessionStorage', 'document', HELLO_HEAD_SCRIPT)(blocked, {})).not.toThrow()
  })
})
