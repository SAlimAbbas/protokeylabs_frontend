import fs from 'node:fs'
import path from 'node:path'

function parseDirectives(cspValue) {
  const map = new Map()
  for (const part of cspValue.split(';')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const [directive, ...sources] = trimmed.split(/\s+/)
    map.set(directive, sources)
  }
  return map
}

function readCspFromHeadersFile(filePath) {
  const txt = fs.readFileSync(filePath, 'utf8')
  const match = txt.match(/Content-Security-Policy:\s*(.+)/)
  if (!match) throw new Error(`Missing Content-Security-Policy header in ${filePath}`)
  return match[1].trim()
}

function readCspFromVercelJson(filePath) {
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  const headerObj = parsed?.headers?.[0]?.headers?.find(
    (h) => String(h.key || '').toLowerCase() === 'content-security-policy'
  )
  if (!headerObj?.value) throw new Error(`Missing Content-Security-Policy header in ${filePath}`)
  return String(headerObj.value).trim()
}

function assertCspDirectives(label, cspString) {
  const directives = parseDirectives(cspString)
  const imgSrc = directives.get('img-src') || []
  const mediaSrc = directives.get('media-src') || []
  const connectSrc = directives.get('connect-src') || []

  const isExternalApiOrigin = (s) =>
    s.startsWith('https://') &&
    !s.includes('res.cloudinary.com') &&
    !s.includes('images.unsplash.com') &&
    !s.includes('googleusercontent.com')

  if (!imgSrc.some(isExternalApiOrigin)) {
    throw new Error(`${label}: img-src must include the API origin`)
  }
  if (!mediaSrc.some(isExternalApiOrigin)) {
    throw new Error(`${label}: media-src must include the API origin`)
  }
  if (!mediaSrc.includes('https://res.cloudinary.com')) {
    throw new Error(`${label}: media-src must allow https://res.cloudinary.com`)
  }
  if (connectSrc.includes('https:')) {
    throw new Error(`${label}: connect-src must not allow wildcard https:`)
  }
  for (const required of [
    'https://api.razorpay.com',
    'https://challenges.cloudflare.com',
    'https://res.cloudinary.com',
  ]) {
    if (!connectSrc.includes(required)) {
      throw new Error(`${label}: connect-src must include ${required}`)
    }
  }
}

const headersCsp = readCspFromHeadersFile(path.resolve('public/_headers'))
const vercelCsp = readCspFromVercelJson(path.resolve('vercel.json'))

assertCspDirectives('public/_headers', headersCsp)
assertCspDirectives('vercel.json', vercelCsp)

console.log('check-csp: public/_headers and vercel.json allow API media and restrict connect-src')
