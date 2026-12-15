import { useEffect, useRef, useState } from 'react'

export const SIDEBAR_KEY = 'lifeos-sidebar-collapsed'

export const SIDEBAR_INIT_SCRIPT = `(function(){try{var k='lifeos-sidebar-collapsed';var raw=localStorage.getItem(k);if(raw===null){var c=document.cookie.split(';');for(var i=0;i<c.length;i++){var p=c[i].trim().split('=');if(p[0]===k)raw=p[1]||null}}var s=raw==='1';var d=document.documentElement;if(s)d.dataset.sidebarCollapsed='1';else delete d.dataset.sidebarCollapsed;document.cookie=k+'='+(s?'1':'0')+';path=/;max-age=31536000;samesite=lax';localStorage.setItem(k,s?'1':'0')}catch(e){}})()`

function readStored(): boolean | null {
  try {
    const raw = window.localStorage.getItem(SIDEBAR_KEY)
    return raw === null ? null : raw === '1'
  } catch {
    return null
  }
}

function applyDocument(collapsed: boolean) {
  const root = document.documentElement
  if (collapsed) root.dataset.sidebarCollapsed = '1'
  else delete root.dataset.sidebarCollapsed
  document.cookie = `${SIDEBAR_KEY}=${collapsed ? '1' : '0'};path=/;max-age=31536000;samesite=lax`
}

function writePreference(collapsed: boolean) {
  applyDocument(collapsed)
  try {
    window.localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
  } catch {}
}

export function useSidebarPreference(initial: boolean) {
  const [collapsed, setCollapsed] = useState(initial)
  const initialRef = useRef(initial)

  useEffect(() => {
    const stored = readStored()
    if (stored !== null && stored !== initialRef.current) {
      setCollapsed(stored)
      applyDocument(stored)
    } else {
      writePreference(initialRef.current)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SIDEBAR_KEY) return
      const next = event.newValue === '1'
      setCollapsed(next)
      applyDocument(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = (next: boolean) => {
    setCollapsed(next)
    writePreference(next)
  }

  return [collapsed, update] as const
}
