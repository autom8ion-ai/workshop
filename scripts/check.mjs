// Checks that every item has its README, that the marketplace file matches the
// Claude mods on disk, and that the table in the root README is up to date.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { listItems, read, ROOT } from './lib.mjs'

const problems = []
const items = listItems()

for (const item of items) {
  if (!item.hasReadme) {
    problems.push(`${item.path}: no README.md`)
    continue
  }

  if (item.title === undefined) {
    problems.push(`${item.path}/README.md: no "# Title" heading`)
  }

  if (item.summary === undefined) {
    problems.push(`${item.path}/README.md: no one-line summary`)
  }

  if (item.worksWith === undefined) {
    problems.push(`${item.path}/README.md: no "Works with: ..." line`)
  }
}

const manifestOf = dir => join(ROOT, dir, '.claude-plugin', 'plugin.json')
const marketplace = JSON.parse(read(join(ROOT, '.claude-plugin', 'marketplace.json')))
const listed = new Map(marketplace.plugins.map(plugin => [plugin.source.replace(/^\.\//, '').replace(/\/$/, ''), plugin.name]))

for (const [source, name] of listed) {
  if (!existsSync(manifestOf(source))) {
    problems.push(`marketplace.json: "${name}" points at ${source}, which has no .claude-plugin/plugin.json`)
    continue
  }

  const manifest = JSON.parse(read(manifestOf(source)))

  if (manifest.name !== name) {
    problems.push(`marketplace.json: "${name}" points at ${source}, whose plugin.json is named "${manifest.name}"`)
  }
}

for (const item of items) {
  for (const dir of [item.path, ...item.variants.map(variant => `${item.path}/${variant}`)]) {
    if (existsSync(manifestOf(dir)) && !listed.has(dir)) {
      problems.push(`${dir}: a Claude mod that marketplace.json does not list`)
    }
  }
}

const index = spawnSync(process.execPath, [join(ROOT, 'scripts', 'build-index.mjs'), '--check'], { encoding: 'utf8' })

if (index.status !== 0) {
  problems.push(index.stderr.trim())
}

if (problems.length > 0) {
  console.error(problems.map(problem => `x ${problem}`).join('\n'))
  process.exit(1)
}

console.log(`ok: ${items.length} item(s) checked`)
