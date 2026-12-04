import { LanguageSwitch } from '../LanguageSwitch'
import { localisePublicHead } from '../../i18n/document'
import { copy } from '../../i18n/copy'
import { useEffect, useState } from 'react'
import { MenuIcon, ChevronDown } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { NewsletterTab } from './NewsletterTab'
import { GlowCursor } from '@/components/effects/GlowCursor'

if (typeof document !== 'undefined') localisePublicHead()

const SERVIZI_SUBLINKS = [
  { href: '/trasformazione-digitale', label: copy('Trasformazione Digitale', "Digital transformation") },
  { href: '/cybersecurity', label: 'Cybersecurity' },
  { href: '/intelligenza-artificiale', label: copy('Intelligenza Artificiale', "Artificial intelligence") },
  { href: '/credito-d-imposta', label: copy("Credito d'imposta", "Tax credits") },
] as const

// Risorse (ABC del digitale) temporaneamente nascosta su richiesta
// const RISORSE_SUBLINKS = [
//   { href: '/abc-del-digitale', label: 'ABC del digitale' },
// ] as const

type NavSubLink = { href: string; label: string }
type NavLink =
  | { href: string; label: string }
  | { href: string; label: string; children: readonly NavSubLink[] }
  | { label: string; children: readonly NavSubLink[] }

// Le voci senza href (es. Risorse) servono solo ad aprire il sottomenu
const NAV_LINKS: readonly NavLink[] = [
  { href: '/servizi', label: copy('Servizi', "Services"), children: SERVIZI_SUBLINKS },
  { href: '/progetti', label: copy('Progetti', "Projects") },
  { href: '/bandi', label: copy('Bandi', "Funding calls") },
  { href: '/eventi', label: copy('Eventi', "Events") },
  { href: '/news', label: 'News' },
  // { label: 'Risorse', children: RISORSE_SUBLINKS },
  { href: '/infosfera', label: 'Infosfera' },
  // Newsletter temporaneamente nascosta su richiesta
  // { href: '#newsletter', label: 'Newsletter' },
  { href: '/innova-co', label: 'Innova.Co' },
  { href: '/chi-siamo', label: copy('Chi Siamo', "About us") },
] as const

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const path = window.location.pathname
  const isHome = path === '/' || path.endsWith('index.html') || path === ''

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const getLinkHref = (href: string) => {
    if (href.startsWith('/')) return href
    return isHome ? href : `/${href}`
  }

  return (
    <>
    <nav
      className={cn(
        'fixed top-0 left-0 w-full z-50 flex justify-center px-4 sm:px-6 transition-all duration-400',
        scrolled ? 'py-2.5' : 'py-5',
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between w-full max-w-[1280px] rounded-[21px] transition-all duration-400 pl-10 pr-10 sm:pl-8 sm:pr-8 lg:pl-8 lg:pr-6 py-2.5',
          scrolled
            ? 'bg-brand-dark-navy/60 backdrop-blur-[15px] border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2)]'
            : 'bg-[linear-gradient(90deg,#001933_0%,#002D5C_100%)] shadow-[0_10px_30px_rgba(0,0,0,0.15)]',
        )}
      >
        <a href="/" className="flex items-center shrink-0">
          <img src="/assets/logo-dih-icon.png" alt="Campania DIH" className="h-9 xl:hidden block" />
          <img src="/assets/logo DIH.svg" alt="Campania DIH" className="h-10 hidden xl:block" />
        </a>

        <div className="hidden xl:flex items-center gap-5">
          {NAV_LINKS.map((link) =>
            'children' in link ? (
              <div key={link.label} className="relative group py-2 -my-2">
                {'href' in link ? (
                  <a
                    href={getLinkHref(link.href)}
                    className="flex items-center gap-1 whitespace-nowrap text-[14px] xl:text-[15px] font-normal text-[#E3EAEC] hover:text-white transition-colors"
                  >
                    {link.label}
                    <ChevronDown className="size-4 transition-transform duration-200 group-hover:rotate-180" />
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-haspopup="true"
                    className="flex items-center gap-1 whitespace-nowrap text-[14px] xl:text-[15px] font-normal text-[#E3EAEC] hover:text-white focus-visible:text-white transition-colors cursor-default"
                  >
                    {link.label}
                    <ChevronDown className="size-4 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" />
                  </button>
                )}
                <div className="absolute left-0 top-full pt-2 opacity-0 invisible -translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 transition-all duration-200 z-50">
                  <div className="min-w-[240px] rounded-xl bg-brand-dark-navy/95 backdrop-blur-md border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.3)] py-2">
                    {link.children.map((child) => (
                      <a
                        key={child.href}
                        href={getLinkHref(child.href)}
                        className="block px-4 py-2.5 text-sm text-[#E3EAEC] hover:text-white hover:bg-white/10 transition-colors"
                      >
                        {child.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a
                key={link.label}
                href={getLinkHref(link.href)}
                className="whitespace-nowrap text-[14px] xl:text-[15px] font-normal text-[#E3EAEC] hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ),
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <LanguageSwitch />
          <div className="hidden xl:flex">
          <Button
            asChild
            className="bg-[#8EBEF7] text-[#013167] hover:bg-white hover:translate-y-0 px-6 rounded-xl font-bold"
          >
            <a href="/contatti">{copy("Contattaci", "Contact us")}</a>
          </Button>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="xl:hidden -mr-3 inline-flex items-center justify-center size-10 text-white hover:text-white/80 transition-colors"
              aria-label={copy("Apri menu", "Open menu")}
            >
              <MenuIcon className="size-7" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[85%] sm:w-80 h-dvh overflow-y-auto overscroll-contain pb-[max(2rem,env(safe-area-inset-bottom))]">
            <SheetHeader>
              <SheetTitle>
                <img
                  src="/assets/logo DIH.svg"
                  alt="Campania DIH"
                  className="h-10"
                />
              </SheetTitle>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <div key={link.label}>
                  {'href' in link ? (
                    <SheetClose asChild>
                      <a
                        href={getLinkHref(link.href)}
                        className="block px-3 py-3 rounded-md text-base text-white/90 hover:bg-white/10 transition-colors"
                      >
                        {link.label}
                      </a>
                    </SheetClose>
                  ) : (
                    <span className="block px-3 py-3 text-base text-white/90">{link.label}</span>
                  )}
                  {'children' in link && link.children && (
                    <div className="flex flex-col gap-0.5 pl-6 mb-1">
                      {link.children.map((child) => (
                        <SheetClose asChild key={child.href}>
                          <a
                            href={getLinkHref(child.href)}
                            className="block px-3 py-2 rounded-md text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                          >
                            {child.label}
                          </a>
                        </SheetClose>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <SheetClose asChild>
              <Button
                asChild
                className="mt-6 w-full bg-[#8EBEF7] text-[#013167] hover:bg-white font-bold"
              >
                <a href="/contatti">{copy("Contattaci", "Contact us")}</a>
              </Button>
            </SheetClose>
          </SheetContent>
        </Sheet>
        </div>
      </div>
    </nav>

    <NewsletterTab />
    {/* Bagliore del cursore vicino ai pulsanti, su tutte le pagine */}
    <GlowCursor />
    </>
  )
}
