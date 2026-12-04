import { copy } from '../../i18n/copy'
import { ARCHIVIO_BANDI } from './archivioBandi'

/**
 * Catalogo bandi del Campania DIH.
 *
 * I campi ricalcano le colonne del foglio di lavoro `bandi.xlsx`:
 *   Nome Bando → titolo · Tipologia → livello · Specificare Ente erogatore → ente
 *   Abstract → abstract · Beneficiari → destinatari · Budget → budget
 *   coinvolgimento DIH → coinvolgimentoDih · link → link
 *   Scadenza / tipologia / "se a sportello termini" → modalita, apertura, scadenza, noteTermini
 * Lo stato (aperto, in scadenza, in apertura, chiuso) e i giorni rimanenti si calcolano
 * da soli in base alla data odierna, come le colonne "generate automaticamente" del foglio.
 */

/** Data di ultimo aggiornamento del catalogo, mostrata nella hero (AAAA-MM-GG) */
export const CATALOGO_AGGIORNATO_AL = '2026-11-23'

/** Sotto questa soglia (in giorni) un bando aperto viene segnalato "In scadenza" */
export const GIORNI_IN_SCADENZA = 30

export const AMBITI = [
  { id: 'digitalizzazione', label: copy('Digitalizzazione', "Digitalisation"), hint: copy('Software, e-commerce, cloud, automazione', "Software, e-commerce, cloud, automation") },
  { id: 'cybersecurity', label: copy('Sicurezza informatica', "Cybersecurity"), hint: copy('Audit, protezione dei dati, formazione', "Audits, data protection, training") },
  { id: 'intelligenza-artificiale', label: copy('Intelligenza artificiale', "Artificial intelligence"), hint: copy('Dati, automazione intelligente, nuovi servizi', "Data, intelligent automation, new services") },
  { id: 'innovazione-ricerca', label: copy('Innovazione e ricerca', "Innovation and research"), hint: copy('Nuovi prodotti, processi, tecnologie', "New products, processes and technologies") },
  { id: 'sostenibilita', label: copy('Sostenibilità ed energia', "Sustainability and energy"), hint: copy('Rinnovabili, consumi, processi green', "Renewables, energy use and green processes") },
  { id: 'competenze', label: copy('Formazione e competenze', "Training and skills"), hint: copy('Upskilling, nuove figure, percorsi per il team', "Upskilling, new roles and team development") },
] as const

export const DESTINATARI = [
  { id: 'micro-piccole', label: copy('Micro e piccole imprese', "Micro and small enterprises") },
  { id: 'medie', label: copy('Medie imprese', "Medium-sized enterprises") },
  { id: 'grandi', label: copy('Grandi imprese', "Large enterprises") },
  { id: 'startup', label: copy('Startup e PMI innovative', "Start-ups and innovative SMEs") },
  { id: 'professionisti', label: copy('Liberi professionisti', "Self-employed professionals") },
  { id: 'midcap', label: copy('Imprese a media capitalizzazione', "Mid-cap companies") },
  { id: 'imprese', label: copy('Imprese (dimensione non specificata)', "Businesses (size unspecified)") },
  { id: 'pubblici', label: copy('Pubbliche amministrazioni ed enti pubblici', "Public authorities and public bodies") },
  { id: 'ricerca', label: copy('Università e organismi di ricerca', "Universities and research organisations") },
  { id: 'terzo-settore', label: copy('Enti senza scopo di lucro', "Non-profit organisations") },
  { id: 'partenariati', label: copy('Reti, consorzi e partenariati', "Networks, consortia and partnerships") },
  { id: 'persone', label: copy('Persone fisiche', "Individuals") },
  { id: 'scuole', label: copy('Istituti scolastici', "Schools") },
  { id: 'organizzazioni', label: copy('Enti e organizzazioni', "Bodies and organisations") },
] as const

/** Colonna "Tipologia" del foglio: livello territoriale del bando */
export const LIVELLI = ['Regionale', 'Nazionale', 'Europeo', 'Internazionale'] as const

export type AmbitoId = (typeof AMBITI)[number]['id']
export type DestinatarioId = (typeof DESTINATARI)[number]['id']
export type Livello = (typeof LIVELLI)[number]

export interface Bando {
  id: string
  titolo: string
  ente: string
  livello: Livello
  ambiti: AmbitoId[]
  destinatari: DestinatarioId[]
  /** Un paragrafo per voce */
  abstract: string[]
  tipologia?: string
  requisiti?: string
  /** Dotazione complessiva in euro. Massimali individuali e importi parziali restano nel testo. */
  dotazioneEuro?: number
  budget?: string
  pubblicazioni?: { wpId: number; titolo: string; slug: string; data: string }[]
  /**
   * scadenza  → domande entro una data (`scadenza` obbligatoria)
   * sportello → domande fino a esaurimento fondi (`chiusoManualmente` quando finiscono)
   * ricorrente → misure sempre attive, es. crediti d'imposta (`noteTermini` obbligatorie)
   */
  modalita: 'scadenza' | 'sportello' | 'ricorrente' | 'informativa' | 'non-documentata' | 'sospesa'
  /** Apertura delle domande, ISO (AAAA-MM-GG oppure AAAA-MM-GGTHH:mm) */
  apertura?: string
  /** Chiusura delle domande, ISO (AAAA-MM-GG oppure AAAA-MM-GGTHH:mm) */
  scadenza?: string
  noteTermini?: string
  /** Per i bandi a sportello quando i fondi sono esauriti */
  chiusoManualmente?: boolean
  coinvolgimentoDih?: string
  /** Pagina ufficiale dell'ente erogatore */
  link?: string
  /** Eventuale approfondimento pubblicato nelle news del sito */
  approfondimento?: string
}

export const BANDI: Bando[] = [
  {
    id: 'investimenti-sostenibili-4-0-2026',
    titolo: 'Investimenti Sostenibili 4.0: 448 milioni per le PMI del Mezzogiorno',
    ente: 'Ministero delle Imprese e del Made in Italy',
    livello: 'Nazionale',
    ambiti: ['digitalizzazione', 'sostenibilita'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: [
      'Il bando finanziava investimenti delle PMI del Mezzogiorno nella trasformazione tecnologica e digitale e nella crescita sostenibile.',
      "Il Ministero delle Imprese e del Made in Italy ha stanziato complessivamente 448 milioni di euro per le PMI di Basilicata, Calabria, Campania, Molise, Puglia, Sicilia e Sardegna nell'ambito del nuovo bando Investimenti Sostenibili 4.0 – 2026.",
      "La presentazione delle domande si è conclusa il 6 ottobre 2026.",
    ],
    tipologia: 'Contributo e finanziamento',
    dotazioneEuro: 448000000,
    budget: '448 milioni di euro',
    modalita: 'scadenza',
    apertura: '2026-10-06T10:00',
    scadenza: '2026-10-06T17:00',
    noteTermini: 'Lo sportello è chiuso dal 7 ottobre 2026 per esaurimento delle risorse.',
    link: 'https://www.invitalia.it/incentivi-e-strumenti/investimenti-sostenibili-40-bando-2026',
    approfondimento: '/news/investimenti-sostenibili-4-0',
  },
  {
    id: 'sviluppo-competenze-secondo-sportello-2026',
    titolo: 'Sviluppo competenze specialistiche delle PMI – Secondo sportello 2026',
    ente: 'Ministero delle Imprese e del Made in Italy',
    livello: 'Nazionale',
    tipologia: 'Formazione',
    ambiti: ['competenze', 'digitalizzazione', 'sostenibilita'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: ['La misura finanzia servizi di formazione per il personale delle PMI del Mezzogiorno. Possono presentare domanda le imprese che non hanno già richiesto le agevolazioni al primo sportello.'],
    dotazioneEuro: 12449676,
    budget: '12.449.676 €, incrementabili con le risorse residue del primo sportello.',
    modalita: 'scadenza',
    apertura: '2026-09-10T12:00',
    scadenza: '2026-12-21T12:00',
    link: 'https://www.invitalia.it/incentivi-e-strumenti/sviluppo-competenze-specialistiche-delle-pmi',
    approfondimento: '/news/sviluppo-competenze-specialistiche',
  },
  ...ARCHIVIO_BANDI,
]

/**
 * Bandi fittizi per vedere filtri, stati e paginazione durante lo sviluppo.
 * Compaiono solo in locale (`npm run dev`) o aggiungendo `?demo` all'URL, mai di default online.
 */
export const BANDI_DEMO: Bando[] = [
  {
    id: 'demo-cyber-resilienza',
    titolo: copy('Bando Cyber Resilienza Imprese', "Business cyber resilience funding call"),
    ente: copy('Regione Campania', "Campania Region"),
    livello: 'Regionale',
    ambiti: ['cybersecurity'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: [copy('Contenuto di esempio. Contributi per audit di sicurezza, protezione dei dati e formazione del personale.', "Example. Grants for security audits, data protection and staff training.")],
    budget: copy('5 milioni di euro', "€5 million"),
    modalita: 'scadenza',
    apertura: '2026-09-01',
    scadenza: '2026-11-20T12:00',
    coinvolgimentoDih: copy('Supporto alla redazione della domanda e cyber assessment preliminare', "Help with preparing the application and an initial cyber assessment"),
    link: 'https://www.regione.campania.it',
  },
  {
    id: 'demo-voucher-digitalizzazione',
    titolo: copy('Voucher Digitalizzazione PMI 2026', "SME digitalisation vouchers 2026"),
    ente: copy('Camera di Commercio di Napoli', "Naples Chamber of Commerce"),
    livello: 'Regionale',
    ambiti: ['digitalizzazione', 'competenze'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: [copy('Contenuto di esempio. Voucher a fondo perduto per software gestionali, e-commerce, cloud e formazione digitale.', "Example. Non-repayable vouchers for management software, e-commerce, cloud services and digital training.")],
    budget: copy('2 milioni di euro', "€2 million"),
    modalita: 'scadenza',
    apertura: '2026-10-01',
    scadenza: '2026-12-15',
    link: 'https://www.na.camcom.it',
  },
  {
    id: 'demo-fondo-startup',
    titolo: copy('Fondo Innovazione Startup', "Start-up innovation fund"),
    ente: 'Invitalia',
    livello: 'Nazionale',
    ambiti: ['innovazione-ricerca', 'intelligenza-artificiale'],
    destinatari: ['startup'],
    abstract: [copy('Contenuto di esempio. Finanziamenti agevolati per startup innovative che sviluppano prodotti ad alto contenuto tecnologico.', "Example. Soft loans for innovative start-ups developing advanced technology products.")],
    modalita: 'sportello',
    apertura: '2026-03-01',
    link: 'https://www.invitalia.it',
  },
  {
    id: 'demo-credito-rsi',
    titolo: copy("Credito d'imposta Ricerca, Sviluppo e Innovazione", "Research, development and innovation tax credit"),
    ente: copy('Ministero delle Imprese e del Made in Italy', "Italian Ministry of Enterprises and Made in Italy"),
    livello: 'Nazionale',
    ambiti: ['innovazione-ricerca', 'digitalizzazione', 'sostenibilita'],
    destinatari: ['micro-piccole', 'medie', 'grandi', 'startup'],
    abstract: [copy("Contenuto di esempio. Credito d'imposta per attività di ricerca, sviluppo, innovazione tecnologica e design.", "Example. Tax credit for research, development, technological innovation and design.")],
    modalita: 'ricorrente',
    noteTermini: copy('in dichiarazione dei redditi', "claim through your tax return"),
    link: 'https://www.mimit.gov.it',
  },
  {
    id: 'demo-beni-40',
    titolo: copy('Finanziamento agevolato Beni 4.0', "Industry 4.0 equipment loans"),
    ente: copy('Ministero delle Imprese e del Made in Italy', "Italian Ministry of Enterprises and Made in Italy"),
    livello: 'Nazionale',
    ambiti: ['digitalizzazione', 'intelligenza-artificiale'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: [copy('Contenuto di esempio. Finanziamenti per macchinari, impianti e tecnologie digitali 4.0.', "Example. Finance for machinery, plant and Industry 4.0 digital technologies.")],
    modalita: 'scadenza',
    apertura: '2026-06-01',
    scadenza: '2027-03-31',
    link: 'https://www.mimit.gov.it',
  },
  {
    id: 'demo-transizione-green',
    titolo: copy('Transizione Green PMI', "Green transition for SMEs"),
    ente: copy('Regione Campania', "Campania Region"),
    livello: 'Regionale',
    ambiti: ['sostenibilita'],
    destinatari: ['micro-piccole', 'medie'],
    abstract: [copy('Contenuto di esempio. Contributi per efficientamento energetico, rinnovabili e processi produttivi a basso impatto.', "Example. Grants for energy efficiency, renewables and low-impact production.")],
    budget: copy('12 milioni di euro', "€12 million"),
    modalita: 'scadenza',
    apertura: '2026-12-01',
    scadenza: '2027-02-28',
    link: 'https://www.regione.campania.it',
  },
  {
    id: 'demo-digital-europe',
    titolo: copy('Digital Europe – Competenze digitali avanzate', "Digital Europe – advanced digital skills"),
    ente: copy('Commissione Europea', "European Commission"),
    livello: 'Europeo',
    ambiti: ['competenze', 'intelligenza-artificiale', 'cybersecurity'],
    destinatari: ['medie', 'grandi'],
    abstract: [copy('Contenuto di esempio. Progetti di formazione specialistica su AI, cybersecurity e calcolo ad alte prestazioni.', "Example. Specialised training projects in AI, cybersecurity and high-performance computing.")],
    modalita: 'scadenza',
    apertura: '2026-05-01',
    scadenza: '2027-01-20T17:00',
    link: 'https://digital-strategy.ec.europa.eu',
  },
  {
    id: 'demo-ricerca-collaborativa',
    titolo: copy('Programma Ricerca Collaborativa 2026', "Collaborative research programme 2026"),
    ente: copy('Ministero dell’Università e della Ricerca', "Italian Ministry of Universities and Research"),
    livello: 'Nazionale',
    ambiti: ['innovazione-ricerca'],
    destinatari: ['medie', 'grandi'],
    abstract: [copy('Contenuto di esempio. Progetti di ricerca industriale in partenariato tra imprese e università.', "Example. Industrial research projects run jointly by businesses and universities.")],
    modalita: 'scadenza',
    apertura: '2026-04-01',
    scadenza: '2026-09-30',
    link: 'https://www.mur.gov.it',
  },
  {
    id: 'demo-professionisti-digitali',
    titolo: copy('Professionisti Digitali', "Digital professionals"),
    ente: copy('Regione Campania', "Campania Region"),
    livello: 'Regionale',
    ambiti: ['digitalizzazione', 'competenze'],
    destinatari: ['professionisti'],
    abstract: [copy('Contenuto di esempio. Contributi a liberi professionisti per strumenti digitali e formazione.', "Example. Grants for self-employed professionals to purchase digital tools and training.")],
    modalita: 'scadenza',
    apertura: '2026-02-01',
    scadenza: '2026-07-15',
    link: 'https://www.regione.campania.it',
  },
  {
    id: 'demo-ai-manifattura',
    titolo: copy('AI per la manifattura', "AI for manufacturing"),
    ente: copy('Commissione Europea', "European Commission"),
    livello: 'Europeo',
    ambiti: ['intelligenza-artificiale', 'innovazione-ricerca'],
    destinatari: ['micro-piccole', 'medie', 'startup'],
    abstract: [copy("Contenuto di esempio. Cascade funding per sperimentare soluzioni di intelligenza artificiale nei processi produttivi.", "Example. Cascade funding for trials of artificial intelligence in manufacturing processes.")],
    budget: copy('Fino a 60.000 euro per impresa', "Up to €60,000 per business"),
    modalita: 'scadenza',
    apertura: '2027-01-15',
    scadenza: '2027-04-15',
    link: 'https://digital-strategy.ec.europa.eu',
  },
]

/* -------------------------------------------------------------------------- */
/* Tre domande per orientarsi (testi provvisori)                              */
/* -------------------------------------------------------------------------- */

export type StatoFiltro = 'tutti' | 'aperti' | 'in-scadenza' | 'in-apertura' | 'attivi' | 'chiusi' | 'informative' | 'incerti' | 'sospesi'

export interface Domanda {
  id: 'ambito' | 'destinatario' | 'tempi'
  titolo: string
  opzioni: { value: string; label: string; hint: string }[]
}

export const DOMANDE: Domanda[] = [
  {
    id: 'ambito',
    titolo: copy('Su cosa vuoi investire?', "What would you like to invest in?"),
    opzioni: AMBITI.map((a) => ({ value: a.id, label: a.label, hint: a.hint })),
  },
  {
    id: 'destinatario',
    titolo: copy('Che tipo di realtà rappresenti?', "What type of organisation do you represent?"),
    opzioni: [
      { value: 'micro-piccole', label: copy('Micro o piccola impresa', "Micro or small enterprise"), hint: copy('Fino a 49 dipendenti', "Up to 49 employees") },
      { value: 'medie', label: copy('Media impresa', "Medium-sized enterprise"), hint: copy('Da 50 a 249 dipendenti', "50 to 249 employees") },
      { value: 'grandi', label: copy('Grande impresa', "Large enterprise"), hint: copy('250 dipendenti o più', "250 or more employees") },
      { value: 'startup', label: copy('Startup o PMI innovativa', "Start-up or innovative SME"), hint: copy('Iscritta alla sezione speciale', "Listed in the special section of the business register") },
      { value: 'professionisti', label: copy('Libero professionista', "Self-employed professional"), hint: copy('Studi e attività con partita IVA', "Professional practices and VAT-registered businesses") },
    ],
  },
  {
    id: 'tempi',
    titolo: copy('Quando vorresti partire?', "When would you like to start?"),
    opzioni: [
      { value: 'aperti', label: copy('Il prima possibile', "As soon as possible"), hint: copy('Solo bandi già aperti', "Only calls already open") },
      { value: 'attivi', label: copy('Nei prossimi mesi', "In the next few months"), hint: copy('Bandi aperti o in apertura', "Calls open now or opening soon") },
      { value: 'in-apertura', label: copy('Voglio prepararmi in anticipo', "I want to prepare in advance"), hint: copy('Bandi che apriranno a breve', "Calls opening shortly") },
    ],
  },
]
