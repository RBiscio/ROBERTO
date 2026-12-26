export type IdModalita =
  | 'ceomode'
  | 'negotiate'
  | 'closer'
  | 'deepthink'
  | 'premortem'
  | 'swot'
  | 'deepdive'
  | 'ghost'

declare module 'claude-code' {
  interface PluginState {
    'mods-roberto': {
      /** La modalità attiva in questa sessione; null se nessuna. */
      modalita: IdModalita | null
      /** La categoria aperta nel pannello; null se tutte chiuse. */
      aperta: string | null
    }
  }
}
