import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useBlogs, useDeleteBlog } from '@/dashboard/hooks/queries/useBlogs';
import { useAllCategories } from '@/dashboard/hooks/queries/useCategories';
import {
    FileText,
    Plus,
    Search,
    MoreHorizontal,
    Edit,
    Trash2,
    Grid3X3,
    List as ListIcon,
    Eye,
    Heart,
    MessageSquare,
    Calendar,
    User,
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
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';
import { toast } from '@/dashboard/hooks/use-toast';

type ViewMode = 'grid' | 'table';

export function BlogList() {
    // Queries
    const { data: blogs = [], isLoading: blogsLoading } = useBlogs();
    const { data: categories = [] } = useAllCategories();

    // Mutations
    const deleteBlogMutation = useDeleteBlog();

    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [publishFilter, setPublishFilter] = useState<string>('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [blogToDelete, setBlogToDelete] = useState<number | null>(null);

    // Filter blogs
    const filteredBlogs = useMemo(() => {
        let result = [...blogs];

        // Search filter
        if (search) {
            result = result.filter(
                (blog) =>
                    blog.title.toLowerCase().includes(search.toLowerCase()) ||
                    blog.author.toLowerCase().includes(search.toLowerCase()) ||
                    blog.shortDescription.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Category filter
        if (categoryFilter !== 'all') {
            result = result.filter((blog) => blog.categoryId && blog.categoryId.toString() === categoryFilter);
        }

        // Publish filter
        if (publishFilter === 'published') {
            result = result.filter((blog) => blog.isPublished);
        } else if (publishFilter === 'draft') {
            result = result.filter((blog) => !blog.isPublished);
        }

        return result;
    }, [blogs, search, categoryFilter, publishFilter]);

    const handleDelete = async () => {
        if (!blogToDelete) return;

        try {
            await deleteBlogMutation.mutateAsync(blogToDelete);
            toast({
                title: 'تم الحذف',
                description: 'تم حذف المقال بنجاح',
            });
        } catch (error) {
            toast({
                title: 'خطأ',
                description: 'فشل في حذف المقال',
                variant: 'destructive',
            });
        } finally {
            setDeleteDialogOpen(false);
            setBlogToDelete(null);
        }
    };

    const getCategoryName = (categoryId?: number) => {
        if (!categoryId) return 'غير مصنف';
        const category = categories.find((c) => (c?.id?.toString() || '') === categoryId.toString());
        return category?.name || 'غير مصنف';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (blogsLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">جاري التحميل...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">المدونة</h1>
                    <p className="text-muted-foreground">إدارة مقالات المدونة</p>
                </div>
                <Button asChild>
                    <Link to="/blog/new">
                        <Plus className="w-4 h-4 me-2" />
                        إضافة مقال جديد
                    </Link>
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المقالات</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{blogs.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">المنشورة</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {blogs.filter((b) => b.isPublished).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">المسودات</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {blogs.filter((b) => !b.isPublished).length}
                        </div>
                    </CardContent>
                </Card>

            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-1 gap-4">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="بحث في المقالات..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="ps-9"
                                />
                            </div>
                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="الفئة" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">كل الفئات</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category?.id} value={(category?.id?.toString() || '')}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={publishFilter} onValueChange={setPublishFilter}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="الحالة" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="published">منشور</SelectItem>
                                    <SelectItem value="draft">مسودة</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="hidden md:flex gap-2">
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
                                <ListIcon className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Content */}
            {filteredBlogs.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-16">
                        <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">لا توجد مقالات</h3>
                        <p className="text-muted-foreground mb-4">ابدأ بإضافة مقال جديد</p>
                        <Button asChild>
                            <Link to="/blog/new">
                                <Plus className="w-4 h-4 me-2" />
                                إضافة مقال
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Grid/Card View - Mobile (when in table mode) OR Always (when in grid mode) */}
                    <div className={`${viewMode === 'table' ? 'md:hidden' : ''}`}>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredBlogs.map((blog) => (
                                <Card key={blog.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                    <div className="relative aspect-video bg-muted">
                                        {blog.featuredImage ? (
                                            <img
                                                src={blog.featuredImage.startsWith('http') ? blog.featuredImage : `${import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net'}${blog.featuredImage}`}
                                                alt={blog.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full">
                                                <FileText className="w-12 h-12 text-muted-foreground" />
                                            </div>
                                        )}
                                        <div className="absolute top-2 end-2">
                                            <Badge variant={blog.isPublished ? 'default' : 'secondary'}>
                                                {blog.isPublished ? 'منشور' : 'مسودة'}
                                            </Badge>
                                        </div>
                                    </div>
                                    <CardContent className="p-4">
                                        <div className="space-y-2">
                                            <h3 className="font-semibold text-lg line-clamp-2">{blog.title}</h3>
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {blog.shortDescription}
                                            </p>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <User className="w-3 h-3" />
                                                    {blog.author}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(blog.createdDate)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                                                <span className="flex items-center gap-1">
                                                    <Eye className="w-3 h-3" />
                                                    {blog.viewCount}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Heart className="w-3 h-3" />
                                                    {blog.likesCount}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <MessageSquare className="w-3 h-3" />
                                                    {blog.commentsCount}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between pt-2">
                                                <Badge variant="outline">{getCategoryName(blog.categoryId)}</Badge>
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
                                                            <Link to={`/dashboard/blog/${blog.id}/edit`}>
                                                                <Edit className="w-4 h-4 me-2" />
                                                                تعديل
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() => {
                                                                setBlogToDelete(blog.id);
                                                                setDeleteDialogOpen(true);
                                                            }}
                                                        >
                                                            <Trash2 className="w-4 h-4 me-2" />
                                                            حذف
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Desktop Table View */}
                    <div className={`hidden md:block ${viewMode === 'grid' ? 'hidden' : ''}`}>
                        <Card>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="text-start">العنوان</TableHead>
                                            <TableHead className="text-start">الكاتب</TableHead>
                                            <TableHead className="text-start">الفئة</TableHead>
                                            <TableHead className="text-start">الحالة</TableHead>

                                            <TableHead className="text-start">التاريخ</TableHead>
                                            <TableHead className="w-12"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredBlogs.map((blog) => (
                                            <TableRow key={blog.id}>
                                                <TableCell className="font-medium text-start">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
                                                            {blog.featuredImage ? (
                                                                <img
                                                                    src={blog.featuredImage.startsWith('http') ? blog.featuredImage : `${import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net'}${blog.featuredImage}`}
                                                                    alt={blog.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full">
                                                                    <FileText className="w-5 h-5 text-muted-foreground" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">{blog.title}</div>
                                                            <div className="text-sm text-muted-foreground line-clamp-1">
                                                                {blog.shortDescription}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-start">{blog.author}</TableCell>
                                                <TableCell className="text-start">
                                                    <Badge variant="outline">{getCategoryName(blog.categoryId)}</Badge>
                                                </TableCell>
                                                <TableCell className="text-start">
                                                    <Badge variant={blog.isPublished ? 'default' : 'secondary'}>
                                                        {blog.isPublished ? 'منشور' : 'مسودة'}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="text-sm text-muted-foreground text-start">
                                                    {formatDate(blog.createdDate)}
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
                                                                <Link to={`/dashboard/blog/${blog.id}/edit`}>
                                                                    <Edit className="w-4 h-4 me-2" />
                                                                    تعديل
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                className="text-destructive"
                                                                onClick={() => {
                                                                    setBlogToDelete(blog.id);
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
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}

            {/* Delete Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            سيتم حذف المقال نهائياً ولا يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            حذف
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
