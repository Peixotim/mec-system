export default function Loading() {
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">Carregando</span>
      <div className="grid gap-3">
        <div className="h-3 w-32 animate-pulse rounded-full bg-subtle motion-reduce:animate-none" />
        <div className="h-11 w-72 max-w-full animate-pulse rounded-md bg-subtle motion-reduce:animate-none" />
      </div>
      <div className="h-14 animate-pulse rounded-lg bg-subtle motion-reduce:animate-none" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div key={card} className="h-48 animate-pulse rounded-xl bg-subtle motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
