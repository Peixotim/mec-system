'use client'

import { Camera } from 'lucide-react'
import { useState, useTransition } from 'react'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import type { PhotoKind } from '@/shared/data/model'
import { addPhotoAction } from '../photoActions'
import { resizeImage } from '../resizeImage'

type PhotoUploadProps = { orderId: string; entryId: string; kind: PhotoKind; label: string }

export function PhotoUpload({ label, ...target }: PhotoUploadProps) {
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
      <label className={`${buttonClasses('secondary')} relative cursor-pointer text-sm has-focus-visible:outline-2 has-focus-visible:outline-action has-disabled:opacity-60`}>
        <Camera size={18} aria-hidden />
        {pending ? 'Enviando…' : label}
        <input type="file" accept="image/*" disabled={pending} onChange={(event) => upload(event.currentTarget)} className="sr-only" />
      </label>
      <p role="alert" className="text-sm font-medium text-danger empty:hidden">
        {error}
      </p>
    </div>
  )
}
