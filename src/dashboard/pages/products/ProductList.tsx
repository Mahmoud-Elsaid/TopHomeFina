import { useState, useMemo, useEffect } from 'react';
import type { Product, ProductSorting } from '@/dashboard/types/product';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useProducts,
  useDeletedProducts,
  useSoftDeleteProduct,
  usePermanentDeleteProduct,
  useRestoreProduct,
  useBulkSoftDelete,
  useBulkPermanentDelete,
  useBulkRestore,
} from '@/dashboard/hooks/queries/useProducts';
import { useAllCategories } from '@/dashboard/hooks/queries/useCategories';
import {
  Package,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Download,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  List,
  ArrowUpDown,
  RefreshCcw,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Badge } from '@/dashboard/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/dashboard/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/dashboard/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/dashboard/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/dashboard/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Checkbox } from '@/dashboard/components/ui/checkbox';
import { toast } from '@/dashboard/hooks/use-toast';

type ViewMode = 'table' | 'grid';
type SortField = 'name' | 'currentPrice' | 'stockQuantity' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export function ProductList() {
  // Local state for pagination and filters
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [showTrash, setShowTrash] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Map sortField to backend sort string
  const getBackendSort = () => {
    if (sortField === 'name') return sortOrder === 'asc' ? 'name' : 'namedesc';
    if (sortField === 'currentPrice') return sortOrder === 'asc' ? 'priceasc' : 'pricedesc';
    if (sortField === 'stockQuantity') return sortOrder === 'asc' ? 'stockasc' : 'stockdesc';
    return 'newest';
  };

  // Helper to generate product URL slug
  const getProductSlug = (product: Product): string => {
    if (product.slug && product.slug.trim()) {
      return product.slug;
    }
    // Fallback: generate slug from product name
    return product.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u0621-\u064A0-9-]/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  };

  // React Query hooks
  const { data: productsData, isLoading: isLoadingProducts, error: productsError, refetch: refetchProducts } = useProducts({
    pageIndex: page,
    pageSize: pageSize,
    sorting: getBackendSort() as ProductSorting,
    categoryId: categoryFilter !== 'all' ? Number(categoryFilter) : undefined,
    search: debouncedSearch || undefined,
  });

  const { data: deletedProducts = [], isLoading: isLoadingDeleted, refetch: refetchDeleted } = useDeletedProducts();
  const { data: categories = [] } = useAllCategories();

  // Mutations
  const softDeleteMutation = useSoftDeleteProduct();
  const permanentDeleteMutation = usePermanentDeleteProduct();
  const restoreMutation = useRestoreProduct();
  const bulkSoftDeleteMutation = useBulkSoftDelete();
  const bulkPermanentDeleteMutation = useBulkPermanentDelete();
  const bulkRestoreMutation = useBulkRestore();

  // Extract data from query results
  const products = useMemo(() => productsData?.items || [], [productsData]);
  const totalCount = productsData?.count || 0;
  const isLoading = isLoadingProducts || isLoadingDeleted;
  const error = productsError ? (productsError as Error).message : null;

  const [searchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [stockFilter, setStockFilter] = useState<string>('all');

  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  // Read category from URL params on mount
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setCategoryFilter(categoryParam);
    }
  }, [searchParams]);

  // Filter and sort products (Client-side mainly for Stock status now, or Trash)
  const filteredProducts = useMemo(() => {
    // If showTrash, we might still be doing client-side logic if fetchDeletedProducts isn't paginated.
    // Assuming Deleted Products are NOT paginated strictly yet (API returns all?), keep logic for trash.
    // For main products, 'products' is already paginated/filtered by backend.

    let result = Array.isArray(showTrash ? deletedProducts : products) ? [...(showTrash ? deletedProducts : products)] : [];

    if (result.length === 0) return result;

    if (showTrash) {
      // Apply client-side search/filter for trash since backend might not support it on that endpoint
      if (search) {
        const searchLower = search.toLowerCase();
        result = result.filter(
          (p) =>
            p.name.toLowerCase().includes(searchLower) ||
            p.description.toLowerCase().includes(searchLower) ||
            p.features.some((f) => f.toLowerCase().includes(searchLower))
        );
      }
      // Category filter for trash
      if (categoryFilter !== 'all') {
        result = result.filter((p) => {
          const categoryIdMatch = p.categoryId?.toString() === categoryFilter;
          const categoryNameMatch = p.categoryName === categories.find(c => c?.id === categoryFilter)?.name;
          return categoryIdMatch || categoryNameMatch;
        });
      }
    }

    // Stock filter (Client side for both, as backend doesn't support stock filtering yet)
    if (stockFilter !== 'all') {
      switch (stockFilter) {
        case 'available':
          result = result.filter((p) => p.stockQuantity > 5);
          break;
        case 'low':
          result = result.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 5);
          break;
        case 'out':
          result = result.filter((p) => p.stockQuantity === 0);
          break;
      }
    }

    // Sort (Client side for Trash only, Main products are sorted by backend)
    if (showTrash) {
      result.sort((a, b) => {
        let comparison = 0;
        switch (sortField) {
          case 'name': comparison = a.name.localeCompare(b.name, 'ar'); break;
          case 'currentPrice': comparison = a.currentPrice - b.currentPrice; break;
          case 'stockQuantity': comparison = a.stockQuantity - b.stockQuantity; break;
          case 'createdAt': comparison = new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime(); break;
        }
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [products, deletedProducts, search, categoryFilter, stockFilter, sortField, sortOrder, showTrash, categories]);

  // Handle automatic redirect if page becomes empty after deletion
  useEffect(() => {
    if (page > 1 && productsData && products.length === 0 && !isLoadingProducts) {
      setPage(prev => prev - 1);
    }
  }, [products.length, page, productsData, isLoadingProducts]);

  // Pagination
  // For Main Products: Use totalCount from backend.
  // For Trash: Use filteredProducts.length (client side pagination).

  const effectiveTotalCount = showTrash ? filteredProducts.length : totalCount;
  const totalPages = Math.ceil(effectiveTotalCount / pageSize);

  // For Main Products: result is already paginated.
  // For Trash: Need to slice.
  const paginatedProducts = showTrash
    ? filteredProducts.slice((page - 1) * pageSize, page * pageSize)
    : filteredProducts;

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'نفد', className: 'badge-destructive' };
    if (quantity <= 5) return { label: 'منخفض', className: 'badge-warning' };
    return { label: 'متوفر', className: 'badge-success' };
  };

  const getCategoryName = (product: Product) => {
    // First, try to use the category name directly from the product (backend provides it)
    if (product?.categoryName) {
      return product.categoryName;
    }

    // Fallback to lookup by ID
    if (!product?.categoryId) return 'غير محدد';
    const idStr = product.categoryId.toString();
    const category = categories.find((c) => (c?.id?.toString() || '') === idStr);

    return category?.name || 'غير محدد';
  };

  const calculateDiscount = (original: number, current: number) => {
    if (original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDelete = async () => {
    if (productToDelete) {
      try {
        if (showTrash) {
          await permanentDeleteMutation.mutateAsync(Number(productToDelete));
          toast({
            title: 'تم الحذف نهائياً',
            description: 'تم حذف المنتج من قاعدة البيانات',
          });
        } else {
          await softDeleteMutation.mutateAsync(Number(productToDelete));
          toast({
            title: 'تم الحذف',
            description: 'تم نقل المنتج لسلة المحذوفات',
          });
        }
        setProductToDelete(null);
      } catch (error) {
        toast({
          title: 'خطأ',
          description: 'فشل في حذف المنتج',
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
  };

  const handleDuplicate = async (id: string) => {
    // Duplicate functionality needs to be implemented via service
    toast({
      title: 'ملاحظة',
      description: 'ميزة النسخ قيد التطوير',
    });
  };

  const handleRestore = async (id: string) => {
    console.log(`[ProductList] Restoring product ${id}...`);
    try {
      await restoreMutation.mutateAsync(Number(id));
      console.log(`[ProductList] Restored product ${id}.`);
      toast({
        title: 'تم الاستعادة',
        description: 'تم استعادة المنتج بنجاح',
      });
    } catch (error) {
      console.error('[ProductList] Restore error:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في استعادة المنتج',
        variant: 'destructive',
      });
    }
  };

  const handleToggleStatus = async (id: string) => {
    // Toggle status via service - keeping local state for now
    toast({
      title: 'تم التحديث',
      description: 'تم تحديث حالة المنتج',
    });
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === paginatedProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(paginatedProducts.map((p) => p.id.toString()));
    }
  };

  const handleSelectProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {isLoading && products.length === 0 && deletedProducts.length === 0 && (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-destructive/15 text-destructive p-4 rounded-lg flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          <p>{error}</p>
        </div>
      )}
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">المنتجات</h1>
          <p className="text-muted-foreground">
            إدارة منتجات المتجر ({effectiveTotalCount} منتج)
          </p>
        </div>
        <Button asChild className="gradient-primary">
          <Link to="/products/new">
            <Plus className="w-4 h-4 me-2" />
            إضافة منتج جديد
          </Link>
        </Button>
      </div>

      {/* Mode Toggles */}
      <div className="flex items-center gap-2 bg-muted p-1 rounded-lg w-fit">
        <Button
          variant={!showTrash ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setShowTrash(false)}
          className={!showTrash ? 'shadow-sm' : 'text-muted-foreground hover:text-foreground'}
        >
          المنتجات الحالية
        </Button>
        <Button
          variant={showTrash ? 'destructive' : 'ghost'}
          size="sm"
          onClick={() => setShowTrash(true)}
          className={showTrash ? 'shadow-sm' : 'text-muted-foreground hover:text-destructive'}
        >
          <Trash2 className="w-4 h-4 me-2" />
          سلة المحذوفات
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="بحث في المنتجات..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-10"
              />
            </div>

            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="الفئة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الفئات</SelectItem>
                {/* Inside your SelectContent */}
                {categories.map((category) => (
                  <SelectItem
                    key={category?.id}      // <--- ADD THIS LINE
                    value={(category?.id?.toString() || '')}
                  >
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Stock Filter */}
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="حالة المخزون" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="available">متوفر</SelectItem>
                <SelectItem value="low">منخفض</SelectItem>
                <SelectItem value="out">نفد</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode Toggle */}
            <div className="hidden md:flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('table')}
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedProducts.length > 0 && (
            <div className="mt-4 flex items-center gap-4 p-3 bg-muted rounded-lg">
              <span className="text-sm font-medium">
                تم تحديد {selectedProducts.length} منتج
              </span>

              {showTrash ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await bulkRestoreMutation.mutateAsync(selectedProducts.map(id => Number(id)));
                      setSelectedProducts([]);
                      toast({
                        title: 'تم الاستعادة',
                        description: 'تم استعادة المنتجات المحددة بنجاح',
                      });
                    }}
                  >
                    <RefreshCcw className="w-4 h-4 me-2" />
                    استعادة المحدد
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <Trash2 className="w-4 h-4 me-2" />
                    حذف نهائي
                  </Button>
                </>
              ) : (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={async () => {
                    await bulkSoftDeleteMutation.mutateAsync(selectedProducts.map(id => Number(id)));
                    setSelectedProducts([]);
                    toast({
                      title: 'تم الحذف',
                      description: 'تم نقل المنتجات المحددة إلى سلة المحذوفات',
                    });
                  }}
                >
                  <Trash2 className="w-4 h-4 me-2" />
                  حذف المحدد
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedProducts([])}
              >
                إلغاء التحديد
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Products List */}
      {/* Desktop Table View */}
      <div className={`hidden md:block ${viewMode === 'grid' ? 'hidden' : ''}`}>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        paginatedProducts.length > 0 &&
                        selectedProducts.length === paginatedProducts.length
                      }
                      onCheckedChange={(checked) => handleSelectAll()}
                    />
                  </TableHead>
                  <TableHead>
                    <div
                      onClick={() => handleSort('name')}
                      className="flex items-center cursor-pointer transition-colors font-bold"
                    >
                      المنتج
                      <ArrowUpDown className="w-4 h-4 ms-2" />
                    </div>
                  </TableHead>
                  {!showTrash && <TableHead className="w-[120px]">الفئة</TableHead>}
                  <TableHead className="w-[120px]">
                    <div
                      onClick={() => handleSort('currentPrice')}
                      className="flex  cursor-pointer transition-colors font-bold"
                    >
                      السعر
                      <ArrowUpDown className="w-4 h-4 ms-2" />
                    </div>
                  </TableHead>
                  {!showTrash && (
                    <TableHead className="w-[150px]">
                      <div
                        onClick={() => handleSort('stockQuantity')}
                        className="flex items-center cursor-pointer transition-colors font-bold"
                      >
                        المخزون
                        <ArrowUpDown className="w-4 h-4 ms-2" />
                      </div>
                    </TableHead>
                  )}
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedProducts.map((product) => {
                  const status = getStockStatus(product.stockQuantity);
                  const discount = calculateDiscount(
                    product.originalPrice,
                    product.currentPrice
                  );

                  return (
                    <TableRow
                      key={product.id}
                      className="table-hover-row "
                    >
                      <TableCell className="p-4 text-center " >
                        <Checkbox
                          checked={selectedProducts.includes(product.id.toString())}
                          onCheckedChange={() => handleSelectProduct(product.id.toString())}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
                            <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}`}>
                              {product.images[0] ? (
                                <img
                                  src={product.images[0].url}
                                  alt={product.name}
                                  className="w-full h-full object-cover hover:opacity-80 transition-opacity"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center hover:opacity-80 transition-opacity">
                                  <Package className="w-5 h-5 text-muted-foreground" />
                                </div>
                              )}
                            </Link>
                          </div>
                          <div>
                            <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}`} className="font-medium hover:underline hover:text-primary">
                              {product.name}
                            </Link>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      {!showTrash && (
                        <TableCell>
                          <Badge variant="secondary">
                            {getCategoryName(product)}
                          </Badge>
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">
                            {product.currentPrice.toLocaleString()} {product.currency}
                          </span>
                          {discount > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              -{discount}%
                            </Badge>
                          )}
                        </div>
                        {discount > 0 && (
                          <span className="text-xs text-muted-foreground line-through">
                            {product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{product.stockQuantity}</span>
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            {!showTrash ? (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}/edit`}>
                                    <Edit className="w-4 h-4 me-2" />
                                    تعديل
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                              </>
                            ) : (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleRestore(product.id.toString())}
                                >
                                  <RefreshCcw className="w-4 h-4 me-2" />
                                  استعادة
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                              </>
                            )}

                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setProductToDelete(product.id.toString());
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4 me-2" />
                              {showTrash ? 'حذف نهائي' : 'حذف'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Grid/Card View - Mobile (when in table mode) OR Always (when in grid mode) */}
      <div className={`${viewMode === 'table' ? 'md:hidden' : ''}`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginatedProducts.map((product) => {
            const status = getStockStatus(product.stockQuantity);
            const discount = calculateDiscount(
              product.originalPrice,
              product.currentPrice
            );

            return (
              <Card key={product.id} className="card-hover overflow-hidden">
                <div className="relative aspect-square bg-muted group">
                  <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}`} className="block w-full h-full">
                    {product.images[0] ? (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                  </Link>
                  {discount > 0 && (
                    <Badge className="absolute top-2 start-2 bg-destructive pointer-events-none">
                      -{discount}%
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className={`absolute top-2 end-2 ${status.className} pointer-events-none`}
                  >
                    {status.label}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold truncate">
                    <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}`} className="hover:underline hover:text-primary">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {getCategoryName(product)}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-primary">
                        {product.currentPrice.toLocaleString()} {product.currency}
                      </span>
                      {discount > 0 && (
                        <span className="text-sm text-muted-foreground line-through ms-2">
                          {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/dashboard/products/${getProductSlug(product)}-${product.id}/edit`}>
                            <Edit className="w-4 h-4 me-2" />
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setProductToDelete(product.id.toString());
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="w-4 h-4 me-2" />
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Pagination */}
      {effectiveTotalCount > 0 && (
        <div className="flex items-center justify-between border-t pt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">عرض {effectiveTotalCount} منتج</span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-sm">
                صفحة {page} من {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <Card className="p-12 text-center">
          {showTrash ? (
            <>
              <Trash2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">سلة المحذوفات فارغة</h3>
              <p className="text-muted-foreground mb-4">
                لا توجد منتجات محذوفة حالياً.
              </p>
            </>
          ) : (
            <>
              <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">لا توجد منتجات</h3>
              <p className="text-muted-foreground mb-4">
                {search || categoryFilter !== 'all' || stockFilter !== 'all'
                  ? 'لا توجد نتائج تطابق البحث'
                  : 'ابدأ بإضافة منتجك الأول'}
              </p>
              <Button asChild>
                <Link to="/products/new">
                  <Plus className="w-4 h-4 me-2" />
                  إضافة منتج جديد
                </Link>
              </Button>
            </>
          )}
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {showTrash ? 'هل أنت متأكد من الحذف النهائي؟' : 'هل أنت متأكد من الحذف؟'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {productToDelete
                ? (showTrash
                  ? 'سيتم حذف هذا المنتج نهائياً ولا يمكن التراجع عن هذا الإجراء.'
                  : 'سيتم نقل هذا المنتج إلى سلة المحذوفات.')
                : (showTrash
                  ? `سيتم حذف ${selectedProducts.length} منتجات نهائياً ولا يمكن التراجع عن هذا الإجراء.`
                  : `سيتم نقل ${selectedProducts.length} منتجات إلى سلة المحذوفات.`)
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setProductToDelete(null);
              }}
            >
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  if (showTrash) {
                    // Permanent Delete Logic
                    if (productToDelete) {
                      await permanentDeleteMutation.mutateAsync(Number(productToDelete));
                      setProductToDelete(null);
                      toast({
                        title: 'تم الحذف',
                        description: 'تم حذف المنتج نهائياً',
                      });
                    } else if (selectedProducts.length > 0) {
                      await bulkPermanentDeleteMutation.mutateAsync(selectedProducts.map(id => Number(id)));
                      setSelectedProducts([]);
                      toast({
                        title: 'تم الحذف',
                        description: 'تم حذف المنتجات المحددة نهائياً',
                      });
                    }
                  } else {
                    // Soft Delete Logic
                    if (productToDelete) {
                      await softDeleteMutation.mutateAsync(Number(productToDelete));
                      setProductToDelete(null);
                      toast({
                        title: 'تم الحذف',
                        description: 'تم نقل المنتج إلى سلة المحذوفات',
                      });
                    } else if (selectedProducts.length > 0) {
                      await bulkSoftDeleteMutation.mutateAsync(selectedProducts.map(id => Number(id)));
                      setSelectedProducts([]);
                      toast({
                        title: 'تم الحذف',
                        description: 'تم نقل المنتجات المحددة إلى سلة المحذوفات',
                      });
                    }
                  }
                } catch (error) {
                  toast({
                    title: 'خطأ',
                    description: 'فشل في حذف المنتج',
                    variant: 'destructive',
                  });
                }
                setDeleteDialogOpen(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
