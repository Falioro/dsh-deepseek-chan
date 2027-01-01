/** Four-pointed star path centred on (cx, cy). */
export function star(cx, cy, r) {
  const i = r * 0.34
  return (
    `M${cx} ${cy - r} L${cx + i} ${cy - i} L${cx + r} ${cy} L${cx + i} ${cy + i} ` +
    `L${cx} ${cy + r} L${cx - i} ${cy + i} L${cx - r} ${cy} L${cx - i} ${cy - i} Z`
  )
}

/** Cute rounded heart path centred on (cx, cy). */
export function heart(cx, cy, s) {
  return (
    `M${cx} ${cy + s * 0.85} ` +
    `C${cx - s * 1.1} ${cy + s * 0.15} ${cx - s * 1.05} ${cy - s * 0.75} ${cx - s * 0.42} ${cy - s * 0.75} ` +
    `C${cx - s * 0.12} ${cy - s * 0.75} ${cx} ${cy - s * 0.45} ${cx} ${cy - s * 0.45} ` +
    `C${cx} ${cy - s * 0.45} ${cx + s * 0.12} ${cy - s * 0.75} ${cx + s * 0.42} ${cy - s * 0.75} ` +
    `C${cx + s * 1.05} ${cy - s * 0.75} ${cx + s * 1.1} ${cy + s * 0.15} ${cx} ${cy + s * 0.85} Z`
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
      ry: 2.05,
      className: 'chan-note-fill',
      transform: `rotate(-18 ${x} ${y})`,
    }),
    h('path', {
      d: `M${x + 2.4} ${y - 0.3} L${x + 2.4} ${y - 9.2}`,
      className: 'chan-note-stroke',
    }),
    h('path', {
      d: `M${x + 2.4} ${y - 9.2} q3.5 1.3 2.9 4.5`,
      className: 'chan-note-stroke',
    }),
  )
}

/** Big glossy oval chibi eye with flat upper lash bar and bottom iris glow. */
export function openEye(h, cx, cy, idPrefix = 'chan') {
  return h(
    'g',
    null,
    h('ellipse', { cx, cy: cy + 0.4, rx: 7.9, ry: 7.3, fill: '#FFFFFF' }),
    h('ellipse', {
      cx,
      cy: cy + 0.8,
      rx: 7.2,
      ry: 6.7,
      fill: `url(#${idPrefix}-eye)`,
      className: 'chan-ink',
      strokeWidth: 1.35,
    }),
    h('ellipse', {
      cx,
      cy: cy + 3.0,
      rx: 4.9,
      ry: 2.6,
      fill: `url(#${idPrefix}-eye-hi)`,
      opacity: 0.9,
    }),
    h('ellipse', { cx, cy: cy + 0.4, rx: 2.7, ry: 2.7, className: 'chan-ink-fill', opacity: 0.28 }),
    h('circle', { cx: cx - 2.6, cy: cy - 1.9, r: 2.2, fill: '#FFFFFF', opacity: 0.96 }),
    h('circle', { cx: cx + 2.6, cy: cy + 2.8, r: 1.05, fill: '#FFFFFF', opacity: 0.9 }),
    h('path', {
      d: `M${cx - 8.6} ${cy - 4.4} Q${cx} ${cy - 5.9} ${cx + 8.6} ${cy - 4.4}`,
      fill: 'none',
      className: 'chan-ink',
      strokeWidth: 3.0,
      strokeLinecap: 'round',
    }),
  )
}

/** Half-lidded blissfully stunned eating eye matching the giant-mouth gag. */
export function eatEye(h, cx, cy, idPrefix = 'chan') {
  return h(
    'g',
    null,
    h('ellipse', { cx, cy: cy + 0.6, rx: 7.3, ry: 4.7, fill: '#FFFFFF' }),
    h('ellipse', {
      cx,
      cy: cy + 0.7,
      rx: 6.7,
      ry: 4.4,
      fill: `url(#${idPrefix}-eye)`,
      className: 'chan-ink',
      strokeWidth: 1.55,
    }),
    h('ellipse', {
      cx,
      cy: cy + 2.5,
      rx: 4.8,
      ry: 2.0,
      fill: `url(#${idPrefix}-eye-hi)`,
      opacity: 0.95,
    }),
    // Upper-left bright white dot + tiny 4-point star sparkle in lower-right
    h('ellipse', { cx: cx - 2.6, cy: cy - 0.5, rx: 2.2, ry: 1.4, fill: '#FFFFFF', opacity: 0.96 }),
    h('path', { d: star(cx + 2.7, cy + 2.2, 1.85), fill: '#FFFFFF', opacity: 0.96 }),
    // Flat skin lid mask + thick upper lash bar cleanly clipping the top of the iris
    h('path', {
      d: `M${cx - 8.0} ${cy - 4.8} L${cx + 8.0} ${cy - 4.8} L${cx + 8.0} ${cy - 2.6} L${cx - 8.0} ${cy - 2.6} Z`,
      fill: '#FFE9DC',
    }),
    h('path', {
      d: `M${cx - 7.8} ${cy - 2.7} Q${cx} ${cy - 3.1} ${cx + 7.8} ${cy - 2.7}`,
      fill: 'none',
      className: 'chan-ink',
      strokeWidth: 2.8,
      strokeLinecap: 'round',
    }),
  )
}

/** Sleepy relaxed lash line. */
export function closedEye(h, cx, cy) {
  return h('path', {
    d: `M${cx - 7.1} ${cy - 0.6} Q${cx} ${cy + 1.3} ${cx + 7.1} ${cy - 0.6}`,
    fill: 'none',
    className: 'chan-ink',
    strokeWidth: 2.55,
    strokeLinecap: 'round',
  })
}

/** Joyful > < cheering eye. */
export function cheerEye(h, cx, cy, dir) {
  const d =
    dir === 'l'
      ? `M${cx - 5.6} ${cy - 4.2} L${cx + 4.8} ${cy + 0.2} L${cx - 5.6} ${cy + 4.4}`
      : `M${cx + 5.6} ${cy - 4.2} L${cx - 4.8} ${cy + 0.2} L${cx + 5.6} ${cy + 4.4}`
  return h('path', {
    d,
    fill: 'none',
    className: 'chan-ink',
    strokeWidth: 2.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  })
}

/** Delighted ^^ petting eye. */
export function happyEye(h, cx, cy) {
  return h('path', {
    d: `M${cx - 6.8} ${cy + 2.1} Q${cx} ${cy - 5.6} ${cx + 6.8} ${cy + 2.1}`,
    fill: 'none',
    className: 'chan-ink',
    strokeWidth: 2.65,
    strokeLinecap: 'round',
  })
}

/** The apron emblem: a tiny whale with its spout. */
export function whaleMark(h) {
  return h(
    'g',
    { transform: 'translate(61.5 95.8) scale(0.74)' },
    h('path', {
      d: 'M-5.5 0 C-4 -3.8 1.5 -4.4 4.2 -2 C6.4 -0.1 5.6 2.6 2.4 3.2 C-1.4 3.9 -4.5 2.7 -5.5 0 Z',
      className: 'chan-mark',
      stroke: 'none',
    }),
    h('path', {
      d: 'M4.6 -1.5 L8.8 -3.8 L7.9 -0.6 L9.9 1.6 L5.6 1.2 Z',
      className: 'chan-mark',
      stroke: 'none',
    }),
    h('circle', { cx: -2.8, cy: -0.4, r: 0.85, fill: '#FFFFFF' }),
    h('path', {
      d: 'M-2.2 -3.6 Q-3 -5.6 -1.8 -6.4 M-1.4 -3.6 Q-0.6 -5.5 0.5 -5.9',
      fill: 'none',
      strokeWidth: 0.95,
      strokeLinecap: 'round',
      className: 'chan-mark',
    }),
  )
}

const HEADDRESS_PLEATS = [
  'M28 45 C25 40 27 33 31 31',
  'C29 25 34 19 40 20',
  'C41 14 48 11 54 14',
  'C57 9 65 9 68 14',
  'C74 11 81 14 82 20',
  'C88 19 93 25 91 31',
  'C95 33 97 40 94 45',
  'Z',
].join(' ')

/**
 * Create the character renderer bound to `React.createElement`. Everything is
 * drawn once per ID prefix; the CSS sheet decides what is visible, which outfit
 * palette applies, and what moves. All coordinates live in a 120x120 view box.
 */
export function createArt(h) {
  const build = (idPrefix) => {
    const hair = `${idPrefix}-hair`
    const bangs = `${idPrefix}-bangs`
    const fin = `${idPrefix}-fin`
    const tail = `${idPrefix}-tail`
    const dress = `${idPrefix}-dress`
    const eye = `${idPrefix}-eye`
    const eyeHi = `${idPrefix}-eye-hi`
    const glow = `${idPrefix}-glow`

    return h(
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
          'radialGradient',
          { id: glow, cx: '0.5', cy: '0.52', r: '0.48' },
          h('stop', { offset: '0%', className: 'chan-glow-stop', stopOpacity: 0.18 }),
          h('stop', { offset: '70%', className: 'chan-glow-stop', stopOpacity: 0.05 }),
          h('stop', { offset: '100%', className: 'chan-glow-stop', stopOpacity: 0 }),
        ),
        h(
          'linearGradient',
          { id: hair, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-h0' }),
          h('stop', { offset: '36%', className: 'chan-h1' }),
          h('stop', { offset: '72%', className: 'chan-h2' }),
          h('stop', { offset: '100%', className: 'chan-h3' }),
        ),
        h(
          'linearGradient',
          { id: bangs, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-h1' }),
          h('stop', { offset: '68%', className: 'chan-h1' }),
          h('stop', { offset: '100%', className: 'chan-h2' }),
        ),
        h(
          'linearGradient',
          { id: fin, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-fin0' }),
          h('stop', { offset: '100%', className: 'chan-fin1' }),
        ),
        h(
          'linearGradient',
          { id: tail, x1: '0', y1: '0', x2: '1', y2: '0.8' },
          h('stop', { offset: '0%', className: 'chan-tail0' }),
          h('stop', { offset: '60%', className: 'chan-tail1' }),
          h('stop', { offset: '100%', className: 'chan-tail0' }),
        ),
        h(
          'linearGradient',
          { id: dress, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-dress0' }),
          h('stop', { offset: '100%', className: 'chan-dress1' }),
        ),
        h(
          'linearGradient',
          { id: eye, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-eye0' }),
          h('stop', { offset: '52%', className: 'chan-eye1' }),
          h('stop', { offset: '100%', className: 'chan-eye2' }),
        ),
        h(
          'linearGradient',
          { id: eyeHi, x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'chan-eye2', stopOpacity: 0.15 }),
          h('stop', { offset: '100%', stopColor: '#FFFFFF', stopOpacity: 0.96 }),
        ),
      ),

      // Soft halo and grounding shadow (wider puddle shadow in Big Fat Fish mode).
      h('circle', { cx: 60, cy: 64, r: 48, fill: `url(#${glow})` }),
      h('ellipse', { cx: 60, cy: 114.2, rx: 18, ry: 2.5, className: 'chan-ink-fill chan-shadow-norm', opacity: 0.18 }),
      h('ellipse', { cx: 60, cy: 114.4, rx: 31, ry: 3.6, className: 'chan-ink-fill chan-shadow-fat' }),

      h(
        'g',
        { className: 'chan-body' },

        // Continuous whale tail and forked fluke behind body.
        h(
          'g',
          { className: 'chan-tail' },
          h('path', {
            d:
              'M70 98 C85 111 104 107.5 108.5 91 C109.8 86 113.6 81.8 116.8 79.5 ' +
              'C112.6 78.9 108.2 80.7 105.0 83.8 C103.6 79.4 100.4 76.0 96.6 74.4 ' +
              'C97.8 79.2 99.8 83.2 101.4 87.2 C97.4 98.4 83.5 100.2 73.5 91.5 Z',
            fill: `url(#${tail})`,
            className: 'chan-ink',
            strokeWidth: 1.8,
            strokeLinejoin: 'round',
            strokeLinecap: 'round',
          }),
          h('path', {
            d: 'M74 97.6 C84.5 106.0 99.4 104.8 104.4 92',
            fill: 'none',
            className: 'chan-belly-stroke',
            strokeWidth: 2.1,
            strokeLinecap: 'round',
            opacity: 0.72,
          }),
        ),

        // Wavy ocean hair mass behind head and skirt.
        h(
          'g',
          { className: 'chan-hairback' },
          h('path', {
            d:
              'M35 35 C25 43 22 57 22 67 C18.5 74 15.5 82 18.5 89 ' +
              'C14.5 91.5 15.5 97.5 21.5 96.5 C19.5 101 23 104.5 28.5 100.5 ' +
              'C29 105 35 107 40 102.5 C46 105.5 74 105.5 80 102.5 ' +
              'C85 107 91 105 91.5 100.5 C97 104.5 100.5 101 98.5 96.5 ' +
              'C104.5 97.5 105.5 91.5 101.5 89 C104.5 82 101.5 74 98 67 ' +
              'C98 57 95 43 85 35 Z',
            fill: `url(#${hair})`,
            className: 'chan-ink',
            strokeWidth: 1.85,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d:
              'M27 72 C24 80 23 89 27 94 M33 78 C31 85 32 92 36 96 ' +
              'M93 72 C96 80 97 89 93 94 M87 78 C89 85 88 92 84 96',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.05,
            opacity: 0.28,
            strokeLinecap: 'round',
          }),
          h('path', {
            d: 'M24 82 C25 89 28 93 32 95 M96 82 C95 89 92 93 88 95',
            fill: 'none',
            stroke: '#FFFFFF',
            strokeWidth: 1.1,
            opacity: 0.26,
            strokeLinecap: 'round',
          }),
        ),

        // Pleated white maid headdress.
        h(
          'g',
          { className: 'chan-headdress' },
          h('path', {
            d: HEADDRESS_PLEATS,
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.85,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d:
              'M32 31 Q36 33 38.5 36.5 M40 20 Q43.5 24.5 45 28 M54 14 Q55.5 19.5 55.5 23 ' +
              'M68 14 Q66.5 19.5 66.5 23 M82 20 Q78.5 24.5 77 28 M91 31 Q87 33 84.5 36.5',
            fill: 'none',
            className: 'chan-frill-shade',
            strokeWidth: 1.75,
            strokeLinecap: 'round',
          }),
        ),

        // White ankle socks and Mary Jane shoes.
        h(
          'g',
          { className: 'chan-feet' },
          h('rect', {
            x: 47.5,
            y: 102.2,
            width: 9.2,
            height: 6.4,
            rx: 3,
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.6,
          }),
          h('rect', {
            x: 63.3,
            y: 102.2,
            width: 9.2,
            height: 6.4,
            rx: 3,
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.6,
          }),
          h('ellipse', {
            cx: 52,
            cy: 109.6,
            rx: 6.8,
            ry: 4.0,
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.65,
          }),
          h('ellipse', {
            cx: 68,
            cy: 109.6,
            rx: 6.8,
            ry: 4.0,
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.65,
          }),
          h('path', {
            d: 'M46.6 108.5 Q52 106.7 57.4 108.5',
            fill: 'none',
            className: 'chan-belly-stroke',
            strokeWidth: 1.15,
            opacity: 0.65,
          }),
          h('path', {
            d: 'M62.6 108.5 Q68 106.7 73.4 108.5',
            fill: 'none',
            className: 'chan-belly-stroke',
            strokeWidth: 1.15,
            opacity: 0.65,
          }),
          h('circle', { cx: 52, cy: 108.0, r: 0.95, className: 'chan-trim-fill' }),
          h('circle', { cx: 68, cy: 108.0, r: 0.95, className: 'chan-trim-fill' }),
        ),

        // Flared skirt and scalloped white petticoat hem.
        h(
          'g',
          { className: 'chan-skirt' },
          h('path', {
            d:
              'M33.5 97.5 C34.5 102.8 40 103.8 43.5 102 C46 104.8 52 105.2 55 103.2 ' +
              'C58 105.6 62 105.6 65 103.2 C68 105.2 74 104.8 76.5 102 ' +
              'C80 103.8 85.5 102.8 86.5 97.5 Z',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.65,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M44 82 C37.5 89 33 94.2 32.5 98 C45 102.8 75 102.8 87.5 98 C87 94.2 82.5 89 76 82 Z',
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.75,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M35.5 95 C46 99.4 74 99.4 84.5 95',
            fill: 'none',
            className: 'chan-trim',
            strokeWidth: 0.95,
            strokeDasharray: '2.4 1.6',
            opacity: 0.92,
          }),
          h('path', {
            d: 'M41.2 96.2 L38.6 94.4 L39.1 97.8 Z M41.2 96.2 L43.8 94.4 L43.3 97.8 Z',
            className: 'chan-trim-fill',
          }),
          h('path', {
            d: 'M78.8 96.2 L76.2 94.4 L76.7 97.8 Z M78.8 96.2 L81.4 94.4 L80.9 97.8 Z',
            className: 'chan-trim-fill',
          }),
        ),

        // Bodice, blouse, ruffled collar, and waist sash with gold buttons.
        h(
          'g',
          { className: 'chan-bodice' },
          h('path', {
            d: 'M46 72 C45 79 44 83.5 44 86.5 C51 89.2 69 89.2 76 86.5 C76 83.5 75 79 74 72 Z',
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.7,
          }),
          h('path', {
            d: 'M52 74 L68 74 L67 85 L53 85 Z',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.3,
          }),
          h('circle', { cx: 60, cy: 80.8, r: 0.85, className: 'chan-ink-fill' }),
          h('circle', { cx: 60, cy: 83.2, r: 0.85, className: 'chan-ink-fill' }),
          h('path', {
            d: 'M46.2 74.2 C48 77.4 52.5 78.6 56 76 L64 76 C67.5 78.6 72 77.4 73.8 74.2',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.45,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M45 84.4 C52 86.6 68 86.6 75 84.4 L75.6 88.6 C68 90.8 52 90.8 44.4 88.6 Z',
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.35,
          }),
          h('circle', { cx: 56.8, cy: 87.6, r: 1.2, className: 'chan-trim-fill' }),
          h('circle', { cx: 63.2, cy: 87.6, r: 1.2, className: 'chan-trim-fill' }),
        ),

        // Rounded scalloped white apron and whale emblem.
        h(
          'g',
          { className: 'chan-apron' },
          h('path', {
            d: 'M47 89.4 C44.2 92.6 45.2 96.4 47.8 98.6 C51.6 101.8 68.4 101.8 72.2 98.6 C74.8 96.4 75.8 92.6 73 89.4 Z',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.55,
            strokeLinejoin: 'round',
          }),
          whaleMark(h),
        ),

        // Big Fat Fish chunky belly overlay (zero scale(), strictly inside x ∈ [22, 98]).
        h(
          'g',
          { className: 'chan-fat-belly' },
          // Scalloped stretched white petticoat peeking under spherical skirt
          h('path', {
            d: 'M25 99.5 C29 107 39 108 44 105.6 C49 108.8 55 108.8 60 106.2 C65 108.8 71 108.8 76 105.6 C81 108 91 107 95 99.5 Z',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.75,
            strokeLinejoin: 'round',
          }),
          // Huge round spherical whale-maid dress dome
          h('ellipse', {
            cx: 60,
            cy: 90.5,
            rx: 35.5,
            ry: 21.5,
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.9,
          }),
          // Stretched gold embroidery trim across the big round tummy
          h('path', {
            d: 'M26.5 96.2 Q60 107.8 93.5 96.2',
            fill: 'none',
            className: 'chan-trim',
            strokeWidth: 1.15,
            strokeDasharray: '2.8 1.8',
            opacity: 0.94,
          }),
          // Giant stretched round white apron
          h('ellipse', {
            cx: 60,
            cy: 93.2,
            rx: 24.5,
            ry: 15.2,
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.65,
          }),
          // Comically stretched wide whale emblem across her round belly
          h(
            'g',
            { transform: 'translate(60 94.5) scale(1.18 0.92)' },
            h('path', {
              d: 'M-8.5 0.5 C-6 -4.5 2 -5 6 -2 C9 0.2 8 3.6 3.5 4.2 C-2 5 -7 3.6 -8.5 0.5 Z',
              className: 'chan-mark',
              stroke: 'none',
            }),
            h('path', {
              d: 'M6.2 -1.4 L11.4 -4.2 L10.2 -0.2 L12.6 2.2 L7.2 1.6 Z',
              className: 'chan-mark',
              stroke: 'none',
            }),
            h('circle', { cx: -4.2, cy: -0.4, r: 1.0, fill: '#FFFFFF' }),
            h('path', {
              d: 'M-3.5 -4.2 Q-4.5 -6.6 -2.8 -7.4 M-2.2 -4.2 Q-1.2 -6.4 0.3 -6.8',
              fill: 'none',
              strokeWidth: 1.05,
              strokeLinecap: 'round',
              className: 'chan-mark',
            }),
          ),
          // Tiny gold buttons straining on the rounded waistband
          h('circle', { cx: 52.5, cy: 79.8, r: 1.35, className: 'chan-trim-fill' }),
          h('circle', { cx: 67.5, cy: 79.8, r: 1.35, className: 'chan-trim-fill' }),
        ),

        // Neck bow with tiny accent diamond gem.
        h(
          'g',
          { className: 'chan-neckbow' },
          h('path', {
            d: 'M60 77.6 L53.6 74.8 L54.6 80.2 Z',
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.35,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M60 77.6 L66.4 74.8 L65.4 80.2 Z',
            fill: `url(#${dress})`,
            className: 'chan-ink',
            strokeWidth: 1.35,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M60 75.3 L62.1 77.6 L60 79.9 L57.9 77.6 Z',
            className: 'chan-bow1 chan-ink',
            strokeWidth: 1.15,
            strokeLinejoin: 'round',
          }),
          h('circle', {
            cx: 60,
            cy: 77.6,
            r: 2.3,
            className: 'chan-unread-dot',
          }),
        ),

        // Resting arms (double-stroke outline, cuffs, little hands).
        h(
          'g',
          { className: 'chan-arms-rest' },
          h(
            'g',
            { className: 'chan-arm-l' },
            h('path', {
              d: 'M46 77 C39.5 79.8 37.8 85.2 41.6 88.8',
              fill: 'none',
              className: 'chan-ink',
              strokeWidth: 9.2,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M46 77 C39.5 79.8 37.8 85.2 41.6 88.8',
              fill: 'none',
              stroke: `url(#${dress})`,
              strokeWidth: 5.9,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M38.9 86.2 Q41.5 84.2 44.1 86.2',
              fill: 'none',
              className: 'chan-trim',
              strokeWidth: 1.1,
              strokeLinecap: 'round',
            }),
            h('circle', { cx: 43.0, cy: 87.8, r: 2.6, fill: '#FFFFFF', className: 'chan-ink', strokeWidth: 1.3 }),
            h('circle', { cx: 44.8, cy: 87.0, r: 4.1, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.6 }),
          ),
          h(
            'g',
            { className: 'chan-arm-r' },
            h('path', {
              d: 'M74 77 C80.5 79.8 82.2 85.2 78.4 88.8',
              fill: 'none',
              className: 'chan-ink',
              strokeWidth: 9.2,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M74 77 C80.5 79.8 82.2 85.2 78.4 88.8',
              fill: 'none',
              stroke: `url(#${dress})`,
              strokeWidth: 5.9,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M81.1 86.2 Q78.5 84.2 75.9 86.2',
              fill: 'none',
              className: 'chan-trim',
              strokeWidth: 1.1,
              strokeLinecap: 'round',
            }),
            h('circle', { cx: 77.0, cy: 87.8, r: 2.6, fill: '#FFFFFF', className: 'chan-ink', strokeWidth: 1.3 }),
            h('circle', { cx: 75.2, cy: 87.0, r: 4.1, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.6 }),
          ),
        ),

        // Drooping whale-fin ears with scalloped pale belly underside.
        h(
          'g',
          { className: 'chan-fins' },
          h('path', {
            d: 'M30 43 C20 45.5 11.5 52.5 7.5 60.5 C12.5 64 22.5 62.5 30 56.8 Z',
            fill: `url(#${fin})`,
            className: 'chan-ink',
            strokeWidth: 1.8,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d:
              'M10.5 59.8 C14 57.8 18 56.6 22 55.8 C25 54.8 27.5 53.8 29 53 ' +
              'C27 56.2 24.5 58 22 58.6 C19.5 60.2 16 61.2 13 60.8 C11.5 60.8 10.8 60.4 10.5 59.8 Z',
            className: 'chan-belly chan-ink',
            strokeWidth: 1.15,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M90 43 C100 45.5 108.5 52.5 112.5 60.5 C107.5 64 97.5 62.5 90 56.8 Z',
            fill: `url(#${fin})`,
            className: 'chan-ink',
            strokeWidth: 1.8,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d:
              'M109.5 59.8 C106 57.8 102 56.6 98 55.8 C95 54.8 92.5 53.8 91 53 ' +
              'C93 56.2 95.5 58 98 58.6 C100.5 60.2 104 61.2 107 60.8 C108.5 60.8 109.2 60.4 109.5 59.8 Z',
            className: 'chan-belly chan-ink',
            strokeWidth: 1.15,
            strokeLinejoin: 'round',
          }),
        ),

        // Squished-cheek chibi head.
        h('path', {
          d:
            'M35 51 C34 40 44 30.5 60 30.5 C76 30.5 86 40 85 51 ' +
            'C88 56 88 65.5 80.5 70.6 C73 74.8 47 74.8 39.5 70.6 C32 65.5 32 56 35 51 Z',
          fill: '#FFE9DC',
          className: 'chan-ink',
          strokeWidth: 1.85,
          strokeLinejoin: 'round',
        }),

        // Soft rosy blush cheeks with hash marks.
        h(
          'g',
          { className: 'chan-blush' },
          h('ellipse', { cx: 42, cy: 65.2, rx: 5.7, ry: 3.2, fill: '#FFA8B8' }),
          h('ellipse', { cx: 78, cy: 65.2, rx: 5.7, ry: 3.2, fill: '#FFA8B8' }),
          h('path', {
            d: 'M39.5 65.8 L40.5 64.2 M41.8 66.2 L42.8 64.6 M76.5 66.2 L77.5 64.6 M78.8 65.8 L79.8 64.2',
            stroke: '#E86B86',
            strokeWidth: 0.95,
            strokeLinecap: 'round',
            opacity: 0.72,
          }),
        ),

        // Raised outer blush cheeks framing the giant open eating mouth.
        h(
          'g',
          { className: 'chan-blush-eat' },
          h('ellipse', { cx: 39.2, cy: 60.2, rx: 5.0, ry: 2.6, fill: '#FFA8B8', opacity: 0.88 }),
          h('ellipse', { cx: 80.8, cy: 60.2, rx: 5.0, ry: 2.6, fill: '#FFA8B8', opacity: 0.88 }),
          h('path', {
            d: 'M37.2 60.8 L38.2 59.2 M39.6 61.0 L40.6 59.4 M79.4 61.0 L80.4 59.4 M81.8 60.8 L82.8 59.2',
            stroke: '#E86B86',
            strokeWidth: 0.95,
            strokeLinecap: 'round',
            opacity: 0.78,
          }),
        ),

        // Puffy mochi cheeks + tiny stray rice grain glued to cheek in Big Fat Fish mode!
        h(
          'g',
          { className: 'chan-fat-cheeks' },
          h('circle', { cx: 38.2, cy: 64.2, r: 6.4, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.65 }),
          h('circle', { cx: 81.8, cy: 64.2, r: 6.4, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.65 }),
          h('ellipse', { cx: 39.2, cy: 64.8, rx: 4.8, ry: 2.9, fill: '#FF9FB4', opacity: 0.85 }),
          h('ellipse', { cx: 80.8, cy: 64.8, rx: 4.8, ry: 2.9, fill: '#FF9FB4', opacity: 0.85 }),
          // Stray cooked white rice grain on her right cheek
          h('ellipse', {
            cx: 74.8,
            cy: 65.8,
            rx: 2.6,
            ry: 1.4,
            transform: 'rotate(-24 74.8 65.8)',
            fill: '#FFFFFF',
            className: 'chan-ink',
            strokeWidth: 1.0,
          }),
        ),

        // Eyebrows.
        h(
          'g',
          { className: 'chan-brows-calm' },
          h('path', {
            d: 'M44.5 48.2 Q48.2 46.8 51.8 47.9',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.4,
            strokeLinecap: 'round',
            opacity: 0.7,
          }),
          h('path', {
            d: 'M68.2 47.9 Q71.8 46.8 75.5 48.2',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.4,
            strokeLinecap: 'round',
            opacity: 0.7,
          }),
        ),
        h(
          'g',
          { className: 'chan-brows-wait' },
          h('path', {
            d: 'M44.2 47.4 Q48 44.8 52 47.0',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.45,
            strokeLinecap: 'round',
            opacity: 0.75,
          }),
          h('path', {
            d: 'M68 47.0 Q72 44.8 75.8 47.4',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.45,
            strokeLinecap: 'round',
            opacity: 0.75,
          }),
        ),

        // Expressions.
        h('g', { className: 'chan-eyes-open' }, openEye(h, 48.2, 57.5, idPrefix), openEye(h, 71.8, 57.5, idPrefix)),
        h('g', { className: 'chan-eyes-eat' }, eatEye(h, 48.0, 53.6, idPrefix), eatEye(h, 72.0, 53.6, idPrefix)),
        h('g', { className: 'chan-eyes-closed' }, closedEye(h, 48.2, 58), closedEye(h, 71.8, 58)),
        h('g', { className: 'chan-eyes-cheer' }, cheerEye(h, 48.2, 57.5, 'l'), cheerEye(h, 71.8, 57.5, 'r')),
        h('g', { className: 'chan-eyes-happy' }, happyEye(h, 48.2, 58), happyEye(h, 71.8, 58)),

        // Mouths.
        h('path', {
          className: 'chan-mouth-smile',
          d: 'M56.8 66.8 Q60 69.4 63.2 66.8',
          fill: 'none',
          stroke: '#9B4558',
          strokeWidth: 1.65,
          strokeLinecap: 'round',
        }),
        h('circle', {
          className: 'chan-mouth-sleep',
          cx: 60,
          cy: 67.4,
          r: 2.0,
          fill: '#F09AA8',
          stroke: '#9B4558',
          strokeWidth: 1.3,
        }),
        h(
          'g',
          { className: 'chan-mouth-sing' },
          h('path', {
            d: 'M55.0 64.5 Q60 63.8 65.0 64.5 Q64.4 72.4 60 72.4 Q55.6 72.4 55.0 64.5 Z',
            fill: '#B95467',
            className: 'chan-ink',
            strokeWidth: 1.4,
            strokeLinejoin: 'round',
          }),
          h('ellipse', { cx: 60, cy: 69.6, rx: 3.4, ry: 2.2, fill: '#F59BAE' }),
        ),
        h('path', {
          className: 'chan-mouth-pet',
          d: 'M55.4 66.6 Q57.8 69.5 60 66.8 Q62.2 69.5 64.6 66.6',
          fill: 'none',
          stroke: '#9B4558',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        // Iconic giant open chibi mouth: crisp cupid-peak upper arch, coral cavity,
        // wide rounded pink tongue, and subtle open-bottom burgundy stroke inside the face.
        h(
          'g',
          { className: 'chan-mouth-eat' },
          h('path', {
            d:
              'M48.0 60.4 Q54.2 61.4 60 58.6 Q65.8 61.4 72.0 60.4 ' +
              'C76.2 65.4 74.6 73.6 60 73.9 C45.4 73.6 43.8 65.4 48.0 60.4 Z',
            fill: '#DC5670',
          }),
          // Huge soft rounded pink tongue filling lower dome
          h('path', {
            d: 'M46.4 68.4 Q60 62.0 73.6 68.4 C72.2 72.5 67.4 73.7 60 73.9 C52.6 73.7 47.8 72.5 46.4 68.4 Z',
            fill: '#F896A8',
          }),
          // Clean burgundy contour with delicate anime break at bottom center
          h('path', {
            d: 'M57.2 73.8 C45.6 73.1 43.8 65.4 48.0 60.4 Q54.2 61.4 60 58.6 Q65.8 61.4 72.0 60.4 C76.2 65.4 74.4 73.1 62.8 73.8',
            fill: 'none',
            stroke: '#8D2842',
            strokeWidth: 1.75,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          }),
        ),

        // Fluffy bangs and cheek-hugging side locks.
        h(
          'g',
          { className: 'chan-hairfront' },
          h('path', {
            d:
              'M27 57 C25 40 34 22 60 22 C86 22 95 40 93 57 ' +
              'C92 67 87.5 73.5 82.5 72.5 C85.5 64 85 51 80.5 46 ' +
              'C81.5 51 80 54.5 76.5 54 C76 48 73.5 44 68.5 42 ' +
              'C69 49 65.5 55.5 60 56.5 C56 54.5 55.5 49 54 44 ' +
              'C50 47 47.5 51 44 53.5 C44.5 49 43 46.5 40.5 45.5 ' +
              'C35.5 51 34.5 64 37.5 72.5 C32.5 73.5 28 67 27 57 Z',
            fill: `url(#${bangs})`,
            className: 'chan-ink',
            strokeWidth: 1.85,
            strokeLinejoin: 'round',
          }),
          h('ellipse', {
            cx: 47.2,
            cy: 34.4,
            rx: 3.9,
            ry: 2.2,
            transform: 'rotate(-18 47.2 34.4)',
            className: 'chan-h-hi',
            opacity: 0.78,
          }),
          h('ellipse', { cx: 59.6, cy: 31.5, rx: 5.2, ry: 2.6, className: 'chan-h-hi', opacity: 0.84 }),
          h('circle', { cx: 66.8, cy: 33.4, r: 2.0, className: 'chan-h-hi', opacity: 0.78 }),
          h('ellipse', {
            cx: 75.8,
            cy: 35.8,
            rx: 2.9,
            ry: 1.8,
            transform: 'rotate(20 75.8 35.8)',
            className: 'chan-h-hi',
            opacity: 0.68,
          }),
          h('path', {
            d: 'M59 23 Q57 26 57.5 29 M61 23 Q63 26 62.5 29',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 1.1,
            strokeLinecap: 'round',
            opacity: 0.4,
          }),
        ),

        // Sweeping ahoge curving gracefully left.
        h('path', {
          d: 'M59.5 22 C54 9.5 40 3.2 35 10.5 C42 8.2 49.5 10 54.5 16.5 C57 19.2 58.2 20.8 59.5 22 Z',
          fill: `url(#${bangs})`,
          className: 'chan-ink',
          strokeWidth: 1.75,
          strokeLinejoin: 'round',
        }),

        // Ribbon bow pinned above the right whale-fin ear.
        h(
          'g',
          { className: 'chan-headbow', transform: 'translate(88 40.5) rotate(14)' },
          h('path', {
            d: 'M0 0 C-6.2 -5.8 -10.5 -2.4 -8.8 2.5 C-7.4 5.8 -3.2 4.0 0 1.5 Z',
            className: 'chan-bow0 chan-ink',
            strokeWidth: 1.55,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M0 0 C6.2 -5.8 10.5 -2.4 8.8 2.5 C7.4 5.8 3.2 4.0 0 1.5 Z',
            className: 'chan-bow1 chan-ink',
            strokeWidth: 1.55,
            strokeLinejoin: 'round',
          }),
          h('circle', { cx: 0, cy: 0.6, r: 2.4, className: 'chan-bow-dark chan-ink', strokeWidth: 1.4 }),
          h('path', {
            className: 'chan-bond-pin',
            d: star(-1.5, -5.2, 2.8),
            fill: '#FFD54A',
            stroke: '#B57B14',
            strokeWidth: 0.7,
            strokeLinejoin: 'round',
          }),
        ),

        // Active pose arms drawn above hairfront so gestures pop clearly.
        h(
          'g',
          { className: 'chan-hand-up' },
          h('path', {
            d: 'M77 77 C86 76 92 70 95 62',
            fill: 'none',
            className: 'chan-ink',
            strokeWidth: 9.0,
            strokeLinecap: 'round',
          }),
          h('path', {
            d: 'M77 77 C86 76 92 70 95 62',
            fill: 'none',
            stroke: `url(#${dress})`,
            strokeWidth: 5.7,
            strokeLinecap: 'round',
          }),
          h('circle', { cx: 94.2, cy: 62.4, r: 2.6, fill: '#FFFFFF', className: 'chan-ink', strokeWidth: 1.35 }),
          h('circle', { cx: 95.8, cy: 58.2, r: 4.3, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.6 }),
        ),

        h(
          'g',
          { className: 'chan-arms-cheer' },
          h(
            'g',
            { className: 'chan-hand-l' },
            h('path', {
              d: 'M43 77 C33 74 26 67 23.8 59.5',
              fill: 'none',
              className: 'chan-ink',
              strokeWidth: 9.0,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M43 77 C33 74 26 67 23.8 59.5',
              fill: 'none',
              stroke: `url(#${dress})`,
              strokeWidth: 5.7,
              strokeLinecap: 'round',
            }),
            h('circle', { cx: 25.0, cy: 60.4, r: 2.6, fill: '#FFFFFF', className: 'chan-ink', strokeWidth: 1.35 }),
            h('circle', { cx: 23.2, cy: 56.2, r: 4.3, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.6 }),
          ),
          h(
            'g',
            { className: 'chan-hand-r' },
            h('path', {
              d: 'M77 77 C87 74 94 67 96.2 59.5',
              fill: 'none',
              className: 'chan-ink',
              strokeWidth: 9.0,
              strokeLinecap: 'round',
            }),
            h('path', {
              d: 'M77 77 C87 74 94 67 96.2 59.5',
              fill: 'none',
              stroke: `url(#${dress})`,
              strokeWidth: 5.7,
              strokeLinecap: 'round',
            }),
            h('circle', { cx: 95.0, cy: 60.4, r: 2.6, fill: '#FFFFFF', className: 'chan-ink', strokeWidth: 1.35 }),
            h('circle', { cx: 96.8, cy: 56.2, r: 4.3, fill: '#FFE9DC', className: 'chan-ink', strokeWidth: 1.6 }),
          ),
        ),
      ),

      // Effects, outside the body group so they do not bob with her.
      h(
        'g',
        { className: 'chan-spout' },
        h('circle', { className: 'chan-spout-drop chan-sd1', cx: 56, cy: 13, r: 1.7 }),
        h('circle', { className: 'chan-spout-drop chan-sd2', cx: 60.5, cy: 10, r: 2.2 }),
        h('circle', { className: 'chan-spout-drop chan-sd3', cx: 65, cy: 13.5, r: 1.5 }),
      ),

      h(
        'g',
        { className: 'chan-stall-drop' },
        h('path', {
          d: 'M86 30 C84.2 33 84.2 36 86 37.2 C87.8 36 87.8 33 86 30 Z',
          className: 'chan-bubble',
        }),
      ),

      h(
        'g',
        { className: 'chan-zzz' },
        h('path', { className: 'chan-z chan-z1', d: 'M88 30 h6 l-6 6 h6' }),
        h('path', { className: 'chan-z chan-z2', d: 'M96 19 h7.5 l-7.5 7.5 h7.5' }),
        h('path', { className: 'chan-z chan-z3', d: 'M105 8 h8.5 l-8.5 8.5 h8.5' }),
      ),

      h(
        'g',
        { className: 'chan-bubbles' },
        h('circle', { className: 'chan-bubble chan-b1', cx: 101, cy: 72, r: 2.8 }),
        h('circle', { className: 'chan-bubble chan-b2', cx: 109, cy: 60, r: 2.0 }),
        h('circle', { className: 'chan-bubble chan-b3', cx: 105, cy: 48, r: 3.4 }),
      ),

      h(
        'g',
        { className: 'chan-notes' },
        h('g', { className: 'chan-note chan-note-a' }, quaver(h, 18, 36)),
        h('g', { className: 'chan-note chan-note-b' }, quaver(h, 103, 25)),
      ),

      h(
        'g',
        { className: 'chan-q' },
        h('path', {
          d: 'M93.5 31.8 L90.8 36.2 L95.8 34.4 Z',
          fill: '#FFFFFF',
          className: 'chan-ink',
          strokeWidth: 1.3,
          strokeLinejoin: 'round',
        }),
        h('circle', {
          cx: 100,
          cy: 24,
          r: 9.2,
          fill: '#FFFFFF',
          className: 'chan-ink',
          strokeWidth: 1.6,
        }),
        h('path', {
          d: 'M97 21.4 q0 -3.4 3.1 -3.4 q3.1 0 3.1 2.8 q0 2.2 -3.1 3 v1.6',
          fill: 'none',
          className: 'chan-q-stroke',
          strokeWidth: 2.1,
          strokeLinecap: 'round',
        }),
        h('circle', { cx: 100, cy: 28.7, r: 1.25, className: 'chan-bow0' }),
      ),

      h(
        'g',
        { className: 'chan-sparkles' },
        h('path', {
          className: 'chan-sparkle chan-sparkle-a',
          d: star(22, 24, 4.6),
          fill: '#FFD54A',
          stroke: '#C98A18',
          strokeWidth: 0.9,
          strokeLinejoin: 'round',
        }),
        h('path', {
          className: 'chan-sparkle chan-sparkle-b',
          d: star(98, 17, 4.8),
          fill: '#FFE680',
          stroke: '#C98A18',
          strokeWidth: 0.9,
          strokeLinejoin: 'round',
        }),
        h('path', {
          className: 'chan-sparkle chan-sparkle-c',
          d: star(28, 10, 3.0),
          fill: '#FFFFFF',
          stroke: '#C98A18',
          strokeWidth: 0.7,
        }),
        h('path', {
          className: 'chan-sparkle chan-sparkle-d',
          d: star(108, 38, 3.3),
          fill: '#FFD54A',
          stroke: '#C98A18',
          strokeWidth: 0.7,
        }),
      ),

      h(
        'g',
        { className: 'chan-hearts' },
        h('path', {
          className: 'chan-heart chan-heart-a',
          d: heart(22, 26, 6.2),
          fill: '#FF85A2',
          stroke: '#B83B5E',
          strokeWidth: 1.2,
          strokeLinejoin: 'round',
        }),
        h('path', {
          className: 'chan-heart chan-heart-b',
          d: heart(97, 20, 5.2),
          fill: '#FFA3B8',
          stroke: '#B83B5E',
          strokeWidth: 1.1,
          strokeLinejoin: 'round',
        }),
      ),

      // Flying rice grains popping around the bowl when eating.
      h(
        'g',
        { className: 'chan-rice-grains' },
        h('ellipse', { className: 'chan-grain chan-g1', cx: 44, cy: 76, rx: 2.2, ry: 1.15, transform: 'rotate(-28 44 76)' }),
        h('ellipse', { className: 'chan-grain chan-g2', cx: 76, cy: 76, rx: 2.2, ry: 1.15, transform: 'rotate(26 76 76)' }),
        h('ellipse', { className: 'chan-grain chan-g3', cx: 52, cy: 71, rx: 1.9, ry: 1.0, transform: 'rotate(-14 52 71)' }),
        h('ellipse', { className: 'chan-grain chan-g4', cx: 68, cy: 71, rx: 1.9, ry: 1.0, transform: 'rotate(18 68 71)' }),
        h('ellipse', { className: 'chan-grain chan-g5', cx: 60, cy: 70, rx: 2.0, ry: 1.05 }),
      ),

      // Radial bubble poof when puffing up into Big Fat Fish mode.
      h(
        'g',
        { className: 'chan-poof-bubbles' },
        h('circle', { className: 'chan-poof chan-p1', cx: 30, cy: 84, r: 3.4 }),
        h('circle', { className: 'chan-poof chan-p2', cx: 90, cy: 84, r: 3.4 }),
        h('circle', { className: 'chan-poof chan-p3', cx: 26, cy: 96, r: 2.6 }),
        h('circle', { className: 'chan-poof chan-p4', cx: 94, cy: 96, r: 2.6 }),
        h('circle', { className: 'chan-poof chan-p5', cx: 38, cy: 106, r: 2.2 }),
        h('circle', { className: 'chan-poof chan-p6', cx: 82, cy: 106, r: 2.2 }),
      ),

      // Rising bubble sigh jet when deflating from Big Fat Fish back to normal.
      h(
        'g',
        { className: 'chan-burp-jet' },
        h('circle', { className: 'chan-burp-b chan-bj1', cx: 74, cy: 66, r: 2.4 }),
        h('circle', { className: 'chan-burp-b chan-bj2', cx: 82, cy: 59, r: 3.3 }),
        h('circle', { className: 'chan-burp-b chan-bj3', cx: 90, cy: 52, r: 2.1 }),
      ),
    )
  }

  return function art(idPrefix = 'chan') {
    return build(idPrefix)
  }
}

/** Cute steaming ceramic rice bowl SVG shown at 100 m depth. */
export function createRiceBowl(h) {
  return function riceBowl() {
    return h(
      'svg',
      {
        className: 'chan-rice-svg',
        viewBox: '0 0 40 40',
        width: 34,
        height: 34,
        focusable: 'false',
        'aria-hidden': 'true',
      },
      // Tiny steam wisps above the rice mound.
      h('path', {
        className: 'chan-steam chan-steam-1',
        d: 'M14 14 Q12 10 14 7 Q16 4 14 2',
        fill: 'none',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
      }),
      h('path', {
        className: 'chan-steam chan-steam-2',
        d: 'M20 12 Q18 8 20 5 Q22 2 20 0.5',
        fill: 'none',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
      }),
      h('path', {
        className: 'chan-steam chan-steam-3',
        d: 'M26 14 Q24 10 26 7 Q28 4 26 2',
        fill: 'none',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
      }),
      // Wooden chopsticks resting across the bowl.
      h('path', {
        d: 'M23 19 L37 7',
        fill: 'none',
        stroke: '#C8925A',
        strokeWidth: 2.3,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M25 21 L38 11',
        fill: 'none',
        stroke: '#E0AC73',
        strokeWidth: 2.1,
        strokeLinecap: 'round',
      }),
      // Fluffy white rice mound with tiny grain dots.
      h('path', {
        d: 'M7 22 C8 12 32 12 33 22 Z',
        fill: '#FFFFFF',
        className: 'chan-ink',
        strokeWidth: 1.6,
        strokeLinejoin: 'round',
      }),
      h('ellipse', { cx: 14.5, cy: 18.2, rx: 1.6, ry: 0.9, fill: '#DCE6F5' }),
      h('ellipse', { cx: 20, cy: 16.4, rx: 1.8, ry: 0.9, fill: '#DCE6F5' }),
      h('ellipse', { cx: 25.5, cy: 18.4, rx: 1.5, ry: 0.85, fill: '#DCE6F5' }),
      // Ceramic bowl body + outfit-colored ocean stripe + base ring.
      h('path', {
        d: 'M5.5 22 L34.5 22 C33.5 31 28 35.5 20 35.5 C12 35.5 6.5 31 5.5 22 Z',
        fill: '#F7FAFF',
        className: 'chan-ink',
        strokeWidth: 1.7,
        strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M7.2 26.8 Q20 29.8 32.8 26.8 L32.2 29.8 Q20 32.8 7.8 29.8 Z',
        className: 'chan-bow0',
      }),
      h('rect', {
        x: 13.8,
        y: 34.4,
        width: 12.4,
        height: 3.1,
        rx: 1.4,
        fill: '#DCE6F5',
        className: 'chan-ink',
        strokeWidth: 1.4,
      }),
    )
  }
}
