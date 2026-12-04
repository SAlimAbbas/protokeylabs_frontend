import fs from 'node:fs'
import path from 'node:path'

const roots = ['src/components', 'src/Pages']
const allowedFiles = new Set(['src/components/icons/index.tsx'])
const violations = []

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
    if (allowedFiles.has(normalized)) {
      continue
    }
    const content = fs.readFileSync(fullPath, 'utf8')
    const lines = content.split(/\r?\n/)
    lines.forEach((line, idx) => {
      if (/<svg\b/i.test(line)) {
        violations.push(`${normalized}:${idx + 1}: ${line.trim()}`)
      }
    })
  }
}

for (const root of roots) {
  scanDir(root)
}

if (violations.length > 0) {
  console.error('Inline <svg> tags are only allowed in src/components/icons/index.tsx:')
  for (const v of violations) {
    console.error(`  ${v}`)
  }
  process.exit(1)
}

console.log('check-no-svg: all icons centralized in src/components/icons/index.tsx')
