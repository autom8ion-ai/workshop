export type SnowIsOn = boolean

declare module 'claude-code' {
  interface PluginState {
    snow: { isOn: Shaped<SnowIsOn> }
  }
}
