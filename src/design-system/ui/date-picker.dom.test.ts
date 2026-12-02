import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { DatePicker } from './date-picker'
import { Dialog, DialogContent, DialogTitle } from './dialog'

beforeAll(() => {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver
  Element.prototype.scrollIntoView ??= () => {}
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
})

function renderPicker(value: Date | null) {
  render(
    createElement(
      Dialog,
      { open: true },
      createElement(
        DialogContent,
        { 'aria-describedby': undefined },
        createElement(DialogTitle, null, 'Edit goal'),
        createElement(DatePicker, {
          value,
          onChange: () => {},
          placeholder: 'No date',
          clearLabel: 'Clear date',
        }),
      ),
    ),
  )
}

describe('DatePicker', () => {
  afterEach(cleanup)

  it('shows the chosen date and enables Clear', () => {
    renderPicker(new Date(2026, 11, 2))
    fireEvent.click(screen.getByRole('button', { name: '2 Dec 2026' }))
    expect(
      screen
        .getByRole('button', { name: 'Clear date' })
        .hasAttribute('disabled'),
    ).toBe(false)
  })

  it('disables Clear when there is no date', () => {
    renderPicker(null)
    fireEvent.click(screen.getByRole('button', { name: 'No date' }))
    expect(
      screen
        .getByRole('button', { name: 'Clear date' })
        .hasAttribute('disabled'),
    ).toBe(true)
  })
})
