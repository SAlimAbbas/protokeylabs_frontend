import React, { useMemo } from 'react'
import { hasHtmlTags, sanitizeRichHtml } from '@/lib/sanitizeHtml'
import { cn } from '@/lib/utils'

interface RichHtmlProps {
  html?: string | null;
  className?: string;
}

export const RichHtml: React.FC<RichHtmlProps> = ({ html, className }) => {
  const safe = useMemo(() => {
    const raw = (html || '').trim()
    if (!raw) return ''
    if (!hasHtmlTags(raw)) return ''
    return sanitizeRichHtml(raw)
  }, [html])

  if (!html || !html.trim()) {
    return null
  }

  if (!hasHtmlTags(html)) {
    return <p className={cn('whitespace-pre-line', className)}>{html}</p>
  }

  return (
    <div
      className={cn('rich-content', className)}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  )
}
