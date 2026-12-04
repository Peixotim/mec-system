import { X } from 'lucide-react'
import type { ActionState } from '@/shared/lib/actionState'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'

export function StoredPhoto({ fileName, alt, remove }: { fileName: string; alt: string; remove: () => Promise<ActionState> }) {
  return (
    <div className="relative">
      <PhotoFrame fileName={fileName} alt={alt} />
      <ConfirmDialog
        trigger={<X size={18} aria-hidden />}
        triggerLabel={`Remover foto: ${alt}`}
        triggerClassName="press absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full bg-fg/75 text-page backdrop-blur-sm hover:bg-fg"
        title="Remover foto?"
        message="Ela deixa de fazer parte da vistoria."
        confirmLabel="Remover"
        action={remove}
      />
    </div>
  )
}
