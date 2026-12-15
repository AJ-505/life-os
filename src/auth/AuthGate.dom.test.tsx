import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AuthGate } from './AuthGate'

const authState = vi.hoisted(() => ({
  isLoading: true,
  isAuthenticated: false,
}))

vi.mock('convex/react', () => ({
  useConvexAuth: () => authState,
}))

vi.mock('./LoginScreen', () => ({
  LoginScreen: () => <div>Login screen</div>,
}))

function renderGate(client: QueryClient, hasCachedData = false) {
  return render(
    <QueryClientProvider client={client}>
      <AuthGate hasCachedData={hasCachedData}>
        <div>Board content</div>
      </AuthGate>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  cleanup()
  authState.isLoading = true
  authState.isAuthenticated = false
})

describe('AuthGate', () => {
  it('shows the loading screen while auth loads with no cached data', () => {
    authState.isLoading = true
    authState.isAuthenticated = false
    renderGate(new QueryClient())
    expect(screen.getByText('Loading your board…')).toBeTruthy()
  })

  it('renders cached content inert while auth loads', () => {
    authState.isLoading = true
    authState.isAuthenticated = false
    const { container } = renderGate(new QueryClient(), true)
    expect(screen.getByText('Board content')).toBeTruthy()
    expect(container.querySelector('[inert]')).toBeTruthy()
  })

  it('enables cached content without remounting once auth is ready', () => {
    authState.isLoading = true
    authState.isAuthenticated = false
    const client = new QueryClient()
    const view = renderGate(client, true)
    authState.isLoading = false
    authState.isAuthenticated = true
    view.rerender(
      <QueryClientProvider client={client}>
        <AuthGate hasCachedData>
          <div>Board content</div>
        </AuthGate>
      </QueryClientProvider>,
    )
    expect(screen.getByText('Board content')).toBeTruthy()
    expect(view.container.querySelector('[inert]')).toBeNull()
  })

  it('shows the login screen when signed out', () => {
    authState.isLoading = false
    authState.isAuthenticated = false
    renderGate(new QueryClient())
    expect(screen.getByText('Login screen')).toBeTruthy()
  })
})
