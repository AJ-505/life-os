import { createElement } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Calendar } from './calendar'

describe('Calendar', () => {
  afterEach(cleanup)

  it.each([
    ['January', 0],
    ['February', 1],
    ['March', 2],
    ['April', 3],
    ['May', 4],
    ['June', 5],
    ['July', 6],
    ['August', 7],
    ['September', 8],
    ['October', 9],
    ['November', 10],
    ['December', 11],
  ])('renders six week rows for %s', (_month, monthIndex) => {
    render(
      createElement(Calendar, { defaultMonth: new Date(2027, monthIndex, 1) }),
    )
    expect(screen.getAllByRole('gridcell')).toHaveLength(42)
  })
})
