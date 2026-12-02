/** One glyph per toy, same style as Icons.tsx (20 px, 1.75 px stroke, currentColor). A file of its own so the
 *  More menu's list of glyphs loads with the menu (MorePanel) and stays out of each toy's main bundle. */
import type { JSX } from 'react'
import type { LiveId } from '../i18n'

const S = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

// ---------- one glyph per toy ----------

/** charge: a pufferfish puffed into a spiky ball (eye and tail, so it never reads as a sun). */
export const IconCharge = () => (
  <svg {...S}>
    <circle cx="10.5" cy="12" r="6" />
    <path d="m16.4 12 4.4-3.4v6.8Z" />
    <path d="M10.5 3.4V6M10.5 18v2.6M4.4 5.9l1.8 1.8M4.4 18.1l1.8-1.8M1.9 12h2.6M15.2 6.3l1-1.4M15.2 17.7l1 1.4" />
    <circle cx="8.3" cy="10.6" r="0.55" fill="currentColor" />
  </svg>
)
/** void: a dark ring with a tilted accretion ellipse. */
export const IconVoid = () => (
  <svg {...S}>
    <circle cx="12" cy="12" r="4.6" />
    <ellipse cx="12" cy="12" rx="9.6" ry="3.4" transform="rotate(-22 12 12)" />
  </svg>
)
/** smash: a pane with a crack running through it. */
export const IconSmash = () => (
  <svg {...S}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="m4 10.5 4.2 1.3 2.3-3.3 2.4 4.8 3.2-1.6L20 15" />
    <path d="m10.5 8.5-.9-4.5M12.9 13.3l-1.2 6.7" />
  </svg>
)
/** pop: three bubbles packed in a hex. */
export const IconPop = () => (
  <svg {...S}>
    <circle cx="8.3" cy="9" r="3.7" />
    <circle cx="15.7" cy="9" r="3.7" />
    <circle cx="12" cy="15.4" r="3.7" />
  </svg>
)
/** knock: the wooden fish, in outline. */
export const IconKnock = () => (
  <svg {...S}>
    <path d="M16 12c-1.9 3-4.4 4.9-7.6 4.9S3.6 15.1 2.6 12c1-3.1 3.2-4.9 5.8-4.9S14.1 9 16 12Zm0 0 5-3.8v7.6Z" />
    <circle cx="6.4" cy="11.2" r="0.55" fill="currentColor" />
    <path d="M10 9.4c.7 1.6.7 3.6 0 5.2" />
  </svg>
)
/** purr: a cat's head. */
export const IconPurr = () => (
  <svg {...S}>
    <path d="M5 9.5 4.6 3.8l4.5 3.1a8.6 8.6 0 0 1 5.8 0l4.5-3.1-.4 5.7c.7 1.1 1 2.3 1 3.6 0 4.2-3.6 7-8 7s-8-2.8-8-7c0-1.3.3-2.5 1-3.6Z" />
    <path d="M9.3 12.6v.6M14.7 12.6v.6M11 15.6l1 .7 1-.7" />
  </svg>
)

/** squish: a soft bun sitting on the table, with a tiny face. */
export const IconSquish = () => (
  <svg {...S}>
    <path d="M3.6 17.2c-.9-4.6 3-9.4 8.4-9.4s9.3 4.8 8.4 9.4c-.2 1-1 1.6-2 1.6H5.6c-1 0-1.8-.6-2-1.6Z" />
    <path d="M9.4 13.4v.4M14.6 13.4v.4M11 15.4c.3.5.7.5 1 0 .3.5.7.5 1 0" />
  </svg>
)

/** scratch: a card with a zigzag scratched through its panel. */
export const IconScratch = () => (
  <svg {...S}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M7.5 9.5 10 13l2.2-3.5 2.3 3.5 2-3.5" />
  </svg>
)

/** peel: a rounded rectangle with its corner folded back. */
export const IconPeel = () => (
  <svg {...S}>
    <path d="M13.5 20.5H7.5A2.5 2.5 0 0 1 5 18V6a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 6v8" />
    <path d="M19 14l-5.5 6.5" />
    <path d="M19 14c-2.6-.2-4.7.4-5.5 1.6-.6 1-.5 2.8 0 4.9" />
  </svg>
)

/** crunch: a rounded block, its crust cracked off one corner. */
export const IconCrunch = () => (
  <svg {...S}>
    <path d="M13 5h5a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4" />
    <path d="M3 12V8a3 3 0 0 1 3-3h4l1.4 2.6L9 9.4l1.8 2.2L8 13.8" />
    <path d="M6.6 9h.01M16.5 9.5h.01M14 14.5h.01M17.5 15.5h.01" />
  </svg>
)

/** pour: a tilted bottle neck over a glass. */
export const IconPour = () => (
  <svg {...S}>
    <path d="M14.2 3.2 21 6.8l-1.4 2.6-4.9-.6-3.3 1.6" />
    <path d="M14.2 3.2 11.4 10.4" />
    <path d="M6 13h9l-1 8H7z" />
    <path d="M10.5 11v1.5" />
  </svg>
)

/** scoop: a melon wedge, two seeds. */
export const IconScoop = () => (
  <svg {...S}>
    <path d="M3 8a9 9 0 0 0 18 0z" />
    <path d="M5.4 8a6.6 6.6 0 0 0 13.2 0" />
    <path d="M10 11v.5M14 11v.5M12 13.5v.5" />
  </svg>
)

/** stamp: a handle over a short bar. */
export const IconStamp = () => (
  <svg {...S}>
    <circle cx="12" cy="5.5" r="2.5" />
    <path d="M10.8 8v4.5M13.2 8v4.5" />
    <path d="M5.5 12.5h13v3.5h-13z" />
    <path d="M5 20h14" />
  </svg>
)

/** zip: a vertical line of teeth with a slider. */
export const IconZip = () => (
  <svg {...S}>
    <path d="M12 3v4M12 17v4" />
    <path d="M10 4.5h1.2M12.8 6h1.2M10 18h1.2M12.8 19.5h1.2" />
    <path d="M9.5 8h5l-.8 6h-3.4z" />
    <path d="M12 14v3" />
  </svg>
)

/** twirl: a skirt flaring out from its waistband. */
export const IconTwirl = () => (
  <svg {...S}>
    <path d="M9 5h6" />
    <path d="M9 5 3.5 17q8.5 3 17 0L15 5" />
    <path d="M12 5.5v13M9.5 6 7 18.5M14.5 6l2.5 12.5" />
  </svg>
)

/** yoink: a table, one cup left standing, the cloth flying off to the side. */
export const IconYoink = () => (
  <svg {...S}>
    <path d="M3 14h13M5 14v6m9-6v6M9 14v-3h4v3m3 0q3-1 5.5 2" />
  </svg>
)

/** silk: a rail with a curtain drawn back in soft folds beside a window pane. */
export const IconSilk = () => (
  <svg {...S}>
    <path d="M3 4h18M5 4q-1 8 1.5 16M8 4q-1 8 1 16M13 7h7v9h-7zM16.5 7v9M13 11.5h7" />
  </svg>
)

/** boom: a firecracker with its fuse lit. */
export const IconBoom = () => (
  <svg {...S}>
    <rect x="6" y="10" width="7" height="11" rx="1.5" />
    <path d="M6 13.5h7M6 18h7" />
    <path d="M9.5 10c0-2.6 1.6-4.4 4.4-5" />
    <path d="M18 2.6v1.8M18 7.6v1.8M14.6 6h1.8M19.6 6h1.8M15.7 3.7l.9.9M19.4 7.4l.9.9M20.3 3.7l-.9.9" />
  </svg>
)

/** chop: a cleaver over a cucumber and two slices. */
export const IconChop = () => (
  <svg {...S}>
    <path d="M8 3h11v8H8z" />
    <path d="M8 6H4.5" />
    <path d="M3 17h10.5" />
    <path d="M3 14.5h10.5a1.5 1.25 0 0 1 0 2.5" />
    <path d="M17 13.5v4M20 13.5v4" />
  </svg>
)

/** skip: a flat stone over two ring arcs. */
export const IconSkip = () => (
  <svg {...S}>
    <ellipse cx="13" cy="8" rx="6.5" ry="2.6" />
    <path d="M4 17.5a8 2.6 0 0 0 16 0" />
    <path d="M7.5 17.5a4.5 1.4 0 0 0 9 0" />
    <path d="M3.5 7.5l2 .6M3.8 10.4l2-.2" />
  </svg>
)

/** pan: two touching walnuts, each with its seam. */
export const IconPan = () => (
  <svg {...S}>
    <circle cx="8.5" cy="9" r="5" />
    <circle cx="15.5" cy="15" r="5" />
    <path d="M4.8 12.4c1.6-3.6 4.2-6.2 7.6-6.9" />
    <path d="M11.6 13.6c3.4.3 6.3 2.6 7.6 5.6" />
  </svg>
)

/** roll: a rolling pin across an uneven disc of dough. */
export const IconRoll = () => (
  <svg {...S}>
    <path d="M12 3.5c4.6 0 7.6 2.6 7.8 6.6.2 3.4-1.4 6-3.6 7.2M7.6 17.4C5.3 16 4 13.6 4.2 10.4 4.5 6.2 7.6 3.5 12 3.5" />
    <rect x="2.5" y="15.5" width="19" height="4.5" rx="2.25" transform="rotate(-8 12 17.75)" />
    <path d="M9 9.5h.01M14 7.5h.01M13 12h.01" />
  </svg>
)

/** clack: a rail with five balls on strings, the last one swung out. */
export const IconClack = () => (
  <svg {...S}>
    <path d="M3 4.5h18" />
    <path d="M5.5 4.5v9M9.5 4.5v9M13.5 4.5v9M17 4.5l3 7.6" />
    <circle cx="5.5" cy="15.5" r="2" />
    <circle cx="9.5" cy="15.5" r="2" />
    <circle cx="13.5" cy="15.5" r="2" />
    <circle cx="20.6" cy="13.9" r="2" />
  </svg>
)

/** snip: a pair of scissors, open, with a small folded triangle of paper between the blades. */
export const IconSnip = () => (
  <svg {...S}>
    <circle cx="5.5" cy="6.5" r="2.5" />
    <circle cx="5.5" cy="17.5" r="2.5" />
    <path d="M7.6 7.9 20.5 16.5M7.6 16.1 20.5 7.5" />
    <path d="M15 12h5.5v-4.2z" />
  </svg>
)

/** stack: a capybara's head in profile (flat top, box muzzle to the left, half-shut eye, small ear, the neck going
 *  down), a mandarin with a leaf on it. One mandarin, not two: two stacked read as an "8" at 20 px. */
export const IconStack = () => (
  <svg {...S}>
    <path d="M2.6 12.2Q2.6 9.8 5 9.8H14.6Q17.6 9.8 19 12.4L21.4 20.2H9L8.4 16.8H4.6Q2.6 16.8 2.6 14.8Z" />
    <path d="M15.4 9.7a1.4 1.4 0 0 1 2.6-.5" />
    <path d="M11.4 12.6h1.8" />
    <circle cx="4.6" cy="12.4" r="0.5" fill="currentColor" />
    <circle cx="8.4" cy="7.5" r="2.2" />
    <path d="M9.6 5.3Q9.4 3.4 11 2.8Q11.2 4.6 9.6 5.3Z" />
  </svg>
)

/** blow: a cartridge, contacts up, with three lines of breath rising off them. */
export const IconBlow = () => (
  <svg {...S}>
    <path d="M5 12.5h14V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
    <path d="M8.5 15.5h7v2.5h-7z" />
    <path d="M6.5 12.5V10h11v2.5M9.5 10v2.5M12 10v2.5M14.5 10v2.5" />
    <path d="M8.5 7q1.5-1.6 0-3.2M12 7q1.5-1.6 0-3.2M15.5 7q1.5-1.6 0-3.2" />
  </svg>
)

/** sweep: a sorghum broom seen from above (handle, binding, a fan of bristles) and the dust it has not got yet. */
export const IconSweep = () => (
  <svg {...S}>
    <path d="M2.5 2.5 7.4 7.4" />
    <path d="M6.2 9.4 9.4 6.2 19.6 10.2Q17.4 17.4 10.2 19.6Z" />
    <path d="M8.6 11.4 12 18.2M11.4 8.6l6.8 3.4M10.2 10.2l5.6 5.6" />
    <path d="M14.5 22h.01M18.5 20.5h.01M22 14.5h.01M20.5 18.5h.01" />
  </svg>
)

/** hop: a tin frog from above, legs out, with a butterfly key on its back */
export const IconHop = () => (
  <svg {...S}>
    <path d="M12 3.5c3.2 0 5 2.9 5 7.2S15 18.5 12 18.5s-5-3.5-5-7.8 1.8-7.2 5-7.2Z" />
    <path d="M7.6 8.6 4.5 7.2 4 4.6M16.4 8.6l3.1-1.4.5-2.6M7.8 14.6 4.4 13.2l1 6.3M16.2 14.6l3.4-1.4-1 6.3" />
    <path d="M10 13.2h4M10 13.2a1.2 1.2 0 1 0 0 .01M14 13.2a1.2 1.2 0 1 1 0 .01" />
  </svg>
)

/** fog: a rounded window with one curved wiped stroke and a drop under it */
export const IconFog = () => (
  <svg {...S}>
    <rect x="3.5" y="3" width="17" height="15" rx="3.2" />
    <path d="M7 11.5c1.6-2.6 3.4-2.6 5 -.6s3.4 2 5-.9" />
    <path d="M12 14.2v2.3M12 21a1.3 1.3 0 0 0 1.3-1.4c0-.9-1.3-2.3-1.3-2.3s-1.3 1.4-1.3 2.3A1.3 1.3 0 0 0 12 21Z" />
  </svg>
)

/** fan: a folding fan, five ribs and the leaf's arc, with a dot at the pivot */
export const IconFan = () => (
  <svg {...S}>
    <path d="M12 18.5 2.8 13.6A10.5 10.5 0 0 1 21.2 13.6Z" />
    <path d="M12 18.5 6.4 9.6M12 18.5V8M12 18.5l5.6-8.9" />
    <path d="M12 18.5h.01" strokeWidth={3.2} />
  </svg>
)

/** split: a pair of disposable chopsticks pulled into a narrow V, still joined at the top, with a small jag where they part */
export const IconSplit = () => (
  <svg {...S}>
    <path d="M10 3.5h4" />
    <path d="M10.2 3.5v6.2L7.6 20.5M13.8 3.5v6.2l2.6 10.8" />
    <path d="M10.2 9.7l1.1 1.3.7-1 .7 1 1.1-1.3" />
  </svg>
)

/** thread: an upright needle with its eye at the top, a thread coming in from the lower left and out through the eye */
export const IconThread = () => (
  <svg {...S}>
    <path d="M15 21V8.5M13.6 8.5V4.6a1.4 1.4 0 0 1 2.8 0v3.9" />
    <path d="M3 17.5c4.5-.2 7-6.4 10.6-9.6 1.3-1.1 3.6-.8 6 .6" />
  </svg>
)

/** knot: a cable that loops over itself once and ends in a round earbud */
export const IconKnot = () => (
  <svg {...S}>
    <path d="M2.5 18.5c4 0 7.3-.8 9.9-3.1 2.6-2.3 3.2-5.6 1-7-2.2-1.4-5.1.8-4.4 4.1.7 3.3 4.7 4.8 7.6 1.8 1.4-1.4 1.8-3.4 1.8-5.3" />
    <circle cx="18.4" cy="5.6" r="2.3" />
  </svg>
)

/** kick: a shuttlecock, three curved feathers fanning up out of a round, flat-bottomed base */
export const IconKick = () => (
  <svg {...S}>
    <path d="M11 15.5C9.6 11.6 7.6 7.8 4.8 4.6M12 15.5c-.2-4.2.1-8.4 1-12.3M13 15.5c1.5-3.8 3.8-7.2 6.6-9.9" />
    <path d="M7.2 20.6v-1.2c0-2.1 2.2-3.6 4.8-3.6s4.8 1.5 4.8 3.6v1.2Z" />
  </svg>
)

/** sneak: a crescent moon over a low quilt mound, its edge lifted on the left with a small glow under it */
export const IconSneak = () => (
  <svg {...S}>
    <path d="M18.2 3.2a3.6 3.6 0 1 0 2.9 5.4 2.8 2.8 0 1 1-2.9-5.4Z" />
    <path d="M3 19.5c.3-4 2.4-6.6 5.4-6.6 3.4 0 6.9 2.3 12.6 6.6" />
    <path d="M5.4 19.5c.3-2.2 1.2-3.6 2.4-3.6 1.2 0 2.2 1.4 2.6 3.6" />
    <path d="M2.5 19.5h19" />
  </svg>
)

/** pack: an open box from the front, its flaps out, one square thing sticking up out of it */
export const IconPack = () => (
  <svg {...S}>
    <path d="M3.5 11.5h17l-1.2 9h-14.6Z" />
    <path d="M3.5 11.5 1.8 8.6M20.5 11.5l1.7-2.9" />
    <path d="M8.5 11.5V5.2c0-.4.3-.7.7-.7h5.6c.4 0 .7.3.7.7v6.3" />
  </svg>
)

/** The More menu's glyphs, live toys only (the others export their glyph for their own use). */
export const TOY_ICONS: Record<LiveId, () => JSX.Element> = {
  charge: IconCharge,
  void: IconVoid,
  smash: IconSmash,
  pop: IconPop,
  knock: IconKnock,
  purr: IconPurr,
  squish: IconSquish,
  scratch: IconScratch,
  peel: IconPeel,
  twirl: IconTwirl,
  yoink: IconYoink,
  silk: IconSilk,
  crunch: IconCrunch,
  pour: IconPour,
  scoop: IconScoop,
  boom: IconBoom,
  zip: IconZip,
  stamp: IconStamp,
  chop: IconChop,
  skip: IconSkip,
  pan: IconPan,
  roll: IconRoll,
  clack: IconClack,
  snip: IconSnip,
  stack: IconStack,
  blow: IconBlow,
  sweep: IconSweep,
  hop: IconHop,
  fog: IconFog,
  fan: IconFan,
  split: IconSplit,
  thread: IconThread,
  knot: IconKnot,
  kick: IconKick,
  sneak: IconSneak,
  pack: IconPack,
}
