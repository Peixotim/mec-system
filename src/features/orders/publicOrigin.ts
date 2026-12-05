const loopback = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])(:\d+)?$/

export function publicOrigin(host: string, protocol: string, siteUrl?: string) {
  // A sticker stays on a car for months, so the official address beats whatever the shop typed to get in.
  const origin = siteUrl ? siteUrl.replace(/\/+$/, '') : `${protocol}://${host}`
  return { origin, reachable: !loopback.test(new URL(origin).host) }
}
