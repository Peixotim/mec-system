'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { readPhoto } from '@/shared/data/photos'

const sampleFileName = 'sample'

export function PhotoFrame({ fileName, alt, contain }: { fileName: string; alt: string; contain?: boolean }) {
  const [storedUrl, setStoredUrl] = useState<string | null>(null)
  const url = fileName === sampleFileName ? '/samplePhoto.svg' : storedUrl

  useEffect(() => {
    if (fileName === sampleFileName) return
    let objectUrl = ''
    let active = true
    readPhoto(fileName).then((blob) => {
      if (!active || !blob) return
      objectUrl = URL.createObjectURL(blob)
      setStoredUrl(objectUrl)
    })
    return () => {
      active = false
      URL.revokeObjectURL(objectUrl)
    }
  }, [fileName])

  if (!url) return <div className="aspect-4/3 animate-pulse rounded-lg bg-subtle motion-reduce:animate-none" />

  return (
    <a href={url} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-lg bg-subtle">
      <Image src={url} alt={alt} width={800} height={600} unoptimized className={`aspect-4/3 w-full transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03] ${contain ? 'bg-[#f7f8fa] object-contain' : 'object-cover'}`} />
    </a>
  )
}
