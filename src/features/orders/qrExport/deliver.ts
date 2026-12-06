export function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  // The browser reads the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

let printing: HTMLIFrameElement | undefined

// Where the browser cannot print the file, it hands it over and says so through downloaded.
export function printFile(blob: Blob, name: string, downloaded: () => void) {
  const handOver = () => {
    downloadFile(blob, name)
    downloaded()
  }
  // Phones come without a PDF viewer to print from.
  if (!navigator.pdfViewerEnabled) return handOver()
  if (printing) {
    URL.revokeObjectURL(printing.src)
    printing.remove()
  }
  const frame = document.createElement('iframe')
  frame.title = name
  frame.tabIndex = -1
  frame.setAttribute('aria-hidden', 'true')
  // Off screen instead of hidden: some browsers print nothing from a hidden frame.
  frame.className = 'fixed -left-[200vw] size-px'
  frame.onload = () => {
    try {
      frame.contentWindow?.print()
    } catch {
      handOver()
    }
  }
  frame.src = URL.createObjectURL(blob)
  document.body.append(frame)
  printing = frame
}
