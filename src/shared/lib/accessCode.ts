export const accessCodeLength = 6

export function generateAccessCode() {
  const [random] = crypto.getRandomValues(new Uint32Array(1))
  return String(random % 10 ** accessCodeLength).padStart(accessCodeLength, '0')
}
