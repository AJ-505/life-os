import type { ConvexQueryClient } from '@convex-dev/react-query'
import type { QueryClient } from '@tanstack/react-query'

export function connectConvexQueries(
  convexQueryClient: ConvexQueryClient,
  queryClient: QueryClient,
) {
  if (convexQueryClient.unsubscribe) return
  convexQueryClient.connect(queryClient)
  const cache = queryClient.getQueryCache()
  for (const query of cache.getAll()) {
    const [kind, , args] = query.queryKey
    if (kind !== 'convexQuery' || args === 'skip') continue
    cache.notify({ type: 'added', query })
  }
}
