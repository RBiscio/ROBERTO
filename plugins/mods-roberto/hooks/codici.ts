export type Categoria = { nome: string; codici: readonly string[] }

// I codici come li ha scritti Roberto: con la barra dove la barra c'è.
export const CATEGORIE: readonly Categoria[] = [
  { nome: 'Scrittura e Stile', codici: ['/GHOST', '/MIRROR', '/RAW', '/VOICE', '/PUNCH', '/FLOW', '/TRIM', '/HOOK', '/REPHRASE', '/POLISH'] },
  { nome: 'Artefatti e Creazione', codici: ['ARTIFACTS', '/BUILDME', 'DASHBOARD', 'PROTOTYPE', 'CANVAS', '/RENDER', 'BLUEPRINT', 'WIREFRAME', '/LIVECODE', 'GENERATOR'] },
  { nome: 'Pensiero e Ragionamento', codici: ['OODA', '/DEEPTHINK', 'L99', 'CHAINLOGIC', '/BLINDSPOTS', 'OVERTHINK', '/UNPACK', 'INVERT', '/LAYERED', 'XRAY'] },
  { nome: 'Apprendimento e Padronanza', codici: ['/TEACHME', 'GAPFINDER', '/ELI5', 'MASTERCLASS', '/DRILL', 'SPEEDRUN', '/MENTOR', 'LEVELUP', 'CRASHCOURSE', 'BOOTCAMP'] },
  { nome: 'Analisi e Strategia', codici: ['/REDTEAM', 'PARETO', '/SWOT', 'WARGAME', '/PREMORTEM', 'LEVERAGE', '/AUDIT', 'BOTTLENECK', '/SCENARIO', 'BLINDSPOT'] },
  { nome: 'Creatività e Contenuti', codici: ['/VIRAL', 'HOOKS10', '/STORYSELL', 'REMIX', '/ANGLES', 'CLIFFHANGER', '/CAPTIONME', 'POLARIZE', '/BANGER', 'THUMBNAIL'] },
  { nome: 'Coding e Tecnico', codici: ['/DEBUG', 'REFACTOR', '/SHIPIT', 'ARCHITECT', '/CONVERT', 'AUTOMATE', '/TESTIT', 'SCAFFOLD', '/OPTIMIZE', 'APIBUILD'] },
  { nome: 'Ricerca e Approfondimento', codici: ['/DEEPDIVE', 'FACTCHECK', '/SOURCES', 'COMPARE', '/INVESTIGATE', 'TRENDSCAN', '/EXTRACT', 'TIMELINE', '/DIGEST', 'DOSSIER'] },
  { nome: 'Comandi Avanzati', codici: ['/GODMODE', '/AUTOPROMPT', 'MEGAPROMPT', '/CHAIN', '/SYSTEM', 'PERSONA', '/MEMORY', 'CONTEXT', '/ROLELOCK', 'PROMPTFIX'] },
  { nome: 'Modalità Nascoste', codici: ['/NOFILTER', 'BEASTMODE', '/THERAPIST', 'CEOMODE', '/NEGOTIATE', 'FOUNDER', '/CLOSER', 'OPERATOR', '/UNLOCKED', 'SENTINEL'] },
]
