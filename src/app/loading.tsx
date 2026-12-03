export default function Loading() {
  return (
    <div role="status" className="mx-auto grid w-full max-w-md gap-3 p-4 pt-20">
      <span className="sr-only">Carregando</span>
      <div className="h-9 w-48 animate-pulse rounded-sm bg-subtle motion-reduce:animate-none" />
      <div className="h-24 animate-pulse rounded-md bg-subtle motion-reduce:animate-none" />
      <div className="h-24 animate-pulse rounded-md bg-subtle motion-reduce:animate-none" />
    </div>
  );
}
