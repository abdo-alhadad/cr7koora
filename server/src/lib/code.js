const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateCode(random = Math.random) {
  let suffix = ''
  for (let index = 0; index < 5; index += 1) {
    suffix += ALPHABET[Math.floor(random() * ALPHABET.length)]
  }
  return `CR7-${suffix}`
}

export async function uniqueCode(client) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateCode()
    const { rowCount } = await client.query('SELECT 1 FROM bookings WHERE code = $1', [code])
    if (rowCount === 0) return code
  }
  throw new Error('code_generation_failed')
}
