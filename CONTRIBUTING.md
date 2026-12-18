# Adding to the workshop

## The three rules

1. **Every item gets one folder under its kind**, named for what it is: `themes/snow/`, `skills/plain-english-changelog/`.
2. **An app folder exists only inside an item, and only when that item needs a different build for each app.** Themes and plugins usually do (`themes/snow/claude-desktop/`). Skills and prompts usually do not, so their files sit directly in the item's folder.
3. **Every item has a `README.md` that says what it works with.**

## The item README

The checks read three things from it:

```markdown
# Title

One line saying what it does.

Works with: Claude Desktop
```

- The first `# ` heading is the item's title.
- The first plain line is its summary.
- The `Works with:` line lists the apps the item has actually been tried in. Leave out apps where it has not been tried.

After that, write whatever helps: what you get, how to install, known limits.

## Claude mods

A Claude theme or plugin is listed in `.claude-plugin/marketplace.json`, its `source` the folder that holds its `.claude-plugin/plugin.json`, and its `name` the same as in that file.

## Before you commit

```
node scripts/build-index.mjs
node scripts/check.mjs
```

The first rebuilds the table in the root README from the item READMEs. The second checks that every item has its README, that the marketplace file matches the mods on disk, and that the table is up to date.

## Starting points

Copy a folder from `templates/` and fill it in.
