import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import {
  hasRouteData,
  prefetchQueriesForPath,
  queryNamesForPath,
} from './server-prefetch'

import type { QueryClient as Client } from '@tanstack/react-query'

const noFlags = { spaces: false, calendar: false }
const allFlags = { spaces: true, calendar: true }

function fakeClient() {
  const prefetched: Array<{ queryKey: Array<unknown> }> = []
  const queryClient = {
    prefetchQuery: (options: { queryKey: Array<unknown> }) => {
      prefetched.push(options)
      return Promise.resolve()
    },
  } as unknown as Client
  return { queryClient, prefetched }
}

describe('server route prefetch', () => {
  it('prefetches the personal board for the board and timeline routes', () => {
    expect(queryNamesForPath('/', noFlags)).toEqual(['tracker:getBoard'])
    expect(queryNamesForPath('/timeline', noFlags)).toEqual([
      'tracker:getBoard',
    ])
  })

  it('prefetches both the board and goals for the library', () => {
    expect(queryNamesForPath('/library', noFlags)).toEqual([
      'tracker:getBoard',
      'goals:listGoals',
    ])
  })

  it('prefetches the space board, its members, and the spaces list', () => {
    expect(queryNamesForPath('/space/abc-123', noFlags)).toEqual([
      'tracker:getBoard',
      'spaces:getSpaceMembers',
      'spaces:getMySpaces',
    ])
  })

  it('does not prefetch spaces for the spaces page when its flag is off', () => {
    expect(queryNamesForPath('/spaces', noFlags)).toEqual([])
  })

  it('adds the shell queries only when their feature flags are on', () => {
    expect(queryNamesForPath('/goals', allFlags)).toEqual([
      'goals:listGoals',
      'spaces:getMySpaces',
      'settings:getCalendarSettings',
    ])
  })

  it('skips public, join, and unknown paths', () => {
    for (const path of ['/join/ABC', '/privacy', '/terms', '/space/', '/x'])
      expect(queryNamesForPath(path, allFlags)).toEqual([])
  })

  it('passes the exact space id to the board query', async () => {
    const { queryClient, prefetched } = fakeClient()
    await prefetchQueriesForPath('/space/space_1', queryClient, noFlags)
    const board = prefetched.find(
      (query) => query.queryKey[1] === 'tracker:getBoard',
    )
    expect(board?.queryKey[2]).toEqual({ spaceId: 'space_1' })
  })

  it('treats a route as hydrated only when its required queries succeeded', () => {
    const client = new QueryClient()
    expect(hasRouteData('/', client, noFlags)).toBe(false)
    client.setQueryData(
      ['convexQuery', 'tracker:getBoard', { spaceId: null }],
      [],
    )
    expect(hasRouteData('/', client, noFlags)).toBe(true)
    expect(hasRouteData('/library', client, noFlags)).toBe(false)
    expect(hasRouteData('/privacy', client, allFlags)).toBe(false)
  })
})
