import { createChimeController } from './audio.js'
import { createComponents } from './components.js'
import { EN, FR, detectLocale, translateFor } from './constants.js'
import { CSS } from './styles.js'
import { createArt, createRiceBowl } from './svg.js'

/** Create the DSH browser bundle plugin descriptor. */
export function createPlugin(React, win) {
  const h = React.createElement
  const art = createArt(h)
  const riceBowl = createRiceBowl(h)
  const audio = createChimeController(win)
  const { DockChan, ChimeWatcher, SpotOverlay } = createComponents(React, { CSS, art, riceBowl, audio, win })

  return {
    inject: ['slots', 'locale'],
    apply(ctx) {
      const t = ctx.locale.bind('deepseek-chan')
      ctx.effect(() => ctx.locale.register('deepseek-chan', 'en', EN))
      ctx.effect(() => ctx.locale.register('deepseek-chan', 'fr', FR))
      ctx.effect(() => () => audio.dispose())
      const readActive = () => {
        try {
          return ctx.locale.getSnapshot()?.active ?? ''
        } catch {
          return ''
        }
      }
      const translate = (key) => {
        const lang = detectLocale(readActive(), win)
        const value = t(key)
        if (typeof value !== 'string' || value.length === 0 || value === key) {
          return translateFor(lang, key)
        }
        // If DSH missed a regional tag (e.g. `fr-FR` fell back to English copy), serve the detected language.
        if (lang === 'fr' && value === EN[key] && FR[key] !== EN[key]) return FR[key]
        if (lang === 'en' && value === FR[key] && EN[key] !== FR[key]) return EN[key]
        return value
      }
      const subscribe = (callback) => ctx.locale.subscribe(callback)
      const useLocale = () => React.useSyncExternalStore(subscribe, readActive)

      ctx.slots.inject('conversation.composer.dock', () =>
        ctx.slots.register(
          {
            name: 'conversation.composer.dock',
            id: 'deepseek-chan',
            order: 5,
            label: () => translate('label'),
          },
          (props) => h(DockChan, { ...props, t: translate, useLocale }),
        ),
      )

      // The chime is not the dock's: it must follow every session, including
      // the background ones whose green badge lights up in the sidebar.
      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          { name: 'shell.overlay', id: 'deepseek-chan.chime', order: 95 },
          (props) => h(ChimeWatcher, props),
        ),
      )

      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          { name: 'shell.overlay', id: 'deepseek-chan.overlay', order: 96 },
          (props) => h(SpotOverlay, { ...props, t: translate, useLocale }),
        ),
      )
    },
  }
}
