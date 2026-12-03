const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'h3',
  'h4',
  'blockquote',
  'code',
  'a',
])

const DROP_WITH_CONTENT = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'textarea',
  'select',
  'svg',
  'math',
])

export function isSafeRichHref(raw: string): boolean {
  const val = raw.trim()
  if (!val) return false
  if (val.startsWith('/') && !val.startsWith('//')) return true
  try {
    const parsed = new URL(val)
    return parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
  } catch {
    return false
  }
}

export function sanitizeRichHtml(input: string): string {
  const trimmed = (input || '').trim()
  if (!trimmed) return ''

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return trimmed.replace(/<[^>]+>/g, '')
  }

  const doc = new DOMParser().parseFromString(`<div>${trimmed}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return ''

  const cleanChildren = (parent: Element | DocumentFragment) => {
    const children = Array.from(parent.childNodes)
    for (const node of children) {
      if (node.nodeType === Node.COMMENT_NODE) {
        parent.removeChild(node)
        continue
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        continue
      }

      const el = node as Element
      const tag = el.tagName.toLowerCase()

      if (DROP_WITH_CONTENT.has(tag)) {
        parent.removeChild(el)
        continue
      }

      cleanChildren(el)

      if (!ALLOWED_TAGS.has(tag)) {
        while (el.firstChild) {
          parent.insertBefore(el.firstChild, el)
        }
        parent.removeChild(el)
        continue
      }

      const attrs = Array.from(el.attributes).map((a) => a.name)
      for (const attr of attrs) {
        if (tag === 'a' && attr.toLowerCase() === 'href') continue
        el.removeAttribute(attr)
      }

      if (tag === 'a') {
        const href = (el.getAttribute('href') || '').trim()
        if (!isSafeRichHref(href)) {
          while (el.firstChild) {
            parent.insertBefore(el.firstChild, el)
          }
          parent.removeChild(el)
          continue
        }
        el.setAttribute('href', href)
        el.setAttribute('rel', 'noopener noreferrer')
        if (href.startsWith('https://')) {
          el.setAttribute('target', '_blank')
        }
      }
    }
  }

  cleanChildren(root)
  return root.innerHTML.trim()
}

export function hasHtmlTags(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value)
}

export function stripHtmlToText(value: string): string {
  if (!value) return ''
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(value, 'text/html')
    return (doc.body.textContent || '').trim()
  }
  return value.replace(/<[^>]+>/g, '').trim()
}
