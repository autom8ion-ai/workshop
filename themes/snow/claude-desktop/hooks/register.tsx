import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Whether the snow shows in this session. The choice itself is kept in
// `$.store`, so it carries over to later sessions.
const isOn = atom({ plugin: 'snow', key: 'isOn' } as const, true, { shape: 'on-1' })
const STORE_KEY = 'isOn'

const WIDTH = 1600
const HEIGHT = 900
const STRIP = 80

type Range = readonly [number, number]
type Tier = {
  shape: 'dot' | 'star' | 'crystal'
  groups: number
  perGroup: number
  size: Range
  opacity: Range
  seconds: Range
}

// Far to near. A nearer flake is larger, brighter and faster, and only the
// nearest are close enough to show their arms: the far ones stay dots.
const TIERS: readonly Tier[] = [
  { shape: 'dot', groups: 28, perGroup: 3, size: [0.5, 0.9], opacity: [0.35, 0.6], seconds: [17, 24] },
  { shape: 'dot', groups: 22, perGroup: 3, size: [0.9, 1.5], opacity: [0.5, 0.8], seconds: [13, 18] },
  { shape: 'star', groups: 18, perGroup: 1, size: [1.2, 1.7], opacity: [0.65, 0.85], seconds: [11, 14] },
  { shape: 'crystal', groups: 10, perGroup: 1, size: [2.1, 3.0], opacity: [0.8, 0.95], seconds: [9, 12] },
]

// Both shapes are drawn 10 units from centre to tip and scaled down per flake.
const STAR = 'M0 -10V10M-8.66 -5L8.66 5M-8.66 5L8.66 -5'

// One arm pointing up with a pair of side branches, turned six times. One pair
// only: at the size these are drawn, a second pair fills in to a blob.
const crystalPath = (): string => {
  const arm: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, -10],
    [0, -5.4, 3.2, -8.6],
    [0, -5.4, -3.2, -8.6],
  ]
  let d = ''

  for (let turn = 0; turn < 6; turn++) {
    const cos = Math.cos((turn * Math.PI) / 3)
    const sin = Math.sin((turn * Math.PI) / 3)

    for (const [x1, y1, x2, y2] of arm) {
      d += `M${(x1 * cos - y1 * sin).toFixed(2)} ${(x1 * sin + y1 * cos).toFixed(2)}`
      d += `L${(x2 * cos - y2 * sin).toFixed(2)} ${(x2 * sin + y2 * cos).toFixed(2)}`
    }
  }

  return d
}

// Built once. No ground is drawn, so the app's own background shows through.
// Flakes fall in groups that share one animation, and each flake is drawn twice,
// one screen apart, so the fall loops with no jump. A group of dots keeps to a
// narrow strip, and a shaped flake is a group of its own: a moving group is its
// own layer on the GPU, as large as the box around its flakes, and full-width
// groups cost too much memory on a 4K screen.
const buildScene = (): string => {
  let seed = 20261218
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296

    return seed / 4294967296
  }
  const between = (range: Range): number => range[0] + random() * (range[1] - range[0])
  const parts: string[] = []

  for (const tier of TIERS) {
    const spread = tier.perGroup > 1 ? STRIP : 0

    for (let i = 0; i < tier.groups; i++) {
      const left = ((i + random()) / tier.groups) * WIDTH - spread / 2
      let flakes = ''

      for (let k = 0; k < tier.perGroup; k++) {
        const x = Math.round(Math.min(WIDTH, Math.max(0, left + random() * spread)))
        const y = Math.round(((k + random()) / tier.perGroup) * HEIGHT)
        const size = between(tier.size)
        const opacity = between(tier.opacity).toFixed(2)
        const scale = (size / 10).toFixed(2)
        const angle = Math.round(random() * 60)
        const spin = Math.round(24 + random() * 20)
        const spinStyle = `animation-duration:${spin}s;animation-delay:-${Math.round(random() * spin)}s${angle < 30 ? ';animation-direction:reverse' : ''}`

        for (const at of [y, y - HEIGHT]) {
          if (tier.shape === 'dot') {
            flakes += `<circle cx="${x}" cy="${at}" r="${size.toFixed(1)}" opacity="${opacity}"/>`
          } else if (tier.shape === 'star') {
            flakes += `<use href="#s" transform="translate(${x} ${at}) rotate(${angle}) scale(${scale})" opacity="${opacity}"/>`
          } else {
            flakes += `<g transform="translate(${x} ${at}) scale(${scale})" opacity="${opacity}"><use href="#c" class="t" style="${spinStyle}"/></g>`
          }
        }
      }

      const duration = Math.round(between(tier.seconds))
      const delay = Math.round(random() * duration)

      parts.push(
        `<g class="f ${'abc'[i % 3]}" style="animation-duration:${duration}s;animation-delay:-${delay}s">${flakes}</g>`,
      )
    }
  }

  return [
    `<svg class="w" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">`,
    '<style>',
    '.w{color:#ffffff;fill:currentColor}',
    '@media (prefers-color-scheme: light){.w{color:#8aa1c2}}',
    '.f,.t{animation-timing-function:linear;animation-iteration-count:infinite}',
    '.a{animation-name:fa}.b{animation-name:fb}.c{animation-name:fc}.t{animation-name:tn}',
    `@keyframes fa{0%{transform:translate(0px,0px)}50%{transform:translate(24px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    `@keyframes fb{0%{transform:translate(0px,0px)}50%{transform:translate(-30px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    `@keyframes fc{0%{transform:translate(0px,0px)}50%{transform:translate(12px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    '@keyframes tn{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}',
    '</style>',
    '<defs>',
    `<path id="s" d="${STAR}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`,
    `<path id="c" d="${crystalPath()}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    '</defs>',
    ...parts,
    '</svg>',
  ].join('')
}

const SCENE = buildScene()

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // glass false: the app's panels stay exactly as they are.
    const set = await $.theme.set({ backdrop: { scene: 'snow', glass: false } })

    if (!set.isDrawn) {
      $.ui.log(`snow: not drawn: ${set.reason}`)
    }

    const stored = await $.store.get(STORE_KEY)
    await update($, isOn, () => stored !== false)
    await $.command.register({
      name: 'snow',
      description: 'Turn the falling snow on or off',
      argumentHint: '[on|off]',
    })

    return next(e)
  })

  on('command.run', { command: 'snow' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg !== '' && arg !== 'on' && arg !== 'off') {
      return { text: 'Use /snow to switch, or /snow on and /snow off.', isTextDisplayOnly: true }
    }

    const wanted = arg === '' ? !(await read($, isOn)) : arg === 'on'
    await update($, isOn, () => wanted)
    await $.store.set(STORE_KEY, wanted)

    return { text: wanted ? 'Snow is on.' : 'Snow is off.', isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'snow') {
      return next(e)
    }

    // Off: draw nothing, which leaves the app's own background.
    if (!(await read($, isOn))) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow falling slowly" isInteractive />
  })
}
