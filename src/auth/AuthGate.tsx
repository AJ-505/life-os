import { useEffect } from 'react'
import { useConvexAuth } from 'convex/react'
import { useQueryClient } from '@tanstack/react-query'

import { LoginScreen } from './LoginScreen'

import type { ReactNode } from 'react'

function LoadingScreen({ label = 'Loading your board…' }: { label?: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3">
      <div className="size-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

export function AuthGate({
  children,
  hasCachedData,
}: {
  children: ReactNode
  hasCachedData: boolean
}) {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const queryClient = useQueryClient()
  const cached = hasCachedData

  useEffect(() => {
    if (!isLoading && !isAuthenticated) queryClient.clear()
  }, [isLoading, isAuthenticated, queryClient])

  if (isLoading) {
    if (!cached) return <LoadingScreen />
    return (
      <div className="contents" inert>
        {children}
      </div>
    )
  }
  if (!isAuthenticated) return <LoginScreen />
  return <div className="contents">{children}</div>
}
