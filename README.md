# Workshop

Free add-ons for AI apps: themes, plugins, skills and prompts. Take what is useful.

## What's here

<!-- index:start -->
| Item | Kind | Works with | What it does |
| --- | --- | --- | --- |
| [Snow](themes/snow) | theme | Claude Desktop | Gentle falling snow behind the conversation. |
<!-- index:end -->

"Works with" lists only the apps an item has actually been tried in.

## Installing a Claude theme or plugin

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `autom8ion-ai/workshop`, then **Add plugin**.

At the prompt of a terminal session, with the item's name in place of `<name>`:

```
/plugin install <name> --marketplace autom8ion-ai/workshop
```

For example, the snow theme:

```
/plugin install snow --marketplace autom8ion-ai/workshop
```

Each item's own README has its exact install steps.

## How it is organised

```
themes/     looks
plugins/    behaviour: commands, hooks, status lines
skills/     instructions an AI can follow, one version for every app
prompts/    prompts, system prompts and personas
templates/  starting points for a new item
```

A section appears once it has its first item. Every item is one folder under its kind. Where an item needs a different build for each app, those builds sit side by side inside it, for example `themes/snow/claude-desktop/`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the rules and the checks.

## License

[MIT](LICENSE)
