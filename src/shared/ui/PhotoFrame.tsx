import Image from 'next/image'

export function PhotoFrame({ url, alt }: { url: string; alt: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-sm border border-line bg-subtle">
      <Image src={url} alt={alt} width={800} height={600} unoptimized className="aspect-4/3 w-full object-cover" />
    </a>
  )
}
