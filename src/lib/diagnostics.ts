/** Tiny event log for rendering problems; shown by the ?debug panel and in the console. */
type Listener = () => void
const entries: string[] = []
const listeners = new Set<Listener>()

export const diagnostics = {
  info: {} as Record<string, string>,
  entries,
  log(msg: string) {
    entries.push(`${new Date().toLocaleTimeString()} ${msg}`)
    if (entries.length > 30) entries.shift()
    console.warn(`[museum] ${msg}`)
    listeners.forEach((l) => l())
  },
  set(key: string, value: string) {
    diagnostics.info[key] = value
    listeners.forEach((l) => l())
  },
  subscribe(l: Listener) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}
