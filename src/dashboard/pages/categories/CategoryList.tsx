import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCategories, useDeleteCategory } from '@/dashboard/hooks/queries/useCategories';
import {
  FolderOpen,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Grid3X3,
  List,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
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
import { Card, CardContent } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';
import { toast } from '@/dashboard/hooks/use-toast';
import type { Category } from '@/dashboard/types/category.type';

type ViewMode = 'grid' | 'table';

interface PaginatedResponse<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  items: T[];
}

export function CategoryList() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(handler);
  }, [search]);

  // Hook for fetching categories
  const { data: categoriesData, isLoading: loading } = useCategories({
    pageIndex: page,
    pageSize: pageSize,
    search: debouncedSearch || undefined,
  });

  const categories = useMemo(() => categoriesData?.items || [], [categoriesData]);
  const totalCount = categoriesData?.count || 0;

  // Hook for deleting category
  const deleteCategoryMutation = useDeleteCategory();

  // Filter categories by search (Client-side filtering on current page - consistent with old behavior)
  const filteredCategories = categories;

  // Handle automatic redirect if page becomes empty after deletion
  useEffect(() => {
    if (page > 1 && categoriesData && categories.length === 0 && !loading) {
      setPage(prev => prev - 1);
    }
  }, [categories.length, page, categoriesData, loading]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleDelete = async () => {
    if (categoryToDelete) {
      const category = categories.find(c => Number(c.id) === categoryToDelete);
      const productCount = category?.productCount || 0;

      if (productCount > 0) {
        toast({
          title: 'تحذير',
          description: `لا يمكن حذف الفئة لأنها تحتوي على ${productCount} منتج`,
          variant: 'destructive',
        });
      } else {
        try {
          await deleteCategoryMutation.mutateAsync(categoryToDelete);
          toast({
            title: 'تم الحذف',
            description: 'تم حذف الفئة بنجاح',
          });
        } catch (error) {
          toast({
            title: 'خطأ',
            description: 'فشل في حذف الفئة',
            variant: 'destructive',
          });
        }
      }
      setCategoryToDelete(null);
    }
    setDeleteDialogOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">الفئات</h1>
          <p className="text-muted-foreground">
            إدارة فئات المنتجات ({totalCount} فئة)
          </p>
        </div>
        <Button asChild className="gradient-primary">
          <Link to="/categories/new">
            <Plus className="w-4 h-4 me-2" />
            إضافة فئة جديدة
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="بحث في الفئات..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-10"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="hidden md:flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('table')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            {/* Export */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="w-4 h-4 me-2" />
                  تصدير
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>تصدير CSV</DropdownMenuItem>
                <DropdownMenuItem>تصدير PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      {/* Grid/Card View - Mobile (when in table mode) OR Always (when in grid mode) */}
      <div className={`${viewMode === 'table' ? 'md:hidden' : ''}`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCategories.map((category) => {
            const imageUrl = category.categoryUrl.startsWith('http')
              ? category.categoryUrl
              : `https://tophomedev.runasp.net${category.categoryUrl}`;

            return (
              <Card key={category.categoryId} className="card-hover overflow-hidden group">
                <Link to={`/products?category=${category.categoryId}`} className="block">
                  <div className="relative aspect-video bg-muted">
                    <img
                      src={imageUrl}
                      alt={category.categoryName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 start-3 end-3">
                      <h3 className="font-semibold text-white text-lg">{category.categoryName}</h3>
                      <p className="text-white/80 text-sm">{category.productCount} منتج</p>
                    </div>
                  </div>
                </Link>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {category.productCount} منتج
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/dashboard/categories/${category.categoryId}/edit`}>
                            <Edit className="w-4 h-4 me-2" />
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setCategoryToDelete(category.categoryId);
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

      {/* Desktop Table View */}
      <div className={`hidden md:block ${viewMode === 'grid' ? 'hidden' : ''}`}>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">#</TableHead>
                  <TableHead className="w-20">صورة</TableHead>
                  <TableHead>اسم الفئة</TableHead>
                  <TableHead>عدد المنتجات</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map((category, index) => {
                  const imageUrl = category.categoryUrl.startsWith('http')
                    ? category.categoryUrl
                    : `https://tophomedev.runasp.net${category.categoryUrl}`;

                  return (
                    <TableRow key={category.categoryId} className="table-hover-row">
                      <TableCell className="font-medium">
                        {(page - 1) * pageSize + index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted">
                          <img
                            src={imageUrl}
                            alt={category.categoryName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        <Link
                          to={`/products?category=${category.categoryId}`}
                          className="hover:text-primary transition-colors"
                        >
                          {category.categoryName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{category.productCount} منتج</Badge>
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
                            <DropdownMenuItem asChild>
                              <Link to={`/dashboard/categories/${category.categoryId}/edit`}>
                                <Edit className="w-4 h-4 me-2" />
                                تعديل
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setCategoryToDelete(category.categoryId);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4 me-2" />
                              حذف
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

      {/* Pagination - Always show */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            عرض {Math.min((page - 1) * pageSize + 1, totalCount)} - {Math.min(page * pageSize, totalCount)} من أصل {totalCount}
          </span>
        </div>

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
            صفحة {page} من {totalPages || 1}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {filteredCategories.length === 0 && (
        <Card className="p-12 text-center">
          <FolderOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">لا توجد فئات</h3>
          <p className="text-muted-foreground mb-4">
            {search ? 'لا توجد نتائج تطابق البحث' : 'ابدأ بإضافة فئتك الأولى'}
          </p>
          <Button asChild>
            <Link to="/categories/new">
              <Plus className="w-4 h-4 me-2" />
              إضافة فئة جديدة
            </Link>
          </Button>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيتم حذف هذه الفئة نهائياً. تأكد من عدم وجود منتجات مرتبطة بها.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
