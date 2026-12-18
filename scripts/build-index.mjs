// Rebuilds the table in the root README from the item READMEs.
// With --check, changes nothing and fails where the table is out of date.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { listItems, read, ROOT } from './lib.mjs'

const START = '<!-- index:start -->'
const END = '<!-- index:end -->'
const KIND_LABEL = { themes: 'theme', plugins: 'plugin', skills: 'skill', prompts: 'prompt' }

const cell = text => (text ?? '').replace(/\|/g, '\\|')

const rows = listItems().map(
  item =>
    `| [${cell(item.title ?? item.name)}](${item.path}) | ${KIND_LABEL[item.kind]} | ${cell(item.worksWith)} | ${cell(item.summary)} |`,
)
const table = ['| Item | Kind | Works with | What it does |', '| --- | --- | --- | --- |', ...rows].join('\n')

const readmePath = join(ROOT, 'README.md')
const readme = read(readmePath)
const start = readme.indexOf(START)
const end = readme.indexOf(END)

if (start === -1 || end < start) {
  console.error(`README.md: the "${START}" and "${END}" markers are missing or out of order`)
  process.exit(1)
}

const next = `${readme.slice(0, start + START.length)}\n${table}\n${readme.slice(end)}`

if (process.argv.includes('--check')) {
  if (next !== readme) {
    console.error('README.md: the table is out of date, run `node scripts/build-index.mjs`')
    process.exit(1)
  }
  console.log('README.md: the table is up to date')
} else if (next === readme) {
  console.log('README.md: the table was already up to date')
} else {
  writeFileSync(readmePath, next)
  console.log('README.md: the table was rebuilt')
}
