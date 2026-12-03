const loopback = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])(:\d+)?$/

export function publicOrigin(host: string, protocol: string) {
  return { origin: `${protocol}://${host}`, reachable: !loopback.test(host) }
}
