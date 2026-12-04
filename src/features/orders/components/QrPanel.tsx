import { ExternalLink } from 'lucide-react'
import QRCode from 'qrcode'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { fieldClasses } from '@/shared/ui/fieldClasses'
import { PrintButton } from './PrintButton'

function qrSvg(url: string) {
  let svg = ''
  // The callback form runs synchronously, so the panel renders in a single pass.
  QRCode.toString(url, { type: 'svg', margin: 2, color: { dark: '#1d1d1f', light: '#fcfcfd' } }, (error, output) => {
    if (error) throw error
    svg = output
  })
  return svg
}

export function QrPanel({ path, origin, reachable }: { path: string; origin: string; reachable: boolean }) {
  const url = `${origin}${path}`
  const svg = qrSvg(url)

  return (
    <section aria-labelledby="qrTitle" className="grid justify-items-center gap-4 rounded-xl bg-surface p-5 text-center shadow-card">
      <div className="grid gap-1">
        <h2 id="qrTitle" className="font-display text-xl font-extrabold tracking-[-0.03em]">
          Pronto para o cliente<span className="text-action">.</span>
        </h2>
        <p className="text-sm text-muted">O cliente abre pelo QR ou pelo link, em qualquer aparelho.</p>
      </div>
      <div role="img" aria-label="QR code que abre esta ordem" className="w-52 overflow-hidden rounded-lg shadow-card" dangerouslySetInnerHTML={{ __html: svg }} />
      {!reachable && (
        <p className="rounded-md bg-warnbg px-3 py-2 text-sm font-medium text-warn print:hidden">
          Abra o sistema pelo IP do computador para o QR funcionar em outro aparelho.
        </p>
      )}
      <input readOnly value={url} aria-label="Link do cliente" className={`${fieldClasses} min-h-11 text-center text-sm print:hidden`} />
      <div className="grid w-full gap-2 print:hidden">
        <a href={path} target="_blank" rel="noreferrer" className={buttonClasses('secondary')}>
          <ExternalLink size={18} aria-hidden />
          Ver como o cliente
        </a>
        <PrintButton />
      </div>
    </section>
  )
}
