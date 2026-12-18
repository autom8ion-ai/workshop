# Snow

Gentle falling snow behind the conversation.

Works with: Claude Desktop

## What you get

- Snow drifting down behind the chat, in the open areas of the window.
- A sense of depth: faint dots in the distance, and a few small six-armed flakes up close that fall faster and slowly turn.
- The app's own background and panels are left exactly as they are.
- White flakes in dark mode, blue-grey flakes in light mode.
- With reduced motion turned on, the flakes hold still.
- A `/snow` command turns it off and on.

## Turn it on and off

```
/snow        switch between on and off
/snow off
/snow on
```

The choice is remembered, so snow you turned off stays off in later sessions.

## Install

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `autom8ion-ai/workshop`, then **Add plugin** and pick `snow`.

At the prompt of a terminal session:

```
/plugin install snow --marketplace autom8ion-ai/workshop
```

From a shell:

```
claude plugin install snow --marketplace autom8ion-ai/workshop
```

Answer `y` to add the marketplace, then pick a scope.

## Good to know

- The snow falls behind the conversation, not over the text, and does not show through solid panels such as the sidebar.
- Built and tried on the Windows desktop app. Other platforms should work but have not been tried.
- On a 4K display running at 240 Hz the snow can stutter slightly. On 1440p displays at 120 to 144 Hz it is smooth.
## Versions

| App | Folder |
| --- | --- |
| Claude Desktop | [`claude-desktop/`](claude-desktop) |
