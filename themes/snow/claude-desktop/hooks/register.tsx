import type { Register } from 'claude-code'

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

    const duration = Math.round(16 + random() * 18)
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

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'snow') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow falling slowly" isInteractive />
  })
}
