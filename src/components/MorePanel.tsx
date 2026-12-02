import { track } from '../analytics'
import { locale, openAbout, toyHost, type LiveId, type ToyId } from '../i18n'
import { PANEL } from '../names'
import { IconInfo } from './Icons'
import { TOY_ICONS } from './ToyIcons'

/** The live toys. */
const SITES: LiveId[] = ['charge', 'void', 'smash', 'pop', 'knock', 'purr', 'squish', 'scratch', 'peel', 'twirl', 'yoink', 'silk', 'crunch', 'pour', 'scoop', 'boom', 'zip', 'stamp', 'chop', 'skip', 'pan', 'roll', 'clack', 'snip', 'stack', 'blow', 'sweep', 'hop', 'fog', 'fan', 'split', 'thread', 'knot', 'kick', 'sneak', 'pack']

/** The open More menu: every live toy with its glyph, How to play, games.integ.life, lab.integ.life (portal_go
 *  {from, to: lab, obj: more}; the lab's kit.js sends portal_arrive for ?from=<toy>). Its own chunk (names.ts and
 *  ToyIcons.tsx ride with it), fetched ahead by MoreMenu when the page is idle. */
export default function MorePanel({ current, onClose }: { current: ToyId; onClose: () => void }) {
  const T = PANEL[locale]
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/15 bg-black/60 p-1.5 backdrop-blur-md">
      {SITES.map((id) => {
        const Icon = TOY_ICONS[id]
        return (
          <a
            key={id}
            href={id === current ? undefined : `https://${toyHost(id)}`}
            className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm ${id === current ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 active:bg-white/20'}`}
          >
            <Icon />
            <span>{T[`name_${id}`]}</span>
          </a>
        )
      })}
      <button
        type="button"
        onClick={() => {
          onClose()
          openAbout()
        }}
        className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-left text-sm text-white/80 hover:bg-white/10 active:bg-white/20"
      >
        <IconInfo />
        <span>{T.about}</span>
      </button>
      <a href="https://games.integ.life" className="flex min-h-[44px] items-center rounded-xl px-3 text-xs text-white/50 hover:bg-white/10">
        {T.more_games}
      </a>
      <a
        href={`https://lab.integ.life/?from=${current}`}
        onClick={() => track('portal_go', { from: current, to: 'lab', obj: 'more' })}
        className="flex min-h-[44px] items-center rounded-xl px-3 text-xs text-white/50 hover:bg-white/10"
      >
        {T.lab}
      </a>
    </div>
  )
}
