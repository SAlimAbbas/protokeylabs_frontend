import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'
import { RichTextEditor } from '@/components/ui/RichTextEditor'

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Array<{ id: number; name: string; products_count?: number }>>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [msg, setMsg] = useState('')

  const loadCategories = async () => {
    try {
      setLoading(true)
      const res = await adminApi.getCategories()
      setCategories(res.categories || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.createCategory({ name, description, is_active: true })
      setMsg('Category created.')
      setModalOpen(false)
      setName('')
      setDescription('')
      loadCategories()
      setTimeout(() => setMsg(''), 4000)
    } catch {
      alert('Error creating category.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this category?')) {
      try {
        await adminApi.deleteCategory(id)
        setCategories(categories.filter((c) => c.id !== id))
        setMsg('Category deleted.')
        setTimeout(() => setMsg(''), 4000)
      } catch {
        alert('Error deleting category.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Categories</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Manage catalog categories</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          New category
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-24 w-full rounded-[10px]" />)
        ) : (
          categories.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-semibold text-[#F4F2EE] text-base">{c.name}</div>
                <div className="text-xs font-mono text-[#A09FA8]">{c.products_count || 0} items</div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-[10px] p-6 text-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <h2 className="text-lg font-semibold text-[#F4F2EE]">Add category</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Category name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Description (optional)</label>
                <RichTextEditor
                  value={description}
                  onChange={setDescription}
                  placeholder="Category notes..."
                  minHeight={100}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
