import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { SIDEBAR_KEY, useSidebarPreference } from './sidebar-preference'

function Probe({ initial }: { initial: boolean }) {
  const [collapsed, setCollapsed] = useSidebarPreference(initial)
  return (
    <button
      type="button"
      aria-pressed={collapsed}
      onClick={() => setCollapsed(!collapsed)}
    >
      toggle
    </button>
  )
}

function readCookie() {
  const entry = document.cookie
    .split(';')
    .map((part) => part.trim().split('='))
    .find(([name]) => name === SIDEBAR_KEY)
  return entry?.[1] ?? null
}

beforeEach(() => {
  localStorage.clear()
  document.cookie = `${SIDEBAR_KEY}=; path=/; max-age=0`
  delete document.documentElement.dataset.sidebarCollapsed
})

afterEach(cleanup)

describe('useSidebarPreference', () => {
  it('keeps the server value on first paint and writes cookie and attribute', () => {
    render(<Probe initial />)
    const button = screen.getByRole('button')
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.sidebarCollapsed).toBe('1')
    expect(readCookie()).toBe('1')
  })

  it('reconciles an older local preference after mount', () => {
    localStorage.setItem(SIDEBAR_KEY, '1')
    render(<Probe initial={false} />)
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(document.documentElement.dataset.sidebarCollapsed).toBe('1')
    expect(readCookie()).toBe('1')
  })

  it('updates storage, cookie, and attribute on toggle', () => {
    render(<Probe initial={false} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('1')
    expect(readCookie()).toBe('1')
    expect(document.documentElement.dataset.sidebarCollapsed).toBe('1')
  })
})
