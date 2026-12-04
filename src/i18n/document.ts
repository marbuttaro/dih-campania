import { isEnglish } from '../lib/language'

type PageHead = readonly [title: string, description: string]

const pages: Record<string, PageHead> = {
  '': ['Campania DIH — Digital Innovation Hub', 'Discover digital transformation services, funding calls and events for businesses and public bodies in Campania.'],
  'abc-del-digitale': ['Digital glossary', 'Explore key terms in digital innovation, cybersecurity and artificial intelligence, explained in plain language.'],
  bandi: ['Funding opportunities for innovation', 'Explore funding calls for digitalisation, cybersecurity, research and sustainability. Search by eligibility, funding type, budget or deadline.'],
  'chi-siamo': ['About us', 'Meet the partners, team and board of Campania Digital Innovation Hub, part of the Confindustria network.'],
  contatti: ['Contact us', 'Contact Campania DIH for information about services supporting digital transformation for businesses.'],
  'credito-d-imposta': ['Tax credit certification', 'Campania DIH and the EDIH PRIDE Consortium support businesses seeking certification for research, development, technological innovation and design tax credits.'],
  cybersecurity: ['Cybersecurity', 'Assess cybersecurity risks and strengthen the resilience of your organisation with Campania DIH.'],
  eventi: ['Events', 'Browse upcoming events, registration details, photos and reports from previous Campania DIH events.'],
  infosfera: ['Infosfera — The Campania DIH magazine', 'Browse the latest and previous issues of Infosfera, our twice-yearly magazine on innovation, technology and digital culture.'],
  'innova-co': ['Innova.CO — The Campania DIH community', 'Find partners and share digital innovation projects, technology and expertise in the Innova.CO community.'],
  'intelligenza-artificiale': ['Artificial intelligence', 'Explore data readiness, responsible adoption and practical AI applications for your organisation.'],
  news: ['News and archive', 'Read Campania DIH news, funding calls, events and opportunities.'],
  progetti: ['Projects', 'Explore local, national and European innovation projects involving Campania DIH.'],
  servizi: ['Services', 'Discover advisory, assessment, training and funding services for digital transformation.'],
  'trasformazione-digitale': ['Digital transformation', 'Assess digital maturity and develop a practical roadmap for your business.'],
  trasparenza: ['Transparency', 'Access governance documents, the code of ethics and public registers published by Campania DIH.'],
}

export function localisePublicHead() {
  if (!isEnglish()) return
  const section = location.pathname.split('/')[1].replace(/\.html$/, '').replace(/^index$/, '')
  const meta = pages[section === 'cms' ? 'news' : section]
  if (!meta) return
  document.title = meta[0].includes('Campania DIH') ? meta[0] : meta[0] + ' — Campania DIH'
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]') ?? document.createElement('meta')
  description.name = 'description'
  description.content = meta[1]
  if (!description.isConnected) document.head.append(description)
}
