import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const KINDS = ['themes', 'plugins', 'skills', 'prompts']

export const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')

const folders = dir =>
  readdirSync(dir)
    .filter(name => !name.startsWith('.') && statSync(join(dir, name)).isDirectory())
    .sort()

// Every item is one folder under its kind, described by its README.
export const listItems = () => {
  const items = []

  for (const kind of KINDS) {
    const kindDir = join(ROOT, kind)

    if (!existsSync(kindDir)) {
      continue
    }

    for (const name of folders(kindDir)) {
      const dir = join(kindDir, name)
      const readmePath = join(dir, 'README.md')
      const hasReadme = existsSync(readmePath)
      const lines = hasReadme
        ? read(readmePath)
            .split('\n')
            .map(line => line.trim())
        : []

      items.push({
        kind,
        name,
        path: `${kind}/${name}`,
        hasReadme,
        title: lines.map(line => /^#\s+(.+)$/.exec(line)?.[1]).find(Boolean),
        summary: lines.find(line => line !== '' && !line.startsWith('#') && !line.startsWith('Works with:')),
        worksWith: lines.map(line => /^Works with:\s*(.+)$/.exec(line)?.[1]).find(Boolean),
        variants: folders(dir),
      })
    }
  }

  return items
}
