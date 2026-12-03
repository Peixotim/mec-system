import { ExternalLink } from 'lucide-react'
import QRCode from 'qrcode'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { fieldClasses } from '@/shared/ui/fieldClasses'
import { panelClasses } from '@/shared/ui/panelClasses'
import { PrintButton } from './PrintButton'

export async function QrPanel({ path, origin, reachable }: { path: string; origin: string; reachable: boolean }) {
  const url = `${origin}${path}`
  const svg = await QRCode.toString(url, { type: 'svg', margin: 2, color: { dark: '#111111', light: '#ffffff' } })

  return (
    <section aria-labelledby="qrTitle" className={`${panelClasses} grid justify-items-center gap-4 p-5 text-center`}>
      <div className="grid gap-1">
        <h2 id="qrTitle" className="font-display text-2xl font-bold tracking-tight">
          QR code do cliente
        </h2>
        <p className="text-muted">Aponte a câmera para ver o serviço e as fotos.</p>
      </div>
      <div role="img" aria-label="QR code que abre esta ordem" className="w-56 overflow-hidden rounded-md" dangerouslySetInnerHTML={{ __html: svg }} />
      {!reachable && (
        <p className="rounded-sm bg-warnbg px-3 py-2 text-sm font-medium text-warn print:hidden">
          Abra o sistema pelo IP do computador para o QR funcionar em outro aparelho.
        </p>
      )}
      <input readOnly value={url} aria-label="Link do cliente" className={`${fieldClasses} text-center text-sm print:hidden`} />
      <div className="flex flex-wrap justify-center gap-2 print:hidden">
        <a href={path} target="_blank" rel="noreferrer" className={buttonClasses('secondary')}>
          <ExternalLink size={18} aria-hidden />
          Ver como o cliente
        </a>
        <PrintButton />
      </div>
    </section>
  )
}
