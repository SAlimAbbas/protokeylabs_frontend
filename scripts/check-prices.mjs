import fs from 'node:fs'
import path from 'node:path'

const roots = ['src/components', 'src/Pages', 'src/Layouts', 'src/stores']
const ignoredPrefixes = ['src/Pages/Admin/']
const ignoredFiles = new Set(['src/lib/money.ts'])
const violations = []

function isIgnored(normalizedPath) {
  if (ignoredFiles.has(normalizedPath)) return true
  return ignoredPrefixes.some((prefix) => normalizedPath.startsWith(prefix))
}

function scanDir(dir) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      scanDir(fullPath)
      continue
    }
    if (!/\.(tsx?|jsx?)$/i.test(entry.name)) {
      continue
    }
    const normalized = fullPath.replace(/\\/g, '/')
    if (isIgnored(normalized)) {
      continue
    }
    const content = fs.readFileSync(fullPath, 'utf8')
    const lines = content.split(/\r?\n/)
    lines.forEach((line, idx) => {
      if (line.includes('.toFixed(2)')) {
        violations.push(`${normalized}:${idx + 1}: direct .toFixed(2) -> ${line.trim()}`)
        return
      }
      if (
        /\$\$\{/.test(line) ||
        /(?:^|[\s>`'"(])\$\d/.test(line) ||
        />\$\{[A-Za-z]/.test(line) ||
        (!line.includes('`') && /\$\{[A-Za-z]/.test(line))
      ) {
        violations.push(`${normalized}:${idx + 1}: hardcoded $ amount -> ${line.trim()}`)
      }
    })
  }
}

for (const root of roots) {
  scanDir(root)
}

if (violations.length > 0) {
  console.error('Storefront price formatting must use src/lib/money.ts helpers:')
  for (const v of violations) {
    console.error(`  ${v}`)
  }
  process.exit(1)
}

console.log('check-prices: all storefront prices formatted through src/lib/money.ts')
