import { copy } from '../../i18n/copy'
import manifest from './infosferaManifest.json'

export type InfosferaIssue = {
  id: string
  label: string
  title: string
  cover: string
  /**
   * Pagine dell'anteprima libera (dalla copertina all'editoriale compreso), in ordine.
   * Le pagine successive non sono pubblicate sul sito: si leggono solo dal PDF completo.
   */
  previewPages: string[]
  pageCount: number
  /** Pagine bianche dell'anteprima (numerate da 1): saltate quando si legge una pagina alla volta */
  blankPages?: number[]
  /** Testo di presentazione mostrato sotto la copertina */
  description?: string
  authors?: { name: string; role: string }[]
}

function preview(id: keyof typeof manifest) {
  const item=manifest[id]
  return { pageCount:item.pages, previewPages:Array.from({length:item.preview},(_,i)=>`/assets/infosfera/numeri/${id}/anteprima/pagina-${String(i+1).padStart(2,'0')}.webp`) }
}

export const LATEST_ISSUE: InfosferaIssue = {
  id: '12',
    ...preview('12'),
  label: copy('N°1/2026 · Anno VII · Ottobre 2026', "Issue 1/2026 · Year VII · October 2026"),
  title: copy('Intelligenza Artificiale tra opportunità e cambiamenti', "Artificial intelligence: opportunities and change"),
  cover: '/assets/infosfera/numeri/12/copertina.webp',

  blankPages: [2],
}

export const EDITORIAL_TEAM = [
  { role: copy('Direttore responsabile', "Editor-in-chief"), name: 'Edoardo Imperiale' },
  { role: copy('Coordinamento editoriale', "Editorial coordination"), name: 'Valentina Monarco' },
]


/**
 * Archivio dal più recente. Numerazione corretta dall'utente il 20/11/2026:
 * Guardiani digitali 2/2024, The European Way 1/2025, Underwater 2/2025, IA 1/2026.
 * Gli originali completi sono serviti esclusivamente dall'API dopo il modulo.
 */
export const PAST_ISSUES: InfosferaIssue[] = [
  {
    id: '11',
    ...preview('11'),
    label: copy('N°2/2025', "Issue 2/2025"),
    title: copy('Underwater, supercalcolo e quanti: economie in trasformazione', "Underwater technology, supercomputing and quantum technologies: economies in transition"),
    cover: '/assets/infosfera/numeri/11/copertina.webp',

    description:
      copy("Approfondiamo il ruolo delle infrastrutture digitali e delle tecnologie avanzate nella trasformazione dei sistemi economici, con particolare attenzione alla blue economy, al supercalcolo, all'intelligenza artificiale e alla sovranità tecnologica.", "This issue explores how digital infrastructure and advanced technologies are reshaping economies, with a focus on the blue economy, supercomputing, artificial intelligence and technological sovereignty."),
    authors: [
      { name: 'Marina Calderone', role: copy('Ministra del Lavoro e delle Politiche Sociali', "Minister of Labour and Social Policies") },
      { name: 'Pierroberto Folgiero', role: copy('Amministratore delegato e Direttore generale di Fincantieri', "Chief Executive Officer and General Manager, Fincantieri") },
      { name: 'Francesca Rossi', role: copy('Ricercatrice ed esperta internazionale di intelligenza artificiale', "Researcher and international expert in artificial intelligence") },
      { name: 'Antonello Testa', role: copy('Esperto e interlocutore sui temi della Blue Economy', "Blue economy expert and contributor") },
    ],
  },
  {
    id: '10',
    ...preview('10'),
    label: copy('N°1/2025', "Issue 1/2025"),
    title: 'The European Way: Innovation, Sovereignty and Peace',
    cover: '/assets/infosfera/numeri/10/copertina.webp',

    description:
      copy("Affrontiamo il rapporto tra innovazione, autonomia strategica europea e centralità della persona, analizzando le implicazioni etiche dell'intelligenza artificiale, le priorità per la digitalizzazione italiana e le applicazioni dell'AI e della robotica.", "This issue explores innovation, European strategic autonomy and the role of people in technological change. Topics include AI ethics, Italy’s digitalisation priorities and practical applications of AI and robotics."),
    authors: [
      {
        name: 'Paolo Benanti',
        role: copy("Teologo francescano, docente universitario ed esperto di etica delle tecnologie e dell'intelligenza artificiale", "Franciscan theologian, university professor and expert in ethics of technologies and artificial intelligence"),
      },
      { name: 'Massimo Dal Checco', role: copy('Presidente Anitec-Assinform', "President Anitec-Assinform") },
      { name: 'Guido Scorza', role: copy('Componente del Garante per la protezione dei dati personali', "Component of the Data Protection Supervisor") },
      { name: 'Fanny Ficuciello', role: copy('Professoressa associata in Robotica, Università degli Studi di Napoli Federico II', "Associate Professor in Robotics, University of Naples Federico II") },
    ],
  },
  {
    id: '9',
    ...preview('9'),
    label: copy('N°2/2024', "Issue 2/2024"),
    title: copy('Guardiani digitali', "Digital Guardians"),
    cover: '/assets/infosfera/numeri/9/copertina.webp',

    description:
      copy('Focus sulla cybersecurity come fattore di crescita e resilienza delle imprese, esaminando la sicurezza delle infrastrutture, la dipendenza tecnologica, la trasformazione industriale e le implicazioni sociali e politiche della digitalizzazione.', "This issue looks at cybersecurity as a foundation for business growth and resilience, covering infrastructure security, technological dependence, industrial transformation and the social and political effects of digitalisation."),
    authors: [
      { name: 'Nunzia Ciardi', role: copy('Vice Direttore Generale ACN', "Deputy Director General ACN") },
      { name: 'Marco Nocivelli', role: copy('Vicepresidente Confindustria', "Vice-President") },
      { name: 'Sebastiano Maffettone', role: copy('Filosofo politico e docente universitario', "Political philosopher and university professor") },
      { name: copy('Paola Girdinio e Georgia Cesarone', 'Paola Girdinio and Georgia Cesarone'), role: 'Competence Center Start4.0' },
    ],
  },
  {
    id: '7',
    ...preview('7'),
    label: copy('N°1/2024', "Issue 1/2024"),
    title: copy('Il potere della conoscenza: evoluzione del capitale umano', "The power of knowledge: evolution of human capital"),
    cover: '/assets/infosfera/numeri/7/copertina.webp',

    description:
      copy("Analizziamo il valore della conoscenza e delle competenze nell'era digitale, approfondendo l'impatto dell'intelligenza artificiale sui processi produttivi, l'evoluzione del capitale umano, le tecnologie dei microchip e i nuovi modelli di innovazione.", "This issue explores the value of knowledge and skills in the digital age, including AI in production, workforce development, microchip technology and new approaches to innovation."),
    authors: [
      { name: 'Sergio Dompè', role: copy('Presidente Comitato Leonardo', "Chairman of the Leonardo Committee") },
      { name: 'Stefania Matrone', role: copy('Manager di WINDTRE', "Manager of WINDTRE") },
      { name: 'Cesare Alemanni', role: copy('Giornalista e scrittore, esperto di industria e tecnologia', "Journalist and writer, industry and technology expert") },
      { name: 'Martina Lascialfari', role: copy('Direttrice Fondo per la Repubblica Digitale', "Director Fund for the Digital Republic") },
    ],
  },
  {
    id: '6',
    ...preview('6'),
    label: copy('N°2/2023', "Issue 2/2023"),
    title: copy('Green Tech, sostenibilità e transizione competitiva', "Green Tech, sustainability and competitive transition"),
    cover: '/assets/infosfera/numeri/6/copertina.webp',

    description:
      copy("Approfondiamo la transizione ecologica come opportunità di sviluppo industriale, affrontando la sostenibilità ambientale, economica e sociale, esaminando le transizioni energetica e digitale, l'innovazione nei trasporti, le infrastrutture intelligenti e i nuovi modelli di sviluppo industriale.", "This issue examines how the green transition can support industrial development. It covers environmental, economic and social sustainability, the energy and digital transitions, transport innovation, smart infrastructure and emerging industrial models."),
    authors: [
      { name: 'Gilberto Pichetto Fratin', role: copy("Ministro dell'Ambiente e della Sicurezza Energetica", "Minister for Environment and Energy Security") },
      { name: "Antonio D'Amato", role: copy('Presidente Cavalieri del Lavoro', "President Cavalieri del Lavoro") },
      { name: 'Agostino Re Rebaudengo', role: copy('Presidente di Elettricità Futura', "Chairman of Electricity Futura") },
      { name: 'Ulderigo Zona', role: copy('Direttore Hitachi Rail', "Director Hitachi Rail") },
    ],
  },
  {
    id: '5',
    ...preview('5'),
    label: copy('N°1/2023', "Issue 1/2023"),
    title: 'Driving Innovation(s)',
    cover: '/assets/infosfera/numeri/5/copertina.webp',

    description:
      copy("Approfondiamo l'evoluzione del rapporto tra persone e tecnologie, con particolare attenzione all'intelligenza artificiale e alla digitalizzazione dei processi industriali. Esaminiamo il ruolo degli European Digital Innovation Hub, le applicazioni del supercalcolo alle PMI e il modello degli smart port, attraverso l'esperienza del porto di Trieste.", "This issue explores how people interact with technology, focusing on artificial intelligence and digitalisation in industry. It looks at European Digital Innovation Hubs, supercomputing applications for SMEs and smart ports, drawing on the experience of the Port of Trieste."),
    authors: [
      {
        name: 'Lucilla Sioli',
        role: copy("Direttrice per l'Intelligenza artificiale e l'industria digitale presso la Commissione europea", "Director for Artificial Intelligence and Digital Industry at the European Commission"),
      },
      { name: 'Federico Cabitza', role: copy("Professore associato di Interazione Uomo-Macchina all'Università di Milano Bicocca", "Associate Professor of Interaction Man-machine at the University of Milan Bicocca") },
      { name: "Zeno D'Agostino", role: copy('Presidente Autorità di Sistema Portuale del Mare Adriatico Orientale', "President Authority of Harbour System of the Eastern Adriatic Sea") },
      { name: 'Antonio Zoccoli', role: copy('Professore di fisica, Università degli Studi di Bologna', "Professor of Physics, University of Bologna") },
    ],
  },
  {
    id: '4',
    ...preview('4'),
    label: copy('N°2/2022', "Issue 2/2022"),
    title: copy("Cambiamento d'epoca – Green is Blue: scenari di sostenibilità digitale", "Change of epoch – Green is Blue: scenarios of digital sustainability"),
    cover: '/assets/infosfera/numeri/4/copertina.webp',

    description:
      copy("Esploriamo l'intreccio tra transizione ecologica e trasformazione digitale (twin transition) come risposta alle sfide energetiche, industriali e ambientali del presente. Scopriamo il potenziale trasformativo delle energie pulite (rinnovabili e nucleare), i paradigmi dell'Open Innovation e l'impatto filosofico e sociale dell'intelligenza artificiale e del cloud.", "This issue explores how the green and digital transitions can address energy, industrial and environmental challenges. It looks at renewables and nuclear power, open innovation, and the philosophical and social implications of AI and cloud computing."),
    authors: [
      { name: 'Franco Bernabè', role: copy('Cavaliere del Lavoro', "Knight of Work") },
      { name: 'Nicola Lanzetta', role: copy('Direttore Italia di Enel', "Director Italy of Enel") },
      { name: 'Umberto Minopoli', role: copy("Presidente dell'Associazione Nucleare Italiana", "President of the Italian Nuclear Association") },
      { name: 'Anthony Elliott', role: copy("Sociologo e pensatore sui temi dell'impatto sociale delle nuove tecnologie", "Sociologist and thinker on the issues of the social impact of new technologies") },
      { name: 'Henry Chesbrough', role: copy("Teorico dell'Open Innovation", "Theoretician of Open Innovation") },
      { name: 'Federico Maffezzoli', role: copy("Ricercatore dell'Osservatorio Smart Agrifood", "Researcher of the Smart Agrifood Observatory") },
      { name: copy('Silvia Petrone e Marco Pini', 'Silvia Petrone and Marco Pini'), role: copy("Ricercatori dell'Istituto Tagliacarne", "Researchers of the Tagliacarne Institute") },
    ],
  },
  {
    id: '3',
    ...preview('3'),
    label: copy('N°1/2022', "Issue 1/2022"),
    title: copy('Tecnologia e innovazione, la forza che unisce', "Technology and innovation, the strength that unites"),
    cover: '/assets/infosfera/numeri/3/copertina.webp',

    description:
      copy("Analizziamo l'innovazione e la transizione digitale come leve strategiche e politiche indispensabili per la competitività. Approfondiamo l'internazionalizzazione del Made in Italy, lo stato della ricerca scientifica italiana, le filiere 4.0, la nascita dell'acceleratore Terra Next per la bioeconomia e le nuove frontiere del Fintech.", "This issue explores the role of innovation and digital policy in competitiveness. Topics include the internationalisation of Italian industry, scientific research in Italy, Industry 4.0 supply chains, the Terra Next bioeconomy accelerator and developments in fintech."),
    authors: [
      { name: 'Anna Ascani', role: copy('Sottosegretario di Stato al Ministero dello Sviluppo Economico', "State Secretary to the Ministry of Economic Development") },
      { name: 'Mauro Alfonso', role: copy('Amministratore Delegato e Direttore Generale di SIMEST', "Managing Director and General Manager of SIMEST") },
      { name: 'Carlo Ferro', role: copy("Presidente dell'Agenzia ICE", "President of the ICE Agency") },
      { name: 'Nicola Lener', role: copy("Ambasciatore d'Italia negli Emirati Arabi Uniti", "Ambassador of Italy to the United Arab Emirates") },
      {
        name: 'Doris Messina',
        role: copy('Chief Digital Transformation Officer di Banca Sella e co-founder del Fintech District', "Chief Digital Transformation Officer of Banca Sella and co-founder of the Fintech District"),
      },
      { name: 'Francesca Bria', role: copy('Presidente di CDP Venture Capital', "Chairman of CDP Venture Capital") },
      { name: 'Riccardo Porro', role: copy('Chief Operating Officer di Cariplo Factory', "Chief Operating Officer of Cariplo Factory") },
    ],
  },
  {
    id: '2',
    ...preview('2'),
    label: copy('N°2/2021', "Issue 2/2021"),
    title: copy('La forza magnetica della città', "The magnetic force of the city"),
    cover: '/assets/infosfera/numeri/2/copertina.webp',

    description:
      copy('Affrontiamo il ripensamento del paradigma urbano e delle smart city nell\'era della transizione digitale ed ecologica. Analizziamo i modelli di sviluppo delle grandi metropoli globali, unendo le potenzialità delle nuove tecnologie (5G, IoT, intelligenza artificiale) con la sostenibilità ambientale e la centralità del capitale umano.', "This issue looks at how the green and digital transitions are changing cities. It explores the development of major cities worldwide and how 5G, the Internet of Things and AI can support environmental sustainability and the people who live there."),
    authors: [
      { name: 'Maria Cristina Messa', role: copy("Ministro dell'Università e della Ricerca", "Minister of University and Research") },
      {
        name: 'Carlo Robiglio',
        role: copy('Presidente di Piccola Industria Confindustria e Vicepresidente di Confindustria', "Chairman of Small Industry Confindustria and Vice-President of Confindustria"),
      },
      {
        name: 'Carlo Ratti',
        role: copy('Architetto, ingegnere e direttore del Senseable City Lab presso il MIT di Boston', "Architect, engineer and director of Senseable City Lab at MIT in Boston"),
      },
      { name: 'Juhana Mikael Vartiainen', role: copy('Sindaco di Helsinki', "Mayor of Helsinki") },
      { name: 'Alison Gilliland', role: copy('Sindaca di Dublino (Lord Mayor)', "Dublin mayor (Lord Mayor)") },
    ],
  },
  {
    id: '1',
    ...preview('1'),
    label: copy('N°1/2021', "Issue 1/2021"),
    title: copy('Aumentare il futuro', "Increase the future"),
    cover: '/assets/infosfera/numeri/1/copertina.webp',

    description:
      copy("Affrontiamo il tema della transizione digitale e culturale delle PMI italiane verso l'Industria 4.0 e la preparazione all'Industria 5.0, con un forte focus sul ruolo strategico del Mezzogiorno, del PNRR, del capitale umano e della sicurezza informatica.", "This issue follows the digital and cultural transition of Italian SMEs towards Industry 4.0 and their preparations for Industry 5.0. It examines the roles of southern Italy, the National Recovery and Resilience Plan, workforce skills and cybersecurity."),
    authors: [
      { name: 'David Weinberger', role: copy("Tecnologo e filosofo dell'informazione", "Technologist and information philosopher") },
      { name: 'Marco Taisch', role: copy('Presidente Competence Center MADE', "President Competence Center MADE") },
      { name: 'Gianluigi Viscardi', role: copy('Presidente Rete Nazionale DIH Confindustria', "National Network President DIH Confindustria") },
      { name: copy('Paolo Rostirolla ed Enrico Mercadante', 'Paolo Rostirolla and Enrico Mercadante'), role: copy('Leonardo e Cisco', "Leonardo and Cisco") },
      { name: 'Paolo Prinetto', role: copy('Laboratorio CINI Cybersecurity', "CINI Cybersecurity Laboratory") },
    ],
  },
  {
    id: '0',
    ...preview('0'),
    label: copy('N°1/2020', "Issue 1/2020"),
    title: copy('Perché il digitale è un destino', "Because digital is a destiny"),
    cover: '/assets/infosfera/numeri/0/copertina.webp',

    description:
      copy("Il numero d'esordio del magazine esplora la pervasività della rivoluzione digitale e dell'Industria 4.0, mostrando come l'innovazione tecnologica, l'intelligenza artificiale e la robotica non siano opzioni accessorie, ma leve strategiche indispensabili per la competitività delle imprese.", "The first issue explores the reach of the digital revolution and Industry 4.0, and the strategic role that technological innovation, artificial intelligence and robotics play in business competitiveness."),
    authors: [
      { name: 'Luigi Nicolais', role: copy('Presidente Campania Digital Innovation Hub', "President of Campania Digital Innovation Hub") },
      { name: 'Elio Catania', role: copy('Consigliere per la politica industriale del MISE', "MISE Industrial Policy Adviser") },
      {
        name: 'Andrea Bianchi',
        role: copy('Responsabile pianificazione strategica e politiche industriali di Invitalia', "Invitalia Strategic Planning and Industrial Policy Manager"),
      },
      { name: 'Luciano Floridi', role: copy("Professore di Filosofia ed Etica dell'informazione all'Università di Oxford", "Professor of Philosophy and Information Ethics at the University of Oxford") },
      { name: 'Piero Salatino', role: copy('Presidente MedITech e Preside Scuola Politecnica Federico II', "President MedITech and Dean Polytechnic School Federico II") },
      { name: 'Bruno Siciliano', role: copy("Ordinario di Controlli e Robotica all'Università Federico II", "Professor of Control Engineering and Robotics at the University of Naples Federico II") },
    ],
  },
]
