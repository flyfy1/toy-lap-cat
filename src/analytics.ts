// Google Analytics 4 for the toys (shared file, copied into each repo).
// Reuses the "Integ Games" GA4 property (games.integ.life, same integ.life account); the toys are
// told apart by page title ("Toy · …") and hostname.
// Follows the integ.life convention: production host only, consent queued first,
// no auto page_view, no ads signals, fixed titles and paths; utm_* params kept on page_location and the
// referrer's origin (other hosts only, first page_view only) as page_referrer, see gaPage.ts (2026-12-08).
import type { ToyId } from './i18n'
import { gaLocation, gaReferrer } from './gaPage'

export const MEASUREMENT_ID = 'G-FZ76Z2ZFKD' // Integ Games property; empty string turns analytics off
export const GA_ROLLUP_ID = 'G-S3SWEL5RC8' // integ.life all-sites rollup ("Integ Life Portal"), same hits as MEASUREMENT_ID
const SEND_TO = [MEASUREMENT_ID, GA_ROLLUP_ID]

/** GA page titles, after "Toy · " */
const TITLES: Record<ToyId, string> = {
  charge: 'Charge Burst',
  void: 'Void Harvest',
  smash: 'Glass Smash',
  pop: 'Chain Pop',
  knock: 'Knock on Wood',
  purr: 'Lap Cat',
  scratch: 'Scratch That',
  squish: 'Squishy Bun',
  peel: 'Peel Off',
  crunch: 'Crispy Squish',
  pour: 'Perfect Pour',
  stamp: 'Rubber Stamp',
  zip: 'Zip It',
  twirl: 'Give It a Twirl',
  yoink: 'Tablecloth Trick',
  silk: 'Smooth as Silk',
  boom: 'Light the Fuse',
  chop: 'Knife Skills',
  scoop: 'The Middle Scoop',
  skip: 'Skipping Stones',
  roll: 'Roll It Out',
  pan: 'Worry Walnuts',
  snip: 'Snip and Unfold',
  clack: 'Pass It Down',
  stack: 'Unbothered',
  sweep: 'Sweep Up',
  blow: 'Blow on It',
  fan: 'Keep Cool',
  hop: 'Wind It Up',
  fog: 'Fogged Up',
  thread: 'Thread the Needle',
  split: 'Clean Break',
  knot: 'Tangled Again',
  kick: 'Keep It Up',
  sneak: 'Still Up?',
  pack: "It'll Fit",
}

type W = Window & { dataLayer?: unknown[] }
let gtag: ((...args: unknown[]) => void) | null = null

/**
 * Internal visits (the owner's own devices): a copy of internalVisit() in gtm.ts, kept here because gtm.ts is a
 * lazy chunk loaded only after gtag is set up. Same cookie string, same regex (test/gtm.test.ts checks they match).
 * `?internal=1` writes `integ_internal=1` for all of .integ.life, `?internal=0` removes it; true while it is set.
 */
function internalVisit(w: Window): boolean {
  try {
    const flag = new URLSearchParams(w.location.search).get('internal')
    const cookie = (value: string, age: number) =>
      (w.document.cookie = `integ_internal=${value}; Domain=.integ.life; Path=/; Max-Age=${age}; SameSite=Lax; Secure`)
    if (flag === '0') cookie('', 0)
    else if (flag !== null) cookie('1', 63072000)
    return /(?:^|;\s*)integ_internal=1(?:;|$)/.test(w.document.cookie)
  } catch {
    return false
  }
}

export function startAnalytics(toy: ToyId) {
  const w = window as W
  // as i18n.ts toyHost (blow lives at cart.integ.life); inline so analytics.ts keeps a type-only import of i18n.ts,
  // which otherwise splits i18n into its own chunk in some toys
  const host = `${toy === 'blow' ? 'cart' : toy}.integ.life`
  if (!MEASUREMENT_ID || gtag || w.location.hostname !== host || w.top !== w.self) return
  // an internal device: no gtag, no gtag.js, no container, no engagement chunk; track() and act() stay no-ops
  if (internalVisit(w)) return
  w.dataLayer = w.dataLayer || []
  gtag = function () {
    // gtag expects the Arguments object, not an array
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments)
  }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' })
  gtag('js', new Date())
  gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false })
  // page_referrer stays set explicitly (also on config), or gtag would fall back to the full document.referrer
  const page = {
    page_location: gaLocation(host, '/', w.location.search),
    page_referrer: gaReferrer(document.referrer, w.location.hostname, true),
    page_title: `Toy · ${TITLES[toy]}`,
  }
  gtag('config', MEASUREMENT_ID, { send_page_view: false, ...page })
  gtag('config', GA_ROLLUP_ID, { send_page_view: false, ...page })
  gtag('event', 'page_view', { send_to: SEND_TO, ...page })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.append(s)
  // engagement counting (engage.ts), a small lazy chunk; act() queues until it is ready.
  // It also sends the factory standard events deep and comeback (see engage.ts).
  import('./engage').then(
    (m) => (eng = m.startEngage(toy, queued)),
    () => (queued.length = 0),
  )
  // the family GTM container and the universal events (gtm.ts), another lazy chunk. It never sends page_view;
  // it gets the same sanitized page fields as the page_view above.
  import('./gtm').then(
    (m) => m.startGtm({ ga_id: MEASUREMENT_ID, kind: 'toy', ...page }),
    () => {},
  )
}

/** Gameplay and share events (first touch, big moments, the share funnel). Numbers and fixed words only, never user text. */
export function track(event: string, params: Record<string, number | string> = {}) {
  gtag?.('event', event, { send_to: SEND_TO, ...params })
}

/** Engagement action kinds (fixed words). One act() per gesture or unit, never per frame. */
export type ActKind =
  | 'knock' | 'auto_knock' // knock
  | 'stroke' | 'chin' | 'belly' | 'trap' | 'swat' | 'knead' // purr (stroke: also scratch)
  | 'charge' | 'blew' | 'poke' | 'tap' // charge
  | 'pop' | 'wring' // pop
  | 'drag' | 'eat' | 'clear' // void
  | 'hit' | 'pane' | 'holdout' // smash
  | 'squeeze' | 'stretch' // squish
  | 'card' // scratch
  | 'peel_start' | 'peel_done' | 'relaid' | 'cling_shake' | 'cling_tap' // peel
  | 'spin' | 'fabric' // twirl
  | 'pull' | 'clean' | 'break' | 'table' // yoink
  | 'open' | 'cat' | 'puff' // silk (and 'drag', as void)
  | 'stamp_seen' | 'stamp_ok' | 'stamp_no' // stamp
  | 'zip' | 'layer' | 'snag' | 'redress' // zip
  | 'pour' | 'topup' | 'drink' // pour
  | 'strike' | 'fuse' | 'string' | 'dud' | 'hush' // boom
  | 'chop' | 'veg' | 'garlic' // chop
  | 'scoop' | 'thump' | 'melon' // scoop
  | 'fling' | 'rings' | 'far' // skip
  | 'roll' | 'wrap' | 'flour' // roll
  | 'lap' | 'bump' | 'crack' // pan
  | 'snip' | 'unfold' | 'paste' // snip
  | 'draw' | 'clack' | 'quit' // clack
  | 'place' | 'topple' | 'yawn' // stack
  | 'sweep' | 'dump' | 'under' // sweep
  | 'breath' | 'boot' | 'slap' // blow
  | 'spread' | 'snap' | 'wave' // fan
  | 'wind' | 'hop' | 'flip' // hop
  | 'wipe' | 'drip' | 'ghost' // fog
  | 'thread' | 'fray' | 'twist' // thread
  | 'split' | 'perfect' | 'behead' // split
  | 'nudge' | 'untangle' | 'pocket' // knot
  | 'kick' | 'drop' | 'bell' // kick
  | 'read' | 'duck' | 'caught' // sneak
  | 'load' | 'turn' | 'slam' // pack

let eng: ((kind: string) => void) | null = null
const queued: string[] = []

/** One meaningful action (a gesture or a unit, never a frame); counted locally, sent in batches by engage.ts. */
export function act(kind: ActKind) {
  if (eng) eng(kind)
  else if (gtag && queued.length < 500) queued.push(kind)
}
