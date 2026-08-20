import React, { useState, useMemo } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard } from '@/Components/ProductCard'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Button } from '@/Components/Button'
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react'
import { Product, Series, User } from '@/types'

export interface ShopIndexProps {
  products?: Product[];
  series?: Series[];
  user?: User | null;
  initialFilters?: {
    series?: string;
    search?: string;
    sort?: string;
    inStock?: boolean;
    onSale?: boolean;
    maxPrice?: number;
  };
}

export const ShopIndex: React.FC<ShopIndexProps> = ({
  products = [],
  series = [],
  user,
  initialFilters = {},
}) => {
  const [selectedSeries, setSelectedSeries] = useState<string[]>(
    initialFilters.series ? [initialFilters.series] : []
  );
  const [maxPrice, setMaxPrice] = useState<number>(initialFilters.maxPrice || 150);
  const [inStockOnly, setInStockOnly] = useState<boolean>(initialFilters.inStock || false);
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(initialFilters.onSale || false);
  const [sortBy, setSortBy] = useState<string>(initialFilters.sort || 'newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const fallbackSeries: Series[] = series.length > 0 ? series : [
    { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
    { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
    { id: 3, name: 'Zenless Zone Zero', slug: 'zenless-zone-zero', accent_color: '#4ECDC4' },
  ];

  const fallbackProducts: Product[] = products.length > 0 ? products : [
    {
      id: 1,
      name: 'Tanjiro Kamado — Hinokami Kagura',
      slug: 'tanjiro-kamado-hinokami-kagura',
      short_description: 'Hand-painted 25cm resin statue with flame dragon resin effect.',
      description: 'Stunning collectible piece capturing Tanjiro mid-strike.',
      price: 89.99,
      compare_price: 109.99,
      stock_qty: 4,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      name: 'Jett — Tailwind Operator',
      slug: 'jett-tailwind-operator',
      short_description: 'Dynamic pose with wind cloud acrylic base.',
      description: 'Hand-painted with vibrant neon wind accents.',
      price: 79.99,
      compare_price: null,
      stock_qty: 7,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
      primary_image_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      name: 'Anby Demara — Electric Stunner',
      slug: 'anby-demara-electric-stunner',
      short_description: 'Precision resin figure with translucent lightning sword blade.',
      description: 'Crafted with premium matte coat and gloss eyes.',
      price: 94.99,
      compare_price: 115.00,
      stock_qty: 3,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 3, name: 'Zenless Zone Zero', slug: 'zenless-zone-zero', accent_color: '#4ECDC4' },
      primary_image_url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 4,
      name: 'Nezuko Kamado — Demon Form Awakening',
      slug: 'nezuko-kamado-awakening',
      short_description: '22cm resin statue with botanical demon vein detailing.',
      description: 'Hand-painted gradients on hair ribbons and bamboo muzzle.',
      price: 84.99,
      compare_price: null,
      stock_qty: 5,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 5,
      name: 'Rengoku Kyojuro — Flame Hashira 9th Form',
      slug: 'rengoku-kyojuro-flame-hashira',
      short_description: '30cm large scale figure with incandescent resin fire aura.',
      description: 'Set your heart ablaze with this masterwork statue.',
      price: 129.99,
      compare_price: 149.99,
      stock_qty: 2,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: false,
      is_new_arrival: true,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 6,
      name: 'Reyna — Empress Leer Statue',
      slug: 'reyna-empress-leer',
      short_description: 'Glowing purple eye effects and soul orb base.',
      description: 'Hand-painted in deep indigo and violet gradients.',
      price: 89.99,
      compare_price: null,
      stock_qty: 6,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: false,
      is_new_arrival: false,
      series: { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
      primary_image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    },
  ];

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return fallbackProducts
      .filter((p) => {
        if (selectedSeries.length > 0 && p.series) {
          if (!selectedSeries.includes(p.series.slug) && !selectedSeries.includes(p.series.name)) {
            return false;
          }
        }
        if (p.price > maxPrice) return false;
        if (inStockOnly && p.stock_qty <= 0) return false;
        if (onSaleOnly && (!p.compare_price || p.compare_price <= p.price)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'sale') return (b.compare_price || 0) - (a.compare_price || 0);
        return b.id - a.id;
      });
  }, [fallbackProducts, selectedSeries, maxPrice, inStockOnly, onSaleOnly, sortBy]);

  const toggleSeries = (slug: string) => {
    setSelectedSeries((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const clearAllFilters = () => {
    setSelectedSeries([]);
    setMaxPrice(150);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('newest');
  };

  const activeFilterCount =
    selectedSeries.length + (inStockOnly ? 1 : 0) + (onSaleOnly ? 1 : 0) + (maxPrice < 150 ? 1 : 0);

  return (
    <AppLayout user={user} products={fallbackProducts} currentPath="/shop">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header Strip */}
        <div className="flex flex-col gap-4 mb-8">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'All Figures' }]} />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="label-upper text-[#E8A03A]">THE ARSENAL</span>
              <h1 className="font-display text-4xl sm:text-6xl text-[#F4F2EE] tracking-wide uppercase leading-none mt-1">
                ALL FIGURES
              </h1>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#8A8794] hidden sm:inline">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#16161C] text-[#F4F2EE] border border-[#2A2A34] text-xs uppercase tracking-wider font-semibold rounded-xl px-4 py-2.5 outline-none focus:border-[#E8A03A] cursor-pointer"
              >
                <option value="newest">Newest Drops</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="sale">On Sale</option>
              </select>

              {/* Mobile Filter Button */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-[#16161C] border border-[#2A2A34] rounded-xl text-xs font-semibold uppercase tracking-wider text-[#F4F2EE] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#E8A03A]" />
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-6 mb-6 border-b border-[#2A2A34]">
            <span className="text-xs text-[#8A8794] uppercase tracking-wider font-semibold mr-1">
              Active:
            </span>
            {selectedSeries.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E1E28] border border-[#2A2A34] text-xs text-[#E8A03A]"
              >
                {s}
                <button onClick={() => toggleSeries(s)} className="hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E1E28] border border-[#2A2A34] text-xs text-[#E8A03A]">
                In Stock Only
                <button onClick={() => setInStockOnly(false)} className="hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {onSaleOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E1E28] border border-[#2A2A34] text-xs text-[#E8A03A]">
                On Sale Only
                <button onClick={() => setOnSaleOnly(false)} className="hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {maxPrice < 150 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E1E28] border border-[#2A2A34] text-xs text-[#E8A03A]">
                Under ${maxPrice}
                <button onClick={() => setMaxPrice(150)} className="hover:text-white cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-xs text-[#FF7A7A] hover:underline ml-2 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Clear All
            </button>
          </div>
        )}

        {/* Main Grid & Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Filter Sidebar (260px / 3 cols) */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sticky top-24 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#2A2A34]">
                <h3 className="font-semibold text-sm text-[#F4F2EE] uppercase tracking-wider">
                  Filters
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs text-[#8A8794] hover:text-[#E8A03A] cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* 1. Series Filter */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                  Series
                </h4>
                <div className="space-y-2">
                  {fallbackSeries.map((s) => {
                    const isChecked = selectedSeries.includes(s.slug) || selectedSeries.includes(s.name);
                    return (
                      <label
                        key={s.id}
                        className="flex items-center justify-between text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSeries(s.slug)}
                            className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] focus:ring-[#E8A03A]/20 accent-[#E8A03A] cursor-pointer"
                          />
                          <span>{s.name}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 2. Price Range Slider */}
              <div className="space-y-3 pt-4 border-t border-[#2A2A34]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-widest text-[#8A8794]">
                    Max Price
                  </span>
                  <span className="font-mono font-bold text-[#E8A03A]">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={150}
                  step={5}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#E8A03A] bg-[#12121A] cursor-pointer"
                />
              </div>

              {/* 3. Availability & Sale Toggles */}
              <div className="space-y-3 pt-4 border-t border-[#2A2A34]">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                  Availability
                </h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] cursor-pointer"
                    />
                    <span>In Stock Only</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onSaleOnly}
                      onChange={(e) => setOnSaleOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] cursor-pointer"
                    />
                    <span>On Sale Only</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid (9 cols) */}
          <main className="lg:col-span-9 min-w-0">
            <div className="flex items-center justify-between text-xs text-[#8A8794] mb-6">
              <span>Showing {filteredProducts.length} collectible figures</span>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="py-20 text-center bg-[#16161C] border border-[#2A2A34] rounded-2xl p-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#1E1E28] border border-[#2A2A34] flex items-center justify-center mx-auto text-[#8A8794]">
                  <Search className="w-8 h-8 text-[#E8A03A]" />
                </div>
                <h3 className="font-display text-3xl text-[#F4F2EE] uppercase">NO FIGURES FOUND</h3>
                <p className="text-xs text-[#8A8794] max-w-sm mx-auto">
                  No items match the selected filter criteria. Try clearing some filters or browse all series.
                </p>
                <Button variant="primary" size="md" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden">
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-sm"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-[#16161C] border-t border-[#2A2A34] rounded-t-3xl p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#2A2A34]">
              <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">FILTERS</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg text-[#8A8794] hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Series */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                Series
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {fallbackSeries.map((s) => {
                  const isChecked = selectedSeries.includes(s.slug) || selectedSeries.includes(s.name);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSeries(s.slug)}
                      className={`p-3 rounded-xl text-xs font-semibold text-left border transition-all ${
                        isChecked
                          ? 'bg-[#E8A03A] text-[#0E0E12] border-[#E8A03A]'
                          : 'bg-[#12121A] border-[#2A2A34] text-[#8A8794]'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Max Price */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-widest text-[#8A8794]">
                  Max Price
                </span>
                <span className="font-mono font-bold text-[#E8A03A]">${maxPrice}</span>
              </div>
              <input
                type="range"
                min={30}
                max={150}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#E8A03A] bg-[#12121A]"
              />
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => setMobileFilterOpen(false)}
            >
              Show {filteredProducts.length} Figures
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
