import { APRON_SCALLOPS, HEADBAND_SCALLOPS, HEM_SCALLOPS } from './constants.js'

/** Four-pointed star path centred on (cx, cy). */
export function star(cx, cy, r) {
  const i = r * 0.36
  return (
    `M${cx} ${cy - r} L${cx + i} ${cy - i} L${cx + r} ${cy} L${cx + i} ${cy + i} ` +
    `L${cx} ${cy + r} L${cx - i} ${cy + i} L${cx - r} ${cy} L${cx - i} ${cy - i} Z`
  )
}

/** One quaver (head, stem, flag) anchored on its note head. */
export function quaver(h, x, y) {
  return h(
    'g',
    null,
    h('ellipse', {
      cx: x,
      cy: y,
      rx: 2.7,
      ry: 2.1,
      fill: '#5C86E8',
      transform: `rotate(-18 ${x} ${y})`,
    }),
    h('path', {
      d: `M${x + 2.5} ${y - 0.4} L${x + 2.5} ${y - 9.6}`,
      fill: 'none',
      stroke: '#5C86E8',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
    }),
    h('path', {
      d: `M${x + 2.5} ${y - 9.6} q3.4 1.4 2.9 4.8`,
      fill: 'none',
      stroke: '#5C86E8',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
    }),
  )
}

/** Wide-eyed gaze: sclera, iris gradient, pupil, two highlights, lash line. */
export function openEye(h, cx, cy) {
  return h(
    'g',
    null,
    h('ellipse', { cx, cy, rx: 8.4, ry: 9.6, fill: '#FFFFFF' }),
    h('ellipse', { cx, cy: cy + 0.4, rx: 7.5, ry: 8.9, fill: 'url(#chan-eye)' }),
    h('ellipse', { cx, cy: cy + 0.9, rx: 3.3, ry: 4.9, fill: '#0B1330' }),
    h('circle', { cx: cx - 2.6, cy: cy - 3.8, r: 2.8, fill: '#FFFFFF' }),
    h('circle', { cx: cx + 2.7, cy: cy + 3.4, r: 1.4, fill: '#FFFFFF', opacity: 0.9 }),
    h('ellipse', { cx, cy: cy + 5.4, rx: 3.2, ry: 1.8, fill: '#A8CCFF', opacity: 0.6 }),
    h('path', {
      d: `M${cx - 8.6} ${cy - 2.4} A 8.9 10 0 0 1 ${cx + 8.6} ${cy - 2.4}`,
      fill: 'none',
      stroke: '#141C3E',
      strokeWidth: 2.6,
      strokeLinecap: 'round',
    }),
  )
}

/** Sleepy lash line: a soft downward curve. */
export function closedEye(h, cx, cy) {
  return h('path', {
    d: `M${cx - 7.4} ${cy - 0.8} q7.4 6.2 14.8 0`,
    fill: 'none',
    stroke: '#141C3E',
    strokeWidth: 2.8,
    strokeLinecap: 'round',
  })
}

/** Delighted ^^ eye. */
export function happyEye(h, cx, cy) {
  return h('path', {
    d: `M${cx - 7.6} ${cy + 2.4} q7.6 -8.2 15.2 0`,
    fill: 'none',
    stroke: '#141C3E',
    strokeWidth: 2.8,
    strokeLinecap: 'round',
  })
}

/** The apron emblem: a tiny whale, the only nod to the mascot at this size. */
export function whaleMark(h) {
  return h(
    'g',
    null,
    h('path', {
      d: 'M53.6 88 C55 83.8 60 83 62.8 85.2 C65.4 87.2 64.4 90 61 90.6 C57.4 91.2 54.6 90.2 53.6 88 Z',
      fill: '#2F5BD0',
    }),
    h('path', { d: 'M63.6 85.4 l5.2 -2.8 l-1 3.6 l2.8 2.8 l-5.2 -0.6 Z', fill: '#2F5BD0' }),
    h('circle', { cx: 56.6, cy: 87.2, r: 0.8, fill: '#FFFFFF' }),
    h('path', {
      d: 'M56.6 82.8 q-0.8 -1.8 0.4 -2.6',
      fill: 'none',
      stroke: '#2F5BD0',
      strokeWidth: 1,
      strokeLinecap: 'round',
    }),
    h('circle', { cx: 58.6, cy: 80.6, r: 0.7, fill: '#2F5BD0' }),
  )
}

/**
 * Create the character renderer bound to `React.createElement`. Everything is
 * drawn once; the CSS sheet decides what is visible and what moves. All
 * coordinates live in a 120x120 view box.
 */
export function createArt(h) {
  // The SVG tree is 100% static; CSS handles all phase visibility and motion.
  // Cache the React element tree per `h` instance to avoid recreating 167 VNodes
  // on every re-render.
  let cached = null
  return function art() {
    if (cached !== null) return cached
    cached = h(
      'svg',
      {
        className: 'chan-art',
        viewBox: '0 0 120 120',
        width: 96,
        height: 96,
        focusable: 'false',
        'aria-hidden': 'true',
      },
      h(
        'defs',
        null,
        h(
          'linearGradient',
          { id: 'chan-hair', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-h0' }),
          h('stop', { offset: '40%', className: 'chan-h1' }),
          h('stop', { offset: '72%', className: 'chan-h2' }),
          h('stop', { offset: '100%', className: 'chan-h3' }),
        ),
        h(
          'radialGradient',
          { id: 'chan-glow', cx: '0.5', cy: '0.5', r: '0.5' },
          h('stop', { offset: '0%', stopColor: '#4D6BFE', stopOpacity: 0.18 }),
          h('stop', { offset: '70%', stopColor: '#4D6BFE', stopOpacity: 0.05 }),
          h('stop', { offset: '100%', stopColor: '#4D6BFE', stopOpacity: 0 }),
        ),
        h(
          'linearGradient',
          { id: 'chan-bangs', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-b0' }),
          h('stop', { offset: '100%', className: 'chan-b1' }),
        ),
        h(
          'linearGradient',
          { id: 'chan-dress', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-d0' }),
          h('stop', { offset: '100%', className: 'chan-d1' }),
        ),
        h(
          'linearGradient',
          { id: 'chan-eye', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', stopColor: '#0E1B45' }),
          h('stop', { offset: '55%', stopColor: '#3E6FE0' }),
          h('stop', { offset: '100%', stopColor: '#8FC0FF' }),
        ),
        h(
          'linearGradient',
          { id: 'chan-fin', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', stopColor: '#2A376E' }),
          h('stop', { offset: '100%', stopColor: '#5C7FE2' }),
        ),
        h(
          'linearGradient',
          { id: 'chan-fluke', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', stopColor: '#5F8CEA' }),
          h('stop', { offset: '100%', stopColor: '#C6DCFF' }),
        ),
      ),

      // Soft halo, then the grounding shadow.
      h('circle', { cx: 60, cy: 64, r: 46, fill: 'url(#chan-glow)' }),
      h('ellipse', { cx: 60, cy: 114.5, rx: 16, ry: 2.4, fill: '#7FA8F5', opacity: 0.12 }),

      h(
        'g',
        { className: 'chan-body' },

        // Whale fluke, behind everything.
        h(
          'g',
          { className: 'chan-tail' },
          h('path', {
            d: 'M77 94 C84 92 89 95 93 98',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 5.5,
            strokeLinecap: 'round',
          }),
          h('ellipse', {
            cx: 93,
            cy: 96,
            rx: 9,
            ry: 5.2,
            fill: 'url(#chan-fluke)',
            transform: 'rotate(-30 93 96)',
          }),
          h('ellipse', {
            cx: 95,
            cy: 106.5,
            rx: 8,
            ry: 4.4,
            fill: 'url(#chan-fluke)',
            transform: 'rotate(24 95 106.5)',
          }),
          h('path', {
            d: 'M87 99 C89 97.6 91 97 93 97',
            fill: 'none',
            stroke: '#EAF2FF',
            strokeWidth: 1.4,
            strokeLinecap: 'round',
            opacity: 0.6,
          }),
        ),

        // Hair mass, behind the body.
        h(
          'g',
          { className: 'chan-hairback' },
          h('path', {
            d:
              'M60 15 C79 15 93 29 92 49 C91 63 97 75 94 88 C91 99 80 101 75 94 ' +
              'C71 88 67 85 60 85 C53 85 49 88 45 94 C40 101 29 99 26 88 C23 75 29 63 28 49 ' +
              'C27 29 41 15 60 15 Z',
            fill: 'url(#chan-hair)',
          }),
          h('path', {
            d: 'M44 30 C50 24 62 22 70 26',
            fill: 'none',
            stroke: '#8FB6F8',
            strokeWidth: 3,
            strokeLinecap: 'round',
            opacity: 0.35,
          }),
        ),

        // Legs and shoes.
        h('rect', { x: 51.5, y: 103, width: 7.5, height: 7, rx: 3.4, fill: '#F7FAFF' }),
        h('rect', { x: 61, y: 103, width: 7.5, height: 7, rx: 3.4, fill: '#F7FAFF' }),
        h('ellipse', { cx: 55.2, cy: 110.6, rx: 7, ry: 4.2, fill: '#1B2347' }),
        h('ellipse', { cx: 64.8, cy: 110.6, rx: 7, ry: 4.2, fill: '#1B2347' }),
        h('path', {
          d: 'M50.4 108.8 q4.8 -1.8 9.6 0',
          fill: 'none',
          stroke: '#414B8C',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M60 108.8 q4.8 -1.8 9.6 0',
          fill: 'none',
          stroke: '#414B8C',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
        }),

        // Skirt, petticoat frill, bodice.
        h('path', {
          d: 'M43 84 C38 91 33 99 30.5 103 C44 106.5 76 106.5 89.5 103 C87 99 82 91 77 84 Z',
          fill: 'url(#chan-dress)',
        }),
        h('path', {
          d: 'M52 92 L49.4 104 M60 92 L60 105 M68 92 L70.6 104',
          fill: 'none',
          stroke: '#4A57A0',
          strokeWidth: 1.2,
          opacity: 0.75,
        }),
        h('path', {
          d: 'M30.5 102 C44 105.6 76 105.6 89.5 102 L90.5 104.2 C76 107.8 44 107.8 29.5 104.2 Z',
          fill: '#F7FAFF',
        }),
        HEM_SCALLOPS.map((x) =>
          h('circle', { key: `hem-${x}`, cx: x, cy: 104.6, r: 2.2, fill: '#F7FAFF' }),
        ),
        h('path', {
          d: 'M48 72 C47.5 79 45.5 84 43.5 88 C52 91.5 68 91.5 76.5 88 C74.5 84 72.5 79 72 72 Z',
          fill: 'url(#chan-dress)',
        }),

        // Apron, its frill, and the whale emblem.
        h('path', {
          d: 'M52 74 C52 83 49.5 92 47.5 98.5 C53 100.5 67 100.5 72.5 98.5 C70.5 92 68 83 68 74 Z',
          fill: '#F8FBFF',
        }),
        APRON_SCALLOPS.map((x) =>
          h('circle', { key: `apron-${x}`, cx: x, cy: 99.6, r: 1.9, fill: '#F8FBFF' }),
        ),
        whaleMark(h),

        // Collar and ribbon.
        h('path', {
          d: 'M49 71 C53 77 67 77 71 71 L71 74 C67 79 53 79 49 74 Z',
          fill: '#F8FBFF',
        }),
        h('path', { d: 'M58.6 76.6 l-3.4 -2.2 l0.4 4.2 Z', fill: '#5C86E8' }),
        h('path', { d: 'M61.4 76.6 l3.4 -2.2 l-0.4 4.2 Z', fill: '#5C86E8' }),
        h('circle', { cx: 60, cy: 76.4, r: 1.4, fill: '#4C7DE8' }),

        // Puff sleeves.
        h('circle', { cx: 44.5, cy: 79, r: 7.2, fill: 'url(#chan-dress)' }),
        h('circle', { cx: 75.5, cy: 79, r: 7.2, fill: 'url(#chan-dress)' }),
        h('path', {
          d: 'M38.6 82.6 C41 84.8 48 84.8 50.4 82.6',
          fill: 'none',
          stroke: '#F8FBFF',
          strokeWidth: 2.4,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M69.6 82.6 C72 84.8 79 84.8 81.4 82.6',
          fill: 'none',
          stroke: '#F8FBFF',
          strokeWidth: 2.4,
          strokeLinecap: 'round',
        }),

        // Hands, in front of the dress so they can clap; `chan-hand-up` is the
        // waiting pose, drawn beside the head and shown only in `wait`.
        h(
          'g',
          { className: 'chan-hand-l' },
          h('path', {
            d: 'M45 86.8 L42.6 92.4',
            fill: 'none',
            stroke: '#FFE6D6',
            strokeWidth: 5.2,
            strokeLinecap: 'round',
          }),
          h('circle', { cx: 45.2, cy: 87.4, r: 2.3, fill: '#F8FBFF' }),
          h('circle', {
            cx: 42.2,
            cy: 94.2,
            r: 4.2,
            fill: '#FFE6D6',
            stroke: '#E8AE99',
            strokeWidth: 0.7,
          }),
        ),
        h(
          'g',
          { className: 'chan-hand-r' },
          h('path', {
            d: 'M75 86.8 L77.4 92.4',
            fill: 'none',
            stroke: '#FFE6D6',
            strokeWidth: 5.2,
            strokeLinecap: 'round',
          }),
          h('circle', { cx: 74.8, cy: 87.4, r: 2.3, fill: '#F8FBFF' }),
          h('circle', {
            cx: 77.8,
            cy: 94.2,
            r: 4.2,
            fill: '#FFE6D6',
            stroke: '#E8AE99',
            strokeWidth: 0.7,
          }),
        ),
        h(
          'g',
          { className: 'chan-hand-up' },
          h('path', {
            d: 'M75.4 84 C75.6 74 79.4 64 84.4 59',
            fill: 'none',
            stroke: '#FFE6D6',
            strokeWidth: 5,
            strokeLinecap: 'round',
          }),
          h('circle', { cx: 84.4, cy: 59, r: 2.2, fill: '#F8FBFF' }),
          h('circle', {
            cx: 86.2,
            cy: 55.4,
            r: 4.2,
            fill: '#FFE6D6',
            stroke: '#E8AE99',
            strokeWidth: 0.7,
          }),
        ),

        // Whale-fin ears, then the face.
        h('path', {
          d: 'M33 45.5 C25 41 15 40.5 10.5 43.5 C8.6 50 14 58 22 58.4 C28.5 58.6 32.4 53 33 47 Z',
          fill: 'url(#chan-fin)',
        }),
        h('path', {
          d: 'M27 46.6 L13 45.4 M27.5 50.6 L13.6 52.8',
          fill: 'none',
          stroke: '#8FB6F8',
          strokeWidth: 1.1,
          strokeLinecap: 'round',
          opacity: 0.55,
        }),
        h('path', {
          d: 'M87 45.5 C95 41 105 40.5 109.5 43.5 C111.4 50 106 58 98 58.4 C91.5 58.6 87.6 53 87 47 Z',
          fill: 'url(#chan-fin)',
        }),
        h('path', {
          d: 'M93 46.6 L107 45.4 M92.5 50.6 L106.4 52.8',
          fill: 'none',
          stroke: '#8FB6F8',
          strokeWidth: 1.1,
          strokeLinecap: 'round',
          opacity: 0.55,
        }),
        h('ellipse', { cx: 60, cy: 54, rx: 20, ry: 18.6, fill: '#FFE6D6' }),
        h('ellipse', { cx: 39.5, cy: 61, rx: 5.2, ry: 2.6, fill: '#FF9FB4', opacity: 0.45 }),
        h('ellipse', { cx: 80.5, cy: 61, rx: 5.2, ry: 2.6, fill: '#FF9FB4', opacity: 0.45 }),

        h('g', { className: 'chan-eyes-open' }, openEye(h, 49.4, 55), openEye(h, 70.6, 55)),
        h('g', { className: 'chan-eyes-closed' }, closedEye(h, 49.4, 55), closedEye(h, 70.6, 55)),
        h('g', { className: 'chan-eyes-happy' }, happyEye(h, 49.4, 55), happyEye(h, 70.6, 55)),

        h('ellipse', {
          className: 'chan-mouth-smile',
          cx: 60,
          cy: 66.4,
          rx: 2.9,
          ry: 1.7,
          fill: '#8E3E52',
        }),
        h(
          'g',
          { className: 'chan-mouth-sing' },
          h('ellipse', { cx: 60, cy: 66.8, rx: 3.8, ry: 4.4, fill: '#8E3E52' }),
          h('ellipse', { cx: 60, cy: 68.8, rx: 2.8, ry: 1.8, fill: '#F08CA0' }),
        ),

        // Fringe, then the ahoge, then the headband over both.
        h('path', {
          d:
            'M33 50 C33 28 45 20 60 20 C75 20 87 28 87 50 ' +
            'C85 45 82 43 78 44 C79 48 76 51 72 51 C70 47 66 46.5 60 46.5 ' +
            'C54 46.5 50 47 48 51 C44 51 41 48 42 44 C38 43 35 45 33 50 Z',
          fill: 'url(#chan-bangs)',
        }),
        h('path', {
          d: 'M60.4 18.4 C56.2 10.6 61.4 3.6 68.6 5.6 C71.8 6.5 71.6 10.4 68.8 10.2',
          fill: 'none',
          className: 'chan-ink',
          strokeWidth: 4.2,
          strokeLinecap: 'round',
        }),

        // Maid headband: a band against the crown, its lace edge, then the
        // long side locks that tuck its ends away.
        h('path', {
          d: 'M37 47 C38 30 47 22.5 60 22.5 C73 22.5 82 30 83 47',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 6,
          strokeLinecap: 'round',
        }),
        HEADBAND_SCALLOPS.map(([x, y]) =>
          h('circle', { key: `lace-${x}-${y}`, cx: x, cy: y, r: 3.4, fill: '#FFFFFF' }),
        ),
        h('path', {
          d:
            'M35 44 C30 58 32 72 28 86 C26 94 29 100 34 99 C39 98 39 91 38 84 ' +
            'C36 70 40 56 42 46 Z',
          fill: 'url(#chan-hair)',
        }),
        h('path', {
          d:
            'M85 44 C90 58 88 72 92 86 C94 94 91 100 86 99 C81 98 81 91 82 84 ' +
            'C84 70 80 56 78 46 Z',
          fill: 'url(#chan-hair)',
        }),

        // Bow, pinned on the band.
        h('path', { d: 'M79 30 C73 25 68 28 70 33 C71.5 36.5 76 35 79 33 Z', fill: '#6FA8F5' }),
        h('path', { d: 'M81 30 C86 24 91 27 89 32.5 C87.8 36 84 35.4 81 33 Z', fill: '#8FBCFA' }),
        h('circle', { cx: 80, cy: 31.6, r: 2.8, fill: '#4C7DE8' }),
      ),

      // Effects, outside the body group so they do not bob with her.
      h(
        'g',
        { className: 'chan-zzz' },
        h('path', { className: 'chan-z chan-z1', d: 'M86 44 h6.6 l-6.6 6.6 h6.6' }),
        h('path', { className: 'chan-z chan-z2', d: 'M93.5 32 h8.4 l-8.4 8.4 h8.4' }),
        h('path', { className: 'chan-z chan-z3', d: 'M102 18 h10.4 l-10.4 10.4 h10.4' }),
      ),

      h(
        'g',
        { className: 'chan-bubbles' },
        h('circle', { className: 'chan-bubble chan-b1', cx: 97, cy: 92, r: 2.6 }),
        h('circle', { className: 'chan-bubble chan-b2', cx: 105, cy: 80, r: 1.9 }),
        h('circle', { className: 'chan-bubble chan-b3', cx: 111, cy: 68, r: 3.1 }),
      ),

      h(
        'g',
        { className: 'chan-notes' },
        h('g', { className: 'chan-note chan-note-a' }, quaver(h, 26, 40)),
        h('g', { className: 'chan-note chan-note-b' }, quaver(h, 100, 28)),
      ),

      h(
        'g',
        { className: 'chan-q' },
        h('path', { d: 'M84.4 41.6 l-3.2 3.8 l4.6 -1 Z', fill: '#FFFFFF' }),
        h('circle', { cx: 90, cy: 36, r: 8.4, fill: '#FFFFFF', stroke: '#4C7DE8', strokeWidth: 1.6 }),
        h('path', {
          d: 'M87.2 33.4 q0 -3.2 2.9 -3.2 q2.9 0 2.9 2.7 q0 2.1 -2.9 2.9 v1.4',
          fill: 'none',
          stroke: '#4C7DE8',
          strokeWidth: 1.9,
          strokeLinecap: 'round',
        }),
        h('circle', { cx: 90, cy: 40.4, r: 1.15, fill: '#4C7DE8' }),
      ),

      h(
        'g',
        { className: 'chan-sparkles' },
        h('path', { className: 'chan-sparkle chan-sparkle-a', d: star(34, 30, 4.2), fill: '#FFD54A' }),
        h('path', { className: 'chan-sparkle chan-sparkle-b', d: star(92, 22, 4.6), fill: '#FFE9A3' }),
        h('path', { className: 'chan-sparkle chan-sparkle-c', d: star(60, 10, 3.4), fill: '#FFFFFF' }),
        h('path', { className: 'chan-sparkle chan-sparkle-d', d: star(24, 50, 3), fill: '#FFD54A' }),
      ),
    )
    return cached
  }
}
