import { copy } from '../i18n/copy'
import { useEffect, useState } from 'react'
import { Navbar } from '../components/sections/Navbar'
import { Footer } from '../components/sections/Footer'
import { articleTitle, articleUrl, formatDate, getArticle, listArticles, listCategories, PAGE_SIZE, type Article, type Category } from '../lib/articles'
import { requireSupabase } from '../lib/supabase'
import { safeHtml, plainText } from '../lib/content'

const FEATURED_COUNT = 3

/** Stessa card degli "Appuntamenti" in home, senza il riquadro data sull'immagine: titolo, riga info, testo e pulsante */
function Card({ article, categories }: { article: Article; categories: Category[] }) {
  const url = articleUrl(article.slug)
  // "In evidenza" è una categoria tecnica del vecchio WordPress: non serve mostrarla
  const categoryNames = article.category_slugs
    .filter(slug => !slug.includes('evidenza'))
    .slice(0, 2)
    .map(slug => categories.find(c => c.slug === slug)?.name || slug)
  return <article className="bg-white rounded-[28px] overflow-hidden shadow-neumorphic flex flex-col w-full max-w-[380px] sm:min-h-[410px] mx-auto transition-transform duration-300 hover:-translate-y-2">
    <a href={url} tabIndex={-1} aria-hidden="true" className="relative block h-[150px] sm:h-[195px] overflow-hidden">
      {article.featured_image
        ? <img src={article.featured_image} alt="" loading="lazy" className="w-full h-full object-cover" />
        // Metà dell'archivio migrato non ha immagine: fondo blu del sito con il logo
        : <div className="w-full h-full bg-[url('/assets/sfondo_form.png')] bg-cover bg-center flex items-center justify-start pl-8"><img src="/assets/logo DIH.svg" alt="" className="w-[52%] opacity-80" /></div>}
    </a>
    {/* Da telefono la card è compatta: solo titolo, categoria/data e "Leggi" */}
    <div className="px-6 py-4 sm:px-7 sm:pt-6 sm:pb-6 flex-1 flex flex-col justify-between">
      <div className="mb-2 sm:mb-4">
        <h3 className="font-medium text-[18px] sm:text-[22px] text-brand-navy leading-tight line-clamp-2 sm:line-clamp-3"><a href={url} className="hover:underline">{articleTitle(article)}</a></h3>
        <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-sm font-medium text-brand-navy/80">{[...categoryNames, formatDate(article.published_at)].join(' | ')}</p>
        <p className="max-sm:hidden mt-3 text-[15px] font-light text-brand-dark-navy leading-snug line-clamp-3">{plainText(article.excerpt || article.content_html).slice(0, 180)}</p>
      </div>
      <div className="flex justify-end">
        <a href={url} className="bg-brand-ice/50 border border-white/50 text-brand-dark-navy px-6 py-2 sm:px-8 sm:py-3 rounded-xl font-semibold text-[15px] sm:text-lg shadow-neumorphic inline-block no-underline transition-colors duration-300 hover:bg-[#E3EAEC]" aria-label={copy(`Leggi: ${articleTitle(article)}`, `Read ${articleTitle(article)}`)}>{copy("Leggi", "Read")}</a>
      </div>
    </div>
  </article>
}

export default function PublicNews({ slug }: { slug?: string }) {
  const params = new URLSearchParams(window.location.search)
  const page = Math.max(1, Number.parseInt(params.get('pagina') || '1', 10) || 1)
  const search = params.get('q') || ''
  const category = params.get('categoria') || ''
  const year = params.get('anno') || ''
  // Senza filtri le 3 news più recenti stanno solo "in evidenza", quindi l'archivio parte dalla quarta
  const archiveOffset = search || category || year ? 0 : FEATURED_COUNT
  const [categories, setCategories] = useState<Category[]>([])
  const [years, setYears] = useState<number[]>([])
  const [article, setArticle] = useState<Article | null>(null)
  const [articles, setArticles] = useState<Article[]>([])
  const [featured, setFeatured] = useState<Article[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const [cats, result, current, archive, latest] = await Promise.all([
          listCategories(), listArticles(slug ? { limit: 4 } : { page, search, category, year, offset: archiveOffset }),
          slug ? getArticle(slug) : Promise.resolve(null), requireSupabase().rpc('article_years'),
          slug ? Promise.resolve(null) : listArticles({ limit: FEATURED_COUNT }),
        ])
        if (archive.error) throw archive.error
        if (!alive) return
        setCategories(cats); setArticles(result.articles); setCount(result.count); setArticle(current); setFeatured(latest?.articles ?? [])
        setYears((archive.data as { year: number }[]).map(v => v.year))
        document.title = current ? `${articleTitle(current)} — Campania DIH` : slug ? copy('Articolo non trovato — Campania DIH', "Article not found — Campania DIH") : copy('News e archivio — Campania DIH', "News and archive — Campania DIH")
        const description = document.querySelector('meta[name="description"]')
        if (description && current) description.setAttribute('content', current.seo_description || plainText(current.excerpt || current.content_html).slice(0, 160))
      } catch { if (alive) setError(copy('Non è stato possibile caricare l’archivio. Riprova tra poco.', "We couldn’t load the archive. Please try again shortly.")) }
      finally { if (alive) setLoading(false) }
    }
    void load(); return () => { alive = false }
  }, [slug, page, search, category, year, archiveOffset])
  const pageUrl = (value: number) => { const p = new URLSearchParams(params); p.set('pagina', String(value)); return `/news?${p}` }
  return <><Navbar /><main className="cms flex-grow bg-brand-surface pt-36 sm:pt-40 pb-24"><div className="container-page">
    <a href={slug ? '/news' : '/'} className="text-sm underline">← {slug ? copy('Tutte le news', "All news") : 'Home'}</a>
    {loading ? <p role="status" className="panel mt-8">{copy("Caricamento…", "Loading…")}</p> : error ? <div role="alert" className="panel mt-8"><p>{error}</p><button className="mt-4" onClick={() => window.location.reload()}>{copy("Riprova", "Try again")}</button></div> : slug ? article ? <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-12 mt-8">
      <article>
        <header><div className="flex flex-wrap gap-2 mb-4">{article.category_slugs.map(s => <a key={s} href={`/news?categoria=${encodeURIComponent(s)}`} className="bg-brand-ice px-3 py-1 rounded-full text-xs">{categories.find(c => c.slug === s)?.name || s}</a>)}</div><h1 className="text-3xl sm:text-4xl lg:text-[46px] leading-[1.2] font-light text-brand-navy">{articleTitle(article)}</h1><p className="mt-5 text-sm"><time dateTime={article.published_at}>{formatDate(article.published_at)}</time>{article.author_name && ` · ${article.author_name}`}</p></header>
        {(article.status !== 'published' || new Date(article.published_at) > new Date()) && <p className="success my-5">{copy("Anteprima riservata alla redazione — questo articolo non è ancora pubblico.", "Editorial preview — this article has not yet been published.")}</p>}
        {article.featured_image && <img src={article.featured_image} alt={article.featured_image_alt} className="w-full max-h-[560px] object-contain rounded-2xl my-9" />}
        {article.event_at && <p className="panel my-6">{copy("Evento: ", "Event: ")}{formatDate(article.event_at, true)}{article.event_location && ` · ${article.event_location}`}</p>}
        <div className="article-content mt-8" dangerouslySetInnerHTML={{ __html: safeHtml(article.content_html) }} />
        {article.tags.length > 0 && <p className="text-sm mt-8">{copy("Tag: ", "Tags: ")}{article.tags.filter(Boolean).join(', ')}</p>}
      </article>
      <aside><div className="panel"><h2 className="text-2xl mb-6">{copy("Altre news", "More news")}</h2>{articles.filter(a => a.id !== article.id).slice(0, 3).map(a => <div key={a.id} className="border-t py-5"><a className="font-medium hover:underline" href={articleUrl(a.slug)}>{articleTitle(a)}</a><p className="text-xs mt-3">{formatDate(a.published_at)}</p></div>)}</div><div className="mt-8"><h2 className="mb-4">{copy("Archivio", "Archive")}</h2>{years.map(y => <a className="block border-t py-4 text-xl" href={`/news?anno=${y}`} key={y}>{y} ↗</a>)}<a href="/news" className="button mt-5">{copy("Archivio completo", "Full archive")}</a></div></aside>
    </div> : <div className="panel my-10"><h1 className="text-3xl">{copy("Articolo non trovato", "Article not found")}</h1><p className="mt-4">{copy("L’indirizzo potrebbe essere cambiato oppure il contenuto non è pubblico.", "The address may have changed, or this content may be unpublished.")}</p><a href="/news" className="button mt-6">{copy("Cerca nell’archivio", "Search the archive")}</a></div> : <>
      {featured.length > 0 && <section aria-labelledby="news-evidenza" className="mb-16"><h1 id="news-evidenza" className="text-4xl sm:text-5xl font-light my-9">{copy("News in evidenza", "Featured news")}</h1><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">{featured.map(a => <Card article={a} categories={categories} key={a.id} />)}</div></section>}
      <header className="my-9"><h2 className="text-4xl sm:text-5xl font-light">{copy("Dal nostro archivio", "From our archive")}</h2><p className="mt-4 text-lg">{copy("Tutte le notizie, bandi, eventi e opportunità per le imprese.", "News, funding calls, events and opportunities for businesses.")}</p></header>
      <form action="/news" className="panel grid sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] gap-4 items-end mb-9"><label>{copy("Cerca", "Search")}<input type="search" name="q" defaultValue={search} placeholder={copy("Parole chiave", "Keywords")} /></label><label>{copy("Categoria", "Category")}<select name="categoria" defaultValue={category}><option value="">{copy("Tutte le categorie", "All categories")}</option>{categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label><label>{copy("Anno", "Year")}<select name="anno" defaultValue={year}><option value="">{copy("Tutti gli anni", "All years")}</option>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></label><button>{copy("Cerca", "Search")}</button></form>
      <p className="text-sm mb-5">{count}{copy(" articoli trovati", " articles found")}</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">{articles.map(a => <Card article={a} categories={categories} key={a.id} />)}</div>{!count && <p className="panel">{copy("Nessun articolo corrisponde ai filtri. ", "No articles match your filters. ")}<a href="/news" className="underline">{copy("Mostra tutto l’archivio", "Show all articles")}</a>.</p>}
      <nav aria-label={copy("Pagine archivio", "Archive pages")} className="flex justify-center items-center gap-5 mt-10">{page > 1 && <a className="button" href={pageUrl(page - 1)}>{copy("Precedente", "Previous")}</a>}<span>{copy("Pagina ", "Page ")}{page}{copy(" di ", " of ")}{Math.max(1, Math.ceil(count / PAGE_SIZE))}</span>{page * PAGE_SIZE < count && <a className="button" href={pageUrl(page + 1)}>{copy("Successiva", "Next")}</a>}</nav>
    </>}
  </div></main><Footer /></>
}
