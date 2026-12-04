import { isEnglish } from '../../lib/language'

export const TIPOLOGIA_PARTNER_OPTIONS = [
  'Grandi Imprese',
  'Medie Imprese',
  'Piccole Imprese',
  'Micro, Start-up innovative',
  'Incubatori',
  'Distretti/poli/cluster',
  'Università/enti di formazione',
  'Organismi di Ricerca pubblici e privati',
  'Istituzioni nazionali ed internazionali operanti nel campo della ricerca e sperimentazione',
  'Centri di competenza, European Digital Innovation Hub, Digital Innovation Hub, Poli di innovazione',
  'Enti istituzionali',
  'Associazioni, Ordini Professionali, Fondazioni ed altri Enti di diritto privato',
  'Banche, investitori e fondi (ovvero Fondazioni bancarie e Istituti di credito)',
  'Assicurazioni',
  "Altri soggetti di diritto pubblico o privato, che condividano gli scopi e l'oggetto della Società",
]

const partnerLabels: Record<string, string> = {
  'Grandi Imprese': 'Large enterprises',
  'Medie Imprese': 'Medium-sized enterprises',
  'Piccole Imprese': 'Small enterprises',
  'Micro, Start-up innovative': 'Microenterprises and innovative start-ups',
  'Incubatori': 'Incubators',
  'Distretti/poli/cluster': 'Districts, hubs and clusters',
  'Università/enti di formazione': 'Universities and training organisations',
  'Organismi di Ricerca pubblici e privati': 'Public and private research organisations',
  'Istituzioni nazionali ed internazionali operanti nel campo della ricerca e sperimentazione': 'National and international research and experimentation institutions',
  'Centri di competenza, European Digital Innovation Hub, Digital Innovation Hub, Poli di innovazione': 'Competence centres, European Digital Innovation Hubs, Digital Innovation Hubs and innovation hubs',
  'Enti istituzionali': 'Institutional bodies',
  'Associazioni, Ordini Professionali, Fondazioni ed altri Enti di diritto privato': 'Associations, professional bodies, foundations and other private-law entities',
  'Banche, investitori e fondi (ovvero Fondazioni bancarie e Istituti di credito)': 'Banks, investors and funds (including banking foundations and credit institutions)',
  'Assicurazioni': 'Insurance companies',
  "Altri soggetti di diritto pubblico o privato, che condividano gli scopi e l'oggetto della Società": 'Other public or private bodies that share the aims and purpose of the organisation',
  'Quota Finanziaria': 'Financial contribution',
  'Beni': 'Goods',
  'Attività Finanziarie/Servizi': 'Financial activities / services',
}

export function partnerOptionLabel(value: string) {
  return isEnglish() ? partnerLabels[value] ?? value : value
}
