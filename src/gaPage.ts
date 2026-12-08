// GA page_location / page_referrer for the toys (shared file, copied into each repo; pure, no imports, no DOM).
// integ.life convention since 2026-12-08 (replaces "no referrer", which made every visit Direct and lost utm tags):
// - page_location: the fixed production URL plus only the utm_* params, in a fixed order; every other param dropped.
// - page_referrer: on the first page_view of a load, the referrer's origin + '/' when it is another host
//   (never its path or query); '' for same-host, empty or unparsable referrers and for every later page_view.

const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const

/** `https://${host}${path}` plus the utm_* params found in `search` (e.g. location.search), URL-encoded. */
export function gaLocation(host: string, path: string, search: string): string {
  const from = new URLSearchParams(search)
  const keep = new URLSearchParams()
  for (const k of UTM) {
    const v = from.get(k)
    if (v) keep.set(k, v)
  }
  const q = keep.toString()
  return `https://${host}${path}${q ? `?${q}` : ''}`
}

/** document.referrer reduced to `origin + '/'` when it is another host and this is the first page_view; else ''. */
export function gaReferrer(referrer: string, hostname: string, first: boolean): string {
  if (!first || !referrer) return ''
  try {
    const u = new URL(referrer)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return ''
    return u.hostname === hostname ? '' : `${u.origin}/`
  } catch {
    return ''
  }
}
