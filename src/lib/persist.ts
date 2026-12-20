const PREFIX = 'uk2-'

/** Lit une valeur JSON ; renvoie `fallback` si absente, illisible ou d'un autre type que `fallback`. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    const value: unknown = JSON.parse(raw)
    const sameKind =
      Array.isArray(fallback) === Array.isArray(value) &&
      typeof value === typeof fallback &&
      (value === null) === (fallback === null)
    return sameKind ? (value as T) : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // localStorage indisponible (navigation privée, quota) : on joue sans persistance
  }
}
