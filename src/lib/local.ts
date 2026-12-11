import type { CustomLook } from './types.ts'

const RECENT_KEY = 'braidly_recent'
const lookKey = (userId: string) => `braidly_looks_${userId}`

export function recordRecent(id: string) {
  try {
    const list = getRecent().filter((x) => x !== id)
    list.unshift(id)
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)))
  } catch {
    /* storage may be unavailable */
  }
}

export function getRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function getLooks(userId?: string): CustomLook[] {
  if (!userId) return []
  try {
    const parsed = JSON.parse(localStorage.getItem(lookKey(userId)) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function addLook(userId: string, look: CustomLook): CustomLook[] {
  const existing = getLooks(userId).filter(
    (l) =>
      !(
        l.hairstyleId === look.hairstyleId &&
        l.length === look.length &&
        l.thickness === look.thickness &&
        l.colors.join() === look.colors.join()
      ),
  )
  const next = [look, ...existing].slice(0, 12)
  localStorage.setItem(lookKey(userId), JSON.stringify(next))
  return next
}

export function removeLook(userId: string, index: number): CustomLook[] {
  const next = getLooks(userId).filter((_, i) => i !== index)
  localStorage.setItem(lookKey(userId), JSON.stringify(next))
  return next
}
