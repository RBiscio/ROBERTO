import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Grigi appena freddi e un solo accento blu ardesia, di giorno e di notte.
const { theme, problems } = makeColors({
  label: 'Sobrio',
  roles: { accent: '#3f5b7a', danger: '#a8443c', success: '#4a7a5c', warning: '#94702c', pro: '#665a85' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f1f2f4',
        'surface-1': '#f7f8f9',
        'surface-2': '#fcfcfd',
        'text-primary': '#1e2329',
        'text-secondary': '#434b55',
        'text-muted': '#5d6671',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#16191d',
        'surface-1': '#1c2025',
        'surface-2': '#23272d',
        'surface-3': '#292e35',
        'text-primary': '#e7eaee',
        'text-secondary': '#c1c7cf',
        'text-muted': '#9aa3ae',
      },
    },
  },
})

export const TEMA: ThemeSetArgs = { colors: theme }
export const PROBLEMI: readonly string[] = problems
