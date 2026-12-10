import { FamilyBar } from '@integ-life/ui'
import '@integ-life/ui/styles.css'
import '../family.css'
import { chooseLocale, locale, LOCALES, tx, type Locale, type ToyId } from '../i18n'

/** Each language by its own name. */
const NATIVE: Record<Locale, string> = { en: 'English', 'zh-CN': '简体中文', es: 'Español', fr: 'Français', ja: '日本語' }

/** The Integ.Life family pill (@integ-life/ui FamilyBar, variant="floating"): the product switcher (the registry's
 *  single "Toys" entry) and the language menu, as one small capsule in the shared bottom-right column above
 *  Share / More (MoreMenu.tsx), so it never sits on a toy's own top-corner UI. No accounts, so no Sign in; no
 *  appearance (each toy has one look). Its own chunk with the package CSS, loaded by MoreMenu after first paint. */
export default function FamilyPill({ toy, light }: { toy: ToyId; light: boolean }) {
  return (
    <div className={`toy-family ${light ? 'toy-family--light' : 'toy-family--dark'}`}>
      <FamilyBar
        variant="floating"
        product="toys"
        name={tx(`name_${toy}`) || 'Toys'}
        homeHref="https://integ.life/sites/#toys"
        locale={locale}
        appearance={false}
        language={{
          value: locale,
          options: LOCALES.map((l) => ({ value: l, label: NATIVE[l] })),
          onChange: (v: string) => v !== locale && chooseLocale(v as Locale),
        }}
      />
    </div>
  )
}
