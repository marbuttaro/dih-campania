import { copy } from '../../i18n/copy'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { ContactPrefooter } from '@/components/sections/ContactPrefooter'

const DOCUMENTS = [
  {
    label: copy('Modello di Organizzazione, Gestione e Controllo ai sensi del D.Lgs. 231/2001', "Organisation, management and control model under Italian Legislative Decree 231/2001"),
    href: '/assets/trasparenza/modello-231.pdf',
  },
  {
    label: copy('Codice Etico', "Code of ethics"),
    href: '/assets/trasparenza/codice-etico.pdf',
  },
  {
    label: copy('Sistema sanzionatorio', "Disciplinary system"),
    href: '/assets/trasparenza/sistema-disciplinare.pdf',
  },
]

const ALBO_DOCUMENTS = [
  {
    label: copy('Avviso Albo delle competenze DIH', "Notice concerning the DIH register of experts"),
    href: '/assets/trasparenza/avviso-albo-competenze.pdf',
  },
  {
    label: copy('Modello domanda di iscrizione Albo Competenze', "Application form for the register of experts"),
    href: '/assets/trasparenza/modello-domanda-albo-competenze.pdf',
  },
  {
    label: copy('Albo delle competenze aggiornato al 02/04/2026', "Register of experts, updated 2 April 2026"),
    href: '/assets/trasparenza/albo-competenze-aggiornato.pdf',
  },
  {
    label: copy('Avviso Albo Operatori Economici DIH', "Notice concerning the DIH register of economic operators"),
    href: '/assets/trasparenza/avviso-albo-operatori-economici.pdf',
  },
  {
    label: copy('Modello domanda di iscrizione Albo Operatori Economici', "Application form for the register of economic operators"),
    href: '/assets/trasparenza/modello-domanda-albo-operatori-economici.pdf',
  },
  {
    label: copy('Albo degli operatori economici aggiornato al 07/01/2025', "Register of economic operators, updated 7 January 2025"),
    href: '/assets/trasparenza/albo-operatori-economici-aggiornato.pdf',
  },
]

function DocumentLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block text-brand-navy text-sm sm:text-base hover:underline"
    >
      {label}
    </a>
  )
}

export function TrasparenzaPage() {
  return (
    <>
      <Navbar />

      <main
        className="flex-grow pt-36 relative bg-cover bg-top bg-no-repeat bg-brand-surface"
        style={{ backgroundImage: "url('/assets/sfondo.svg')" }}
      >
        <div className="absolute inset-0 bg-white/15 pointer-events-none" />

        <div className="container-page relative z-10">
          <h1 className="text-[36px] lg:text-[52px] font-light text-brand-dark-navy leading-[1.2] tracking-tight mb-16">
            {copy("Trasparenza", "Transparency")}
          </h1>

          <div className="max-w-2xl flex flex-col gap-8 mb-20 lg:mb-28">
            <p className="text-sm sm:text-base text-brand-dark-navy/85 leading-relaxed">
              {copy("Nella Sezione trasparenza sono pubblicati i seguenti documenti:", "Original documents in Italian:")}
            </p>

            <div className="flex flex-col gap-4">
              {DOCUMENTS.map((doc) => (
                <DocumentLink key={doc.label} {...doc} />
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-brand-dark-navy text-sm sm:text-base font-semibold">
                {copy("Albo delle competenze e degli Operatori Economici", "Registers of experts and economic operators")}
              </h2>
              {ALBO_DOCUMENTS.map((doc) => (
                <DocumentLink key={doc.label} {...doc} />
              ))}
            </div>
          </div>
        </div>

        <ContactPrefooter />
      </main>

      <Footer />
    </>
  )
}
