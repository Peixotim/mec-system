import { ArrowRight, MapPin, Navigation, Wrench } from 'lucide-react'
import Link from 'next/link'
import { openingHours, shopAddress, shopName, shopTagline } from '@/shared/config'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { mapsUrl } from '../structuredData'
import { OpeningHours } from './OpeningHours'

export function ShopOverview() {
  const { street, district, city, state } = shopAddress

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-6">
      <section className="grid animate-rise content-center gap-5 pb-4 lg:pb-0">
        <p className="kicker">
          Oficina mecânica · {city}, {state}
        </p>
        <h1 className="max-w-3xl font-display text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
          {shopTagline.slice(0, -1)}
          <span className="text-action">.</span>
        </h1>
        <p className="max-w-xl text-base text-muted lg:text-lg">
          {shopName} atende de segunda a sexta, das {openingHours.opens}h às {openingHours.closes}h. Cada serviço fica registrado com fotos de antes e depois, para você acompanhar pelo celular.
        </p>
        <div className="grid gap-3 sm:flex">
          <Link href="/customer/login" className={`${buttonClasses('primary', 'lg')} group h-16 lg:h-14`}>
            Acompanhar meu carro
            <ArrowRight size={18} strokeWidth={2.5} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClasses('secondary', 'lg')} h-16 lg:h-14`}>
            <Navigation size={18} aria-hidden />
            Como chegar
          </a>
        </div>
      </section>
      <section aria-labelledby="addressTitle" className="relative grid content-between gap-10 overflow-hidden rounded-2xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)] sm:p-6 lg:col-span-2 lg:row-start-2 lg:p-8">
        <MapPin aria-hidden strokeWidth={1} className="absolute -right-8 -bottom-10 size-52 text-page/10 lg:size-72" />
        <h2 id="addressTitle" className="kicker relative inline-flex items-center gap-2">
          <MapPin size={13} strokeWidth={2.5} aria-hidden />
          Onde estamos
        </h2>
        <div className="relative grid gap-5 sm:flex sm:flex-wrap sm:items-end sm:gap-10">
          <address className="grid gap-1 not-italic">
            <span className="font-display text-4xl leading-none font-extrabold tracking-[-0.035em]">{street}</span>
            <span className="text-lg font-semibold">{district}</span>
            <span className="text-page/75">
              {city} · {state}
            </span>
          </address>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-page px-4 text-sm font-bold text-fg">
            <Navigation size={16} aria-hidden />
            Abrir no mapa
          </a>
        </div>
      </section>
      <div className="grid lg:col-start-2 lg:row-start-1">
        <OpeningHours />
      </div>
      <Link href="/login" className="press lift group flex min-h-16 items-center gap-3 rounded-xl bg-surface px-5 py-3 font-bold shadow-card lg:col-span-2">
        <span className="grid size-9 place-items-center rounded-full bg-soft text-onsoft">
          <Wrench size={18} strokeWidth={2.5} aria-hidden />
        </span>
        <span className="flex-1">Trabalha na oficina? Entre aqui</span>
        <ArrowRight size={18} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  )
}
