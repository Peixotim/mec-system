export default function Loading() {
  return (
    <div role="status" className="mx-auto grid w-full max-w-lg gap-6 px-4 pt-20">
      <span className="sr-only">Carregando</span>
      <div className="grid gap-3">
        <div className="h-3 w-32 animate-pulse rounded-full bg-subtle motion-reduce:animate-none" />
        <div className="h-11 w-64 max-w-full animate-pulse rounded-md bg-subtle motion-reduce:animate-none" />
      </div>
      <div className="h-36 animate-pulse rounded-xl bg-subtle motion-reduce:animate-none" />
      <div className="h-32 animate-pulse rounded-xl bg-subtle motion-reduce:animate-none" />
    </div>
  );
}
