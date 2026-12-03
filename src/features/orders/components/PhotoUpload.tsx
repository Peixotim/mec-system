'use client'

import { Camera } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { PhotoKind } from '@/shared/data/model'
import { addPhotoAction } from '../photoActions'
import { resizeImage } from '../resizeImage'

type PhotoUploadProps = { orderId: string; entryId: string; kind: PhotoKind; label: string; tall: boolean }

export function PhotoUpload({ label, tall, ...target }: PhotoUploadProps) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function upload(input: HTMLInputElement) {
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setError(null)
    startTransition(async () => {
      const photo = await resizeImage(file).catch(() => null)
      if (!photo) return setError('Não foi possível ler esta foto. Envie em JPG ou PNG.')
      const form = new FormData()
      form.set('photo', photo)
      const result = await addPhotoAction(target, form).catch(() => ({ error: 'O envio falhou. Confira a conexão e tente de novo.' }))
      setError(result.error)
    })
  }

  return (
    <div className="grid gap-1">
      <label
        className={`press relative flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-control px-3 text-center text-sm font-semibold text-muted transition-colors hover:border-fg hover:text-fg has-focus-visible:outline-2 has-focus-visible:outline-link has-disabled:cursor-wait has-disabled:opacity-60 ${tall ? 'aspect-4/3 flex-col' : 'min-h-12'}`}
      >
        {pending ? <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-current/30 border-t-current" /> : <Camera size={tall ? 22 : 18} aria-hidden />}
        {pending ? 'Enviando…' : label}
        <input type="file" accept="image/*" disabled={pending} onChange={(event) => upload(event.currentTarget)} className="sr-only" />
      </label>
      <p role="alert" className="text-sm font-medium text-danger empty:hidden">
        {error}
      </p>
    </div>
  )
}
