import { useEffect } from 'react'
import { portfolio } from '../data/portfolio'
import { useStore } from '../store/useStore'

/** URL format: #/zone-id/work-id */
export function parseHash(hash = location.hash): string | null {
  const m = hash.match(/^#\/([^/]+)\/([^/?#]+)/)
  if (!m) return null
  const w = portfolio.works.find((x) => x.id === decodeURIComponent(m[2]) && x.zoneId === decodeURIComponent(m[1]))
  return w ? w.id : null
}

function hashFor(id: string) {
  const w = portfolio.works.find((x) => x.id === id)
  return w ? `#/${w.zoneId}/${w.id}` : '#/'
}

/** Keeps the open work in sync with the URL hash; browser Back closes the panel. */
export function useHashRoute() {
  useEffect(() => {
    // Initial deep link: remember it; App opens it once the visitor reaches the gallery.
    const initial = parseHash()
    if (initial) useStore.getState().setPendingWork(initial)

    const unsub = useStore.subscribe((s, prev) => {
      if (s.activeWorkId === prev.activeWorkId) return
      if (s.activeWorkId) {
        const h = hashFor(s.activeWorkId)
        if (location.hash === h) return
        if (prev.activeWorkId) history.replaceState({ museum: true }, '', h)
        else history.pushState({ museum: true }, '', h)
      } else if (parseHash()) {
        // closed from the UI (not via Back)
        if ((history.state as { museum?: boolean } | null)?.museum) history.back()
        else history.replaceState(null, '', location.pathname + location.search)
      }
    })

    const onPop = () => {
      const id = parseHash()
      const s = useStore.getState()
      const ready = s.view === 'list' || s.phase === 'gallery'
      if (!ready) {
        s.setPendingWork(id)
        return
      }
      if (id !== s.activeWorkId) s.setActiveWork(id)
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    return () => {
      unsub()
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
    }
  }, [])
}
