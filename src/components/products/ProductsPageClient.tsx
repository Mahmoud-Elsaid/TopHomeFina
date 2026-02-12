// components/products/ProductsPageClient.tsx

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ChevronDown, ChevronLeft, SlidersHorizontal, X } from 'lucide-react'

import ProductCard from '@/components/products/ProductCard'
import ProductSkeleton from '@/components/products/ProductSkeleton'
import { productService } from '@/services/product.service'
import { categoryService, type Category as ApiCategory } from '@/services/category.service'
import type { Product, ProductSorting } from '@/types/product'

export default function ProductsPageClient() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  // State
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const pageSize = 12

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : null
  )
  const [sorting, setSorting] = useState<ProductSorting | ''>(
    (searchParams.get('sorting') as ProductSorting) || ''
  )
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Expandable filter sections
  const [expandedFilters, setExpandedFilters] = useState({
    category: true,
    sort: true,
  })

  const toggleFilter = (key: keyof typeof expandedFilters) => {
    setExpandedFilters(prev => ({ ...prev, [key]: !prev[key] }))
  }

  // Fetch categories on mount
  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(console.error)
  }, [])

  // Fetch products when filters change
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await productService.getProducts({
        pageIndex: page,
        pageSize,
        categoryId: selectedCategoryId ?? undefined,
        search: searchQuery || undefined,
        sorting: sorting || undefined,
      })
      setProducts(data.items || [])
      setTotalCount(data.count || 0)
    } catch (error) {
      console.error('Error fetching products:', error)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [page, selectedCategoryId, searchQuery, sorting])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedCategoryId) params.set('categoryId', selectedCategoryId.toString())
    if (sorting) params.set('sorting', sorting)
    if (searchQuery) params.set('search', searchQuery)
    if (page > 1) params.set('page', page.toString())
    const newUrl = `/products${params.toString() ? `?${params.toString()}` : ''}`
    navigate(newUrl, { replace: true })
  }, [selectedCategoryId, sorting, searchQuery, page, navigate])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchProducts()
  }

  const handleCategorySelect = (catId: number | null) => {
    setSelectedCategoryId(catId)
    setPage(1)
  }

  const handleSortChange = (value: string) => {
    setSorting(value as ProductSorting | '')
    setPage(1)
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategoryId(null)
    setSorting('')
    setPage(1)
  }

  const totalPages = Math.ceil(totalCount / pageSize)
  const selectedCategoryName = categories.find(c => c.id === selectedCategoryId)?.name || ''

  return (
    <main className="min-h-screen bg-gray-50 font-cairo" dir="rtl">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-[1320px] mx-auto px-6 py-3 pt-24">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-mrkoon-green transition-colors">الصفحة الرئيسية</Link>
            <ChevronLeft size={14} />
            <span className="text-gray-900 font-semibold">المنتجات</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-6 py-8">
        {/* Page Title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-right"
        >
          المنتجات
        </motion.h1>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-6">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-mrkoon-green text-white rounded-xl font-semibold text-sm shadow-lg shadow-mrkoon-green/20 hover:bg-mrkoon-green-dark transition-all w-full justify-center"
          >
            <SlidersHorizontal size={18} />
            فلتر وترتيب
          </button>
        </div>

        <div className="flex gap-8 items-start">
          {/* === RIGHT SIDEBAR (DESKTOP) === */}
          <aside className="hidden lg:block w-72 flex-shrink-0 sticky top-28">
            <FilterSidebar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={handleSearch}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onCategorySelect={handleCategorySelect}
              sorting={sorting}
              onSortChange={handleSortChange}
              expandedFilters={expandedFilters}
              toggleFilter={toggleFilter}
              onClearFilters={clearFilters}
            />
          </aside>

          {/* === MAIN CONTENT (PRODUCT GRID) === */}
          <div className="flex-1 min-w-0">
            {/* Results header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500">
                {loading ? 'جاري التحميل...' : `${totalCount} منتج`}
                {selectedCategoryName && (
                  <span className="text-mrkoon-green font-semibold"> في {selectedCategoryName}</span>
                )}
              </p>
              {(selectedCategoryId || sorting || searchQuery) && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
                >
                  <X size={14} />
                  مسح الفلاتر
                </button>
              )}
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-4">📦</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">لم يتم العثور على منتجات</h2>
                <p className="text-gray-500 mb-6">جرب تغيير الفلاتر أو البحث بكلمات مختلفة</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-mrkoon-green text-white rounded-xl font-bold hover:bg-mrkoon-green-dark transition-all shadow-lg"
                >
                  عرض جميع المنتجات
                </button>
              </motion.div>
            )}

            {/* Pagination */}
            {totalPages > 1 && !loading && (
              <div className="flex justify-center items-center gap-2 mt-12">
                {page > 1 && (
                  <button
                    onClick={() => setPage(p => p - 1)}
                    className="px-5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm hover:border-mrkoon-green hover:text-mrkoon-green transition-all"
                  >
                    السابق
                  </button>
                )}
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum: number
                  if (totalPages <= 7) {
                    pageNum = i + 1
                  } else if (page <= 4) {
                    pageNum = i + 1
                  } else if (page >= totalPages - 3) {
                    pageNum = totalPages - 6 + i
                  } else {
                    pageNum = page - 3 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold text-sm transition-all ${page === pageNum
                        ? 'bg-mrkoon-green text-white shadow-lg shadow-mrkoon-green/20'
                        : 'bg-white border border-gray-200 text-gray-900 hover:border-mrkoon-green hover:text-mrkoon-green'
                        }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                {page < totalPages && (
                  <button
                    onClick={() => setPage(p => p + 1)}
                    className="px-5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm hover:border-mrkoon-green hover:text-mrkoon-green transition-all"
                  >
                    التالي
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* === MOBILE FILTER DRAWER === */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setMobileFilterOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-96 bg-white z-50 shadow-2xl overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900">الفلاتر</h2>
                  <button
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                <FilterSidebar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSearchSubmit={(e) => { handleSearch(e); setMobileFilterOpen(false) }}
                  categories={categories}
                  selectedCategoryId={selectedCategoryId}
                  onCategorySelect={(id) => { handleCategorySelect(id); setMobileFilterOpen(false) }}
                  sorting={sorting}
                  onSortChange={(v) => { handleSortChange(v); setMobileFilterOpen(false) }}
                  expandedFilters={expandedFilters}
                  toggleFilter={toggleFilter}
                  onClearFilters={() => { clearFilters(); setMobileFilterOpen(false) }}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  )
}

// ──────────────────────────────────────────────
// Filter Sidebar Component
// ──────────────────────────────────────────────
interface FilterSidebarProps {
  searchQuery: string
  onSearchChange: (v: string) => void
  onSearchSubmit: (e: React.FormEvent) => void
  categories: ApiCategory[]
  selectedCategoryId: number | null
  onCategorySelect: (id: number | null) => void
  sorting: string
  onSortChange: (v: string) => void
  expandedFilters: { category: boolean; sort: boolean }
  toggleFilter: (key: 'category' | 'sort') => void
  onClearFilters: () => void
}

function FilterSidebar({
  searchQuery, onSearchChange, onSearchSubmit,
  categories, selectedCategoryId, onCategorySelect,
  sorting, onSortChange,
  expandedFilters, toggleFilter,
  onClearFilters,
}: FilterSidebarProps) {
  return (
    <div>
      {/* Search */}
      <div className="pb-4">
        <form onSubmit={onSearchSubmit} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="البحث عن منتج"
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-mrkoon-green focus:ring-1 focus:ring-mrkoon-green text-right"
            dir="rtl"
          />
          <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-mrkoon-green transition-colors">
            <Search size={16} />
          </button>
        </form>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* Category Filter */}
      <div>
        <button
          onClick={() => toggleFilter('category')}
          className="w-full flex items-center justify-between py-4 transition-colors"
        >
          <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${expandedFilters.category ? 'rotate-180' : ''}`} />
          <span className="font-bold text-gray-900 text-sm">نوع المنتج</span>
        </button>
        <AnimatePresence>
          {expandedFilters.category && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pb-4 space-y-0.5">
                <button
                  onClick={() => onCategorySelect(null)}
                  className={`w-full text-right px-2 py-2 rounded text-sm transition-all ${selectedCategoryId === null
                    ? 'text-mrkoon-green font-bold'
                    : 'text-gray-500 hover:text-gray-800'
                    }`}
                >
                  الكل
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => onCategorySelect(cat.id)}
                    className={`w-full text-right px-2 py-2 rounded text-sm transition-all ${selectedCategoryId === cat.id
                      ? 'text-mrkoon-green font-bold'
                      : 'text-gray-500 hover:text-gray-800'
                      }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* Sort Filter */}
      <div>
        <button
          onClick={() => toggleFilter('sort')}
          className="w-full flex items-center justify-between py-4 transition-colors"
        >
          <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${expandedFilters.sort ? 'rotate-180' : ''}`} />
          <span className="font-bold text-gray-900 text-sm">التصنيف</span>
        </button>
        <AnimatePresence>
          {expandedFilters.sort && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pb-4 space-y-0.5">
                {[
                  { value: 'newest', label: 'الأحدث' },
                  { value: 'priceasc', label: 'الأقل سعراً' },
                  { value: 'pricedesc', label: 'الأعلى سعراً' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onSortChange(opt.value)}
                    className={`w-full text-right px-2 py-2 rounded text-sm transition-all ${sorting === opt.value
                      ? 'text-mrkoon-green font-bold'
                      : 'text-gray-500 hover:text-gray-800'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Clear All Filters */}
      {(selectedCategoryId || sorting || searchQuery) && (
        <>
          <div className="border-t border-gray-200" />
          <button
            onClick={onClearFilters}
            className="w-full py-3 mt-3 text-sm font-bold text-red-500 hover:text-red-700 transition-all text-center"
          >
            مسح جميع الفلاتر
          </button>
        </>
      )}
    </div>
  )
}
