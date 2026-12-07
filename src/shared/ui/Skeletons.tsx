import type { ReactNode } from 'react'

const block = 'animate-pulse bg-subtle motion-reduce:animate-none'

type Layout = 'cards' | 'rows'

function Loading({ className = 'grid gap-6', children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Carregando</span>
      {children}
    </div>
  )
}

function Blocks({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, index) => <div key={index} className={`${className} ${block}`} />)
}

function Header() {
  return (
    <div className="grid gap-3">
      <div className={`h-3 w-32 rounded-full ${block}`} />
      <div className={`h-11 w-72 max-w-full rounded-md ${block}`} />
    </div>
  )
}

function Items({ layout }: { layout: Layout }) {
  return layout === 'rows' ? (
    <div className="grid gap-3">
      <Blocks count={4} className="h-20 rounded-xl" />
    </div>
  ) : (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Blocks count={3} className="h-40 rounded-xl" />
    </div>
  )
}

// Only the results: whatever surrounds them stays usable while they arrive.
export function ListSkeleton({ layout = 'cards' }: { layout?: Layout }) {
  return (
    <Loading className="grid">
      <Items layout={layout} />
    </Loading>
  )
}

export function PageSkeleton({ layout = 'cards' }: { layout?: Layout }) {
  return (
    <Loading>
      <Header />
      <Items layout={layout} />
    </Loading>
  )
}

export function WorkshopSkeleton() {
  return (
    <Loading>
      <Header />
      <div className={`h-14 rounded-lg ${block}`} />
      <Items layout="cards" />
    </Loading>
  )
}

export function DashboardSkeleton() {
  return (
    <Loading>
      <Header />
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Blocks count={2} className="h-56 rounded-xl" />
      </div>
      <Items layout="cards" />
    </Loading>
  )
}

export function DetailSkeleton() {
  return (
    <Loading>
      <Header />
      <div className={`h-40 rounded-xl ${block}`} />
      <div className={`h-11 rounded-full sm:w-96 ${block}`} />
      <div className="grid gap-3 lg:grid-cols-2">
        <Blocks count={2} className="h-48 rounded-xl" />
      </div>
    </Loading>
  )
}

export function FormSkeleton() {
  return (
    <Loading className="mx-auto grid w-full max-w-xl gap-6">
      <Header />
      <div className={`h-24 rounded-xl ${block}`} />
      <div className="grid gap-4">
        <Blocks count={4} className="h-14 rounded-lg" />
      </div>
    </Loading>
  )
}

export function NarrowSkeleton() {
  return (
    <Loading className="mx-auto grid w-full max-w-lg gap-6 px-4 pt-20 lg:max-w-5xl lg:pt-28">
      <div className="grid gap-3">
        <div className={`h-3 w-32 rounded-full ${block}`} />
        <div className={`h-11 w-64 max-w-full rounded-md ${block}`} />
      </div>
      <div className={`h-36 rounded-xl ${block}`} />
      <div className={`h-32 rounded-xl ${block}`} />
    </Loading>
  )
}
