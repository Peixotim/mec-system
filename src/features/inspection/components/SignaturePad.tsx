'use client'

import { Eraser } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { buttonClasses } from '@/shared/ui/buttonClasses'

// Light paper and dark ink in both themes, so the saved image reads anywhere.
const width = 600
const height = 240
const paper = '#f7f8fa'
const ink = '#16181c'

export function SignaturePad({ name }: { name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [image, setImage] = useState('')

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    return [((event.clientX - box.left) * width) / box.width, ((event.clientY - box.top) * height) / box.height] as const
  }

  function start(event: PointerEvent<HTMLCanvasElement>) {
    const pen = event.currentTarget.getContext('2d')!
    if (!image) {
      pen.fillStyle = paper
      pen.fillRect(0, 0, width, height)
    }
    Object.assign(pen, { strokeStyle: ink, lineWidth: 3, lineCap: 'round', lineJoin: 'round' })
    pen.beginPath()
    pen.moveTo(...point(event))
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    const pen = event.currentTarget.getContext('2d')!
    pen.lineTo(...point(event))
    pen.stroke()
  }

  function end() {
    if (!drawing.current) return
    drawing.current = false
    setImage(canvas.current!.toDataURL('image/png'))
  }

  function clear() {
    canvas.current!.getContext('2d')!.clearRect(0, 0, width, height)
    setImage('')
  }

  return (
    <div className="grid gap-2">
      <p className="kicker">Assinatura</p>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        role="img"
        aria-label={image ? 'Quadro de assinatura, assinado' : 'Quadro de assinatura, em branco. Assine com o dedo ou o mouse.'}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="aspect-[5/2] w-full touch-none rounded-lg bg-[#f7f8fa] shadow-[inset_0_0_0_1px_var(--border-control)]"
      />
      <input type="hidden" name={name} value={image} />
      <button type="button" onClick={clear} className={`${buttonClasses('ghost')} w-fit`}>
        <Eraser size={18} aria-hidden />
        Limpar
      </button>
    </div>
  )
}
