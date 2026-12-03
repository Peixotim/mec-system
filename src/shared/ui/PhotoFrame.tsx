import Image from 'next/image'

export function PhotoFrame({ url, alt }: { url: string; alt: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-lg bg-subtle">
      <Image src={url} alt={alt} width={800} height={600} unoptimized className="aspect-4/3 w-full object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03]" />
    </a>
  )
}
