import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Whether the snow shows in this session. The choice itself is kept in
// `$.store`, so it carries over to later sessions.
const isOn = atom({ plugin: 'snow', key: 'isOn' } as const, true, { shape: 'on-1' })
const STORE_KEY = 'isOn'

const WIDTH = 1600
const HEIGHT = 900
const GROUPS = 64
const PER_GROUP = 3
const STRIP = 80

// Built once. No ground is drawn, so the app's own background shows through.
// Flakes fall in groups that share one animation, and each flake is drawn twice,
// one screen apart, so the fall loops with no jump. Each group keeps to a narrow
// strip: a moving group is its own layer on the GPU, as large as the box around
// its flakes, and full-width groups cost too much memory on a 4K screen.
const buildScene = (): string => {
  let seed = 20261218
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296

    return seed / 4294967296
  }
  const parts: string[] = []

  for (let g = 0; g < GROUPS; g++) {
    const left = (g / GROUPS) * WIDTH - STRIP / 2
    let circles = ''

    for (let k = 0; k < PER_GROUP; k++) {
      const x = Math.round(Math.min(WIDTH, Math.max(0, left + random() * STRIP)))
      const y = Math.round(((k + random()) / PER_GROUP) * HEIGHT)
      const r = (0.6 + random() * 1.0).toFixed(1)
      const opacity = (0.4 + random() * 0.5).toFixed(2)

      circles += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}"/>`
      circles += `<circle cx="${x}" cy="${y - HEIGHT}" r="${r}" opacity="${opacity}"/>`
    }

    const duration = Math.round(11 + random() * 13)
    const delay = Math.round(random() * duration)

    parts.push(
      `<g class="f ${'abc'[g % 3]}" style="animation-duration:${duration}s;animation-delay:-${delay}s">${circles}</g>`,
    )
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">`,
    '<style>',
    '.f{fill:#ffffff;animation-timing-function:linear;animation-iteration-count:infinite}',
    '@media (prefers-color-scheme: light){.f{fill:#8aa1c2}}',
    '.a{animation-name:fa}.b{animation-name:fb}.c{animation-name:fc}',
    `@keyframes fa{0%{transform:translate(0px,0px)}50%{transform:translate(24px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    `@keyframes fb{0%{transform:translate(0px,0px)}50%{transform:translate(-30px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    `@keyframes fc{0%{transform:translate(0px,0px)}50%{transform:translate(12px,${HEIGHT / 2}px)}100%{transform:translate(0px,${HEIGHT}px)}}`,
    '</style>',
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
