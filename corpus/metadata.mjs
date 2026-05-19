// metadata.mjs — helpers for shaping Moss-safe document metadata.
//
// Moss requires metadata values to be strings (the Rust binding rejects
// other types). gray-matter parses YAML dates as Date objects, and the
// survey CSV produces numeric fields; clean() coerces everything to string
// so neither source needs per-call coercion.

export function flatTags(tags) {
  return Array.isArray(tags) ? tags.join(',') : (tags ?? '')
}

// Strip undefined/null/empty and coerce all remaining values to strings.
// 0 and false are preserved as "0" / "false" (not stripped as falsy).
export function clean(obj) {
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue
    const s = toMossString(v)
    if (s === '') continue
    out[k] = s
  }
  return out
}

function toMossString(v) {
  if (typeof v === 'string') return v
  // Date → YYYY-MM-DD so README's date-range filters ($gte, $lte) still work.
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  // Defensive fallback for unexpected arrays/objects.
  return JSON.stringify(v)
}
