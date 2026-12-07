import Image from 'next/image'

export function PhotoFrame({ src, alt, contain }: { src: string; alt: string; contain?: boolean }) {
  return (
    <a href={src} target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-lg bg-subtle">
      {/* The skeleton sits behind the picture, which covers it once it arrives. */}
      <span aria-hidden className="absolute inset-0 animate-pulse bg-line motion-reduce:animate-none" />
      {/* Unoptimized: the browser fetches it itself, sending the session cookie. */}
      <Image src={src} alt={alt} width={800} height={600} unoptimized className={`relative aspect-4/3 w-fulltransition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03] ${contain ? 'bg-[#f7f8fa] object-contain' : 'object-cover'}`} />
    </a>
  )
}
