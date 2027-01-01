import { createChimeController } from './audio.js'
import { createComponents } from './components.js'
import { EN, FR } from './constants.js'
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
      const translate = (key) => t(key)
      const subscribe = (callback) => ctx.locale.subscribe(callback)
      const useLocale = () =>
        React.useSyncExternalStore(subscribe, () => ctx.locale.getSnapshot().active)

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
