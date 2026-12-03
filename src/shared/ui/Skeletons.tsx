const block = 'animate-pulse bg-subtle motion-reduce:animate-none'

export function WorkshopSkeleton() {
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">Carregando</span>
      <div className="grid gap-3">
        <div className={`h-3 w-32 rounded-full ${block}`} />
        <div className={`h-11 w-72 max-w-full rounded-md ${block}`} />
      </div>
      <div className={`h-14 rounded-lg ${block}`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div key={card} className={`h-48 rounded-xl ${block}`} />
        ))}
      </div>
    </div>
  )
}

export function NarrowSkeleton() {
  return (
    <div role="status" className="mx-auto grid w-full max-w-lg gap-6 px-4 pt-20 lg:max-w-5xl lg:pt-28">
      <span className="sr-only">Carregando</span>
      <div className="grid gap-3">
        <div className={`h-3 w-32 rounded-full ${block}`} />
        <div className={`h-11 w-64 max-w-full rounded-md ${block}`} />
      </div>
      <div className={`h-36 rounded-xl ${block}`} />
      <div className={`h-32 rounded-xl ${block}`} />
    </div>
  )
}
