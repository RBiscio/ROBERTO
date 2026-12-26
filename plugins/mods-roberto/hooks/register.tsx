import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { IdModalita } from '../types'
import { CATEGORIE } from './codici'
import { contesto, MODALITA, trova } from './modalita'
import { TEMA } from './tema'

const PANNELLO = 'codici'
const attiva = atom({ plugin: 'mods-roberto', key: 'modalita' } as const, null)
const aperta = atom({ plugin: 'mods-roberto', key: 'aperta' } as const, null)

// Notifiche, agenti e attività pianificate non sono richieste di Roberto.
const RICHIESTE = ['composer', 'bridge', 'sdk', 'plugin', 'unclassified']

// Resta con la conversazione anche se la sessione viene ripresa.
const imposta = ($: EngineInterface, id: IdModalita | null) => update($, attiva, () => id, { lasts: 'transcript' })

const apriPannello = ($: EngineInterface) => $.ui.open({ id: PANNELLO, title: 'I miei codici' })

// Mai una barra a inizio messaggio: verrebbe letta come un comando.
const inserisci = async ($: EngineInterface, codice: string) => {
  const { text } = await $.prompt.read()
  // Sempre in coda: una bozza non va mai sovrascritta.
  const testo = text.trim() === '' ? `Usa il codice ${codice}: ` : `${/\s$/.test(text) ? '' : ' '}(codice ${codice}) `
  const { isFilled } = await $.prompt.fill({ text: testo, mode: 'append' })

  if (!isFilled) {
    $.ui.toast(`Controlla il messaggio: se il codice non c'è, scrivi «${testo.trim()}»`)
  }
}

// Un passo che fallisce non deve fermare gli altri.
const prova = async ($: EngineInterface, cosa: string, passo: () => Promise<unknown>) => {
  try {
    await passo()
  } catch (errore) {
    $.ui.log(`${cosa}: ${String(errore)}`)
    $.ui.toast(`Non disponibile: ${cosa}`)
  }
}

const invia = async ($: EngineInterface, richiesta: string) => {
  const esito = await $.prompt.submit({ text: richiesta, asUser: true }).catch((errore: unknown) => ({ drop: String(errore) }))

  if (esito.drop !== undefined) {
    $.ui.toast(`Richiesta non inviata, riscrivila: «${richiesta}»`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const m of MODALITA) {
      await prova($, `/${m.id}`, () =>
        $.command.register({ name: m.id, description: m.descrizione, argumentHint: '[richiesta | off]' }),
      )
    }
    await prova($, '/codici', () => $.command.register({ name: 'codici', description: 'Apri il pannello dei codici' }))
    void prova($, 'pannello dei codici', () => apriPannello($))
    // Il terminale non disegna temi: lì la chiamata non ha effetto.
    await prova($, 'tema', () => $.theme.set(TEMA))

    return next(e)
  })

  on('command.run', { command: 'codici' }, async $ => {
    const { isPlaced } = await apriPannello($)

    return { text: isPlaced ? 'Pannello dei codici aperto.' : 'Qui non c\'è spazio per il pannello: allarga la finestra e riprova.' }
  })

  for (const m of MODALITA) {
    on('command.run', { command: m.id }, async ($, e) => {
      const richiesta = e.args.trim()

      if (richiesta.toLowerCase() === 'off') {
        await imposta($, null)

        return { text: 'Modalità disattivata.' }
      }
      await imposta($, m.id)

      // Un file (@nome) o un altro comando (/nome) funzionano solo se li invia
      // Roberto: la richiesta torna nel campo di scrittura.
      if (richiesta.startsWith('/') || richiesta.includes('@')) {
        const { isFilled } = await $.prompt.fill({ text: richiesta, mode: 'append' })

        return {
          text: `Modalità ${m.id.toUpperCase()} attiva. ${isFilled ? 'La richiesta è nel campo di scrittura: premi Invio.' : 'Ora scrivi la richiesta come messaggio normale.'}`,
        }
      }

      if (richiesta !== '') {
        // Il motore rifiuta un invio fatto mentre il comando è ancora in corso:
        // parte appena il comando ha risposto, come parole di Roberto.
        $.clock.after(50, () => invia($, richiesta))
      }

      return { text: `Modalità ${m.id.toUpperCase()} attiva. Per spegnerla: /${m.id} off` }
    })
  }

  on('prompt.submit', async ($, e, next) => {
    const m = RICHIESTE.includes(e.origin.kind) ? trova(await read($, attiva)) : undefined

    return next(m === undefined ? e : { ...e, context: [...(e.context ?? []), contesto(m)] })
  })

  // La barra di stato, sopra il campo di scrittura.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const m = trova(await read($, attiva))

    return (
      <Box gap="sm" alignItems="center">
        <Text dimColor>Modalità</Text>
        <Text weight="semibold">{m === undefined ? 'nessuna' : m.id.toUpperCase()}</Text>
        {m !== undefined && <Button key="spegni" label="Disattiva" dimColor onPress={() => imposta($, null)} />}
        <Button key="apri" label="Codici" dimColor onPress={() => apriPannello($)} />
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANNELLO }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const id = await read($, attiva)
    const categoria = await read($, aperta)

    return (
      <Box flexDirection="column" gap="md">
        <Box flexDirection="column" gap="xs">
          <Text weight="semibold">Modalità</Text>
          <Text dimColor>Un clic attiva, un altro clic spegne.</Text>
          <Box flexWrap="wrap" columnGap="sm" rowGap="xs">
            {MODALITA.map(m => (
              <Button
                key={`modalita-${m.id}`}
                label={m.id.toUpperCase()}
                variant={m.id === id ? 'primary' : 'secondary'}
                onPress={() => imposta($, m.id === id ? null : m.id)}
              />
            ))}
          </Box>
          {id !== null && <Text dimColor>{trova(id)?.descrizione}</Text>}
        </Box>
        <Box flexDirection="column" gap="xs">
          <Text weight="semibold">Codici</Text>
          <Text dimColor>Apri una categoria, poi clicca un codice per inserirlo nel messaggio.</Text>
          {CATEGORIE.map(c => (
            <Box flexDirection="column" gap="xs">
              <Button
                key={`categoria-${c.nome}`}
                label={`${c.nome === categoria ? '▾' : '▸'} ${c.nome}`}
                plain
                onPress={() => update($, aperta, ora => (ora === c.nome ? null : c.nome))}
              />
              {c.nome === categoria && (
                <Box flexWrap="wrap" columnGap="sm" rowGap="xs" paddingLeft="sm">
                  {c.codici.map(codice => (
                    <Button key={`codice-${codice}`} label={codice} onPress={() => inserisci($, codice)} />
                  ))}
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    )
  })
}
