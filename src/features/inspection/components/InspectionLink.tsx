import { ArrowRight, ClipboardCheck } from 'lucide-react'
import Link from 'next/link'
import { inspectionStage, inspectionStageLabels } from '@/shared/data/inspections'
import type { InspectionProgress } from '@/shared/data/model'

export function InspectionLink({ href, progress, finished }: { href: string; progress: InspectionProgress | null; finished: boolean }) {
  return (
    <Link href={href} className="press lift group flex min-h-16 items-center gap-3 rounded-xl bg-surface px-5 py-3 shadow-card print:hidden">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-onsoft">
        <ClipboardCheck size={18} />
      </span>
      <span className="grid flex-1">
        <span className="font-bold">Vistoria do carro</span>
        <span className="text-sm text-muted">{inspectionStageLabels[inspectionStage(progress, finished)]}</span>
      </span>
      <ArrowRight size={18} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
