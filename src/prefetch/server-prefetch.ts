import { convexQuery } from '@convex-dev/react-query'

import { api } from '../../convex/_generated/api'
import { CALENDAR_ENABLED, SPACES_ENABLED } from '#/feature-flags'

import type { QueryClient, QueryKey } from '@tanstack/react-query'

const personalBoard = convexQuery(api.tracker.getBoard, { spaceId: null })
const goals = convexQuery(api.goals.listGoals, {})
const mySpaces = convexQuery(api.spaces.getMySpaces, {})
const calendarSettings = convexQuery(api.settings.getCalendarSettings, {})

type Flags = {
  spaces: boolean
  calendar: boolean
}

type Plan = {
  page: 'board' | 'goals' | 'library' | 'spaces' | null
  spaceId: string | null
  common: boolean
}

type PrefetchClient = Pick<QueryClient, 'prefetchQuery'>
type StateClient = Pick<QueryClient, 'getQueryState'>
type Spec = {
  queryKey: QueryKey
  run: (queryClient: PrefetchClient) => Promise<void>
}

function normalizePath(pathname: string) {
  if (pathname.length <= 1) return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed || '/'
}

function parseSpaceId(pathname: string) {
  if (!pathname.startsWith('/space/')) return null
  const raw = pathname.slice('/space/'.length)
  if (!raw || raw.includes('/')) return null
  try {
    return decodeURIComponent(raw) || null
  } catch {
    return null
  }
}

function planFor(pathname: string): Plan {
  const path = normalizePath(pathname)
  const spaceId = parseSpaceId(path)
  if (spaceId) return { page: null, spaceId, common: true }
  if (path === '/') return { page: 'board', spaceId: null, common: true }
  if (path === '/timeline')
    return { page: 'board', spaceId: null, common: true }
  if (path === '/library')
    return { page: 'library', spaceId: null, common: true }
  if (path === '/goals') return { page: 'goals', spaceId: null, common: true }
  if (path === '/spaces')
    return { page: 'spaces', spaceId: null, common: true }
  return { page: null, spaceId: null, common: false }
}

function specsForPath(
  pathname: string,
  flags: Flags = { spaces: SPACES_ENABLED, calendar: CALENDAR_ENABLED },
): Array<Spec> {
  const plan = planFor(pathname)
  if (!plan.common) return []
  const specs: Array<Spec> = []
  const add = <TOptions extends { queryKey: QueryKey }>(options: TOptions) =>
    specs.push({
      queryKey: options.queryKey,
      run: (queryClient) => queryClient.prefetchQuery(options),
    })

  if (plan.page === 'board' || plan.page === 'library') add(personalBoard)
  if (plan.page === 'library' || plan.page === 'goals') add(goals)
  if (plan.spaceId) {
    add(convexQuery(api.tracker.getBoard, { spaceId: plan.spaceId }))
    add(convexQuery(api.spaces.getSpaceMembers, { spaceId: plan.spaceId }))
  }
  if (flags.spaces || plan.spaceId) add(mySpaces)
  if (flags.calendar) add(calendarSettings)
  return specs
}

export function queryNamesForPath(
  pathname: string,
  flags: Flags = { spaces: SPACES_ENABLED, calendar: CALENDAR_ENABLED },
) {
  return specsForPath(pathname, flags).map((spec) => spec.queryKey[1])
}

export function hasRouteData(
  pathname: string,
  queryClient: StateClient,
  flags: Flags = { spaces: SPACES_ENABLED, calendar: CALENDAR_ENABLED },
) {
  const specs = specsForPath(pathname, flags)
  return (
    specs.length > 0 &&
    specs.every(
      (spec) =>
        queryClient.getQueryState(spec.queryKey)?.status === 'success',
    )
  )
}

export async function prefetchQueriesForPath(
  pathname: string,
  queryClient: PrefetchClient,
  flags: Flags = { spaces: SPACES_ENABLED, calendar: CALENDAR_ENABLED },
) {
  const specs = specsForPath(pathname, flags)
  await Promise.all(specs.map((spec) => spec.run(queryClient)))
}
