import React, { useEffect, useRef, useState } from 'react'
import { isSafeRichHref, sanitizeRichHtml } from '@/lib/sanitizeHtml'

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write formatted description...',
  minHeight = 140,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const lastHtmlRef = useRef<string>('')
  const savedRangeRef = useRef<Range | null>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://')

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const next = value || ''
    if (next !== lastHtmlRef.current && el.innerHTML !== next) {
      el.innerHTML = next
      lastHtmlRef.current = next
    }
  }, [value])

  const emitChange = () => {
    const el = editorRef.current
    if (!el) return
    const raw = el.innerHTML
    const cleanText = (el.textContent || '').trim()
    const normalized = cleanText === '' && !raw.includes('<li') && !raw.includes('<h') ? '' : raw
    lastHtmlRef.current = normalized
    onChange(normalized)
  }

  const saveSelection = () => {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange()
    }
  }

  const restoreSelection = () => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    const sel = window.getSelection()
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges()
      sel.addRange(savedRangeRef.current)
    }
  }

  const exec = (command: string, commandVal?: string) => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    document.execCommand(command, false, commandVal)
    emitChange()
  }

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = linkUrl.trim()
    if (!isSafeRichHref(trimmed)) {
      return
    }
    restoreSelection()
    document.execCommand('createLink', false, trimmed)
    emitChange()
    setLinkOpen(false)
    setLinkUrl('https://')
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    const html = e.clipboardData.getData('text/html')
    const plain = e.clipboardData.getData('text/plain')
    if (html) {
      const cleaned = sanitizeRichHtml(html)
      document.execCommand('insertHTML', false, cleaned)
    } else if (plain) {
      document.execCommand('insertText', false, plain)
    }
    emitChange()
  }

  return (
    <div className="rounded-[6px] border border-[#262626] bg-[#181818] overflow-hidden focus-within:border-[#E8A03A] transition-colors">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-[#262626] bg-[#121212]">
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('bold') }}
          title="Bold"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs font-bold text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          B
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('italic') }}
          title="Italic"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs italic text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          I
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('underline') }}
          title="Underline"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs underline text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          U
        </button>

        <span className="h-4 w-[1px] bg-[#262626] mx-1" />

        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'h3') }}
          title="Heading"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          H3
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'p') }}
          title="Paragraph"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          P
        </button>

        <span className="h-4 w-[1px] bg-[#262626] mx-1" />

        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList') }}
          title="Bullet list"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          Bullets
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('insertOrderedList') }}
          title="Numbered list"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          1. List
        </button>

        <span className="h-4 w-[1px] bg-[#262626] mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            saveSelection()
            setLinkOpen((prev) => !prev)
          }}
          title="Add link"
          className={`px-2.5 py-1 rounded-[4px] border text-xs cursor-pointer ${
            linkOpen
              ? 'bg-[#E8A03A] border-[#E8A03A] text-[#0A0A0A] font-semibold'
              : 'bg-[#181818] border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A]'
          }`}
        >
          Link
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); exec('removeFormat') }}
          title="Clear formatting"
          className="px-2.5 py-1 rounded-[4px] bg-[#181818] border border-[#262626] text-xs text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
        >
          Clear
        </button>
      </div>

      {linkOpen && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-[#262626] bg-[#121212]">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com or /shop"
            className="flex-1 bg-[#181818] border border-[#262626] rounded-[4px] px-2.5 py-1 text-xs font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
          />
          <button
            type="button"
            onClick={handleInsertLink}
            className="px-2.5 py-1 rounded-[4px] bg-[#E8A03A] text-[#0A0A0A] text-xs font-semibold cursor-pointer"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setLinkOpen(false)}
            className="px-2 py-1 rounded-[4px] border border-[#262626] text-xs text-[#A09FA8] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onBlur={emitChange}
        onPaste={handlePaste}
        data-placeholder={placeholder}
        style={{ minHeight: `${minHeight}px` }}
        className="rich-editor-area rich-content p-3 text-sm text-[#F4F2EE] outline-none overflow-y-auto max-h-72"
      />
    </div>
  )
}
