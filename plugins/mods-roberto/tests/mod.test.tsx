import { expect, test } from 'claude-code/testing'

import { CATEGORIE } from '../hooks/codici'
import { MODALITA } from '../hooks/modalita'
import { PROBLEMI } from '../hooks/tema'

const PANNELLO = {
  plugin: 'mods-roberto',
  component: 'Pane',
  requestId: 'codici',
  props: { title: 'I miei codici', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const
const ENTER = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } } as const
const INVIO = { text: 'ciao', wait: false, origin: { kind: 'composer' } } as const
const SUPERFICI = ['terminal', 'desktop', 'vscode', 'mobile'] as const

test('dieci categorie da dieci codici, senza doppioni', () => {
  const tutti = CATEGORIE.flatMap(c => c.codici)

  expect(CATEGORIE.length).toBe(10)
  expect(tutti.length).toBe(100)
  expect(new Set(tutti).size).toBe(100)
  // Ogni modalità è uno dei codici dell'elenco.
  for (const m of MODALITA) {
    expect(tutti.some(c => c.replace('/', '').toLowerCase() === m.id)).toBe(true)
  }
})

test('il tema supera il controllo di leggibilità di Desktop', () => {
  expect(PROBLEMI.filter(p => p.startsWith("Desktop won't paint"))).toEqual([])
})

test('ogni comando attiva la sua modalità e off la spegne', async ($, on) => {
  let contesto: readonly string[] | undefined
  on('prompt.submit', (_, e) => {
    contesto = e.context

    return { text: e.text }
  })

  for (const m of MODALITA) {
    const { text } = await $.command.run({ ...ENTER, command: m.id, args: '' })
    expect(text).toContain(`Modalità ${m.id.toUpperCase()} attiva`)
    await $.prompt.submit(INVIO)
    expect(contesto?.length).toBe(1)
    expect(contesto?.[0]).toContain(m.istruzioni)
  }
  // Una notifica non è una richiesta: niente modalità.
  await $.prompt.submit({ ...INVIO, origin: { kind: 'task-notification' } })
  expect(contesto).toBe(undefined)
  await $.prompt.submit(INVIO)
  expect(contesto?.length).toBe(1)
  await $.command.run({ ...ENTER, command: 'swot', args: ' OFF ' })
  await $.prompt.submit(INVIO)
  expect(contesto).toBe(undefined)
})

for (const surface of SUPERFICI) {
  test(`pannello e barra su ${surface}`, async ($, on) => {
    const scritti: string[] = []
    let bozza = ''
    on('prompt.read', () => ({ value: { text: bozza, cursor: bozza.length } }))
    on('prompt.fill', (_, e) => {
      scritti.push(e.text)

      return { isFilled: true, text: e.text, cursor: e.text.length }
    })

    const ui = await $.ui.mount({ ...PANNELLO, surface })
    const barra = await $.ui.mount({
      plugin: 'mods-roberto',
      component: 'AbovePrompt',
      surface,
      props: { hasSurvey: false },
    } as never)
    expect(await barra.find({ type: 'Text', text: /nessuna/ })).toBeDefined()

    await ui.press({ key: 'modalita-closer' })
    expect(await barra.find({ type: 'Text', text: /CLOSER/ })).toBeDefined()
    await barra.press({ key: 'spegni' })
    expect(await barra.find({ type: 'Text', text: /nessuna/ })).toBeDefined()

    for (const c of CATEGORIE) {
      await ui.press({ key: `categoria-${c.nome}` })
      for (const codice of c.codici) {
        expect(await ui.find({ key: `codice-${codice}` })).toBeDefined()
      }
    }
    await ui.press({ key: 'codice-/NOFILTER' })
    bozza = 'Scrivi un post'
    await ui.press({ key: 'codice-CEOMODE' })
    expect(scritti).toEqual(['Usa il codice /NOFILTER: ', ' (codice CEOMODE) '])
    await ui.unmount()
    await barra.unmount()
  })
}

test('un comando già occupato non blocca gli altri, il pannello e il tema', async ($, on) => {
  const registrati: string[] = []
  let pannello = false
  let tema = false
  on('command.register', (_, e) => {
    if (e.name === 'ceomode') {
      throw new Error('nome occupato')
    }
    registrati.push(e.name)

    return { value: { command: e.name } }
  })
  on('ui.open', () => {
    pannello = true

    return { value: { isPlaced: true } }
  })
  on('theme.set', () => {
    tema = true

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(registrati).toEqual(['negotiate', 'closer', 'deepthink', 'premortem', 'swot', 'deepdive', 'ghost', 'codici'])
  expect(pannello).toBe(true)
  expect(tema).toBe(true)
})

test('una richiesta con un file torna nel campo di scrittura', async ($, on) => {
  const scritti: string[] = []
  on('prompt.fill', (_, e) => {
    scritti.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  const { text } = await $.command.run({ ...ENTER, command: 'swot', args: 'leggi @bilancio.pdf' })

  expect(scritti).toEqual(['leggi @bilancio.pdf'])
  expect(text).toContain('premi Invio')
})
