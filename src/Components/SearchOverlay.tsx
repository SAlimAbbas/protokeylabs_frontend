import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowRight } from 'lucide-react'
import { useUIStore } from '@/stores/ui'
import { Badge } from '@/Components/Badge'
import { Product } from '@/types'

export interface SearchOverlayProps {
  products?: Product[];
  onSelectProduct?: (slug: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  products = [],
  onSelectProduct,
}) => {
  const { searchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setFilteredProducts([]);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    if (!query.trim()) {
      setFilteredProducts([]);
      return;
    }

    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      const results = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_description?.toLowerCase().includes(q) ||
          p.series?.name?.toLowerCase().includes(q)
      );
      setFilteredProducts(results.slice(0, 6));
    }, 200);

    return () => clearTimeout(timer);
  }, [query, products]);

  const handleSelect = (slug: string) => {
    closeSearch();
    if (onSelectProduct) {
      onSelectProduct(slug);
    } else {
      window.location.href = `/shop/${slug}`;
    }
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-[150] flex flex-col items-center p-4 sm:p-8">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="absolute inset-0 bg-[#0E0E12]/90 backdrop-blur-xl"
          />

          {/* Search Content Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 shadow-2xl mt-12 flex flex-col gap-6"
          >
            {/* Input Bar */}
            <div className="relative flex items-center">
              <Search className="w-6 h-6 text-[#E8A03A] absolute left-4 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search figures, anime, characters..."
                className="w-full bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-base sm:text-lg rounded-xl border border-[#2A2A34] focus:border-[#E8A03A] pl-13 pr-12 py-4 outline-none transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={closeSearch}
                className="absolute right-4 p-1.5 rounded-lg text-[#8A8794] hover:text-[#F4F2EE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Links / Suggestions when empty */}
            {!query.trim() && (
              <div className="flex flex-col gap-3 pt-2">
                <span className="text-xs uppercase tracking-wider text-[#8A8794] font-semibold">
                  Popular Searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Tanjiro Kamado', 'Jett', 'Zenless Zone Zero', 'Chibi', 'Valorant'].map(
                    (tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setQuery(tag)}
                        className="text-xs bg-[#1E1E28] hover:bg-[#2A2A34] text-[#F4F2EE] hover:text-[#E8A03A] px-3.5 py-1.5 rounded-lg border border-[#2A2A34] transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Search Results */}
            {query.trim() && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-[#8A8794]">
                  <span>{filteredProducts.length} results for "{query}"</span>
                  <a
                    href={`/shop?search=${encodeURIComponent(query)}`}
                    className="text-[#E8A03A] hover:underline flex items-center gap-1"
                  >
                    View all <ArrowRight className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => {
                      const img =
                        p.primary_image_url ||
                        p.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleSelect(p.slug)}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#12121A] hover:bg-[#1E1E28] border border-[#2A2A34] hover:border-[#E8A03A]/50 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-14 bg-[#16161C] rounded-lg overflow-hidden shrink-0 p-1 flex items-center justify-center border border-[#2A2A34]">
                              <img src={img} alt={p.name} className="w-full h-full object-contain" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors">
                                {p.name}
                              </span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <Badge variant="series" series={p.series?.name || 'Figure'} className="text-[10px] px-2 py-0" />
                                <span className="text-xs text-[#8A8794]">{p.material || 'Resin'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="font-mono text-sm font-bold text-[#E8A03A]">
                            ${Number(p.price).toFixed(2)}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-sm text-[#8A8794]">
                      No figures found matching "{query}".
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
