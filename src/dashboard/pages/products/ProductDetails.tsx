import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { SeoPreview } from '@/dashboard/components/seo/SeoPreview';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProductBySlug, useSoftDeleteProduct } from '@/dashboard/hooks/queries/useProducts';
import { useReviews } from '@/dashboard/hooks/queries/useReviews';
import { Product } from '@/dashboard/types/product';
import { Button } from '@/dashboard/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';
import { Separator } from '@/dashboard/components/ui/separator';
import {
    ArrowRight,
    Edit,
    Trash2,
    Package,
    Calendar,
    Box,
    Palette,
    Maximize,
    Weight,
    Layers,
    Globe,
    Tag,
    Share2,
    CheckCircle2,
    XCircle,
    Star,
    MessageSquare,
} from 'lucide-react';
import { toast } from '@/dashboard/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/dashboard/components/ui/tabs';
import { Review } from '@/dashboard/types/review';
import { Avatar, AvatarFallback, AvatarImage } from '@/dashboard/components/ui/avatar';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/dashboard/components/ui/alert-dialog';

export function ProductDetails() {
    const { slugWithId } = useParams();
    const navigate = useNavigate();

    // Extract ID from the slugWithId (format: "product-slug-123")
    const extractIdFromSlug = (slug: string): number | null => {
        const lastDashIndex = slug.lastIndexOf('-');
        if (lastDashIndex === -1) return null;
        const idPart = slug.substring(lastDashIndex + 1);
        const id = parseInt(idPart, 10);
        return isNaN(id) ? null : id;
    };

    const productId = slugWithId ? extractIdFromSlug(slugWithId) : null;

    // Hooks for data fetching - always use slugWithId since that's what the API expects
    const { data: product, isLoading } = useProductBySlug(slugWithId || '', !!slugWithId);

    // Fetch reviews only if product is loaded
    const { data: reviews = [], isLoading: reviewsLoading } = useReviews(product?.id.toString(), !!product?.id);

    // Delete mutation
    const deleteMutation = useSoftDeleteProduct();

    const [activeImage, setActiveImage] = useState<string>('');
    const [isDeleting, setIsDeleting] = useState(false);

    // Set active image when product loads
    useEffect(() => {
        if (product) {
            setActiveImage(product.images.find(img => img.isPrimary)?.url || product.images[0]?.url || '');
        }
    }, [product]);

    // No redirect needed - we're already using the correct slug-id format

    const handleDelete = async () => {
        if (!product) return;

        try {
            setIsDeleting(true);
            await deleteMutation.mutateAsync(product.id);
            toast({
                title: 'تم الحذف',
                description: 'تم حذف المنتج بنجاح',
            });
            navigate('/dashboard/products');
        } catch (error) {
            toast({
                title: 'خطأ',
                description: 'فشل في حذف المنتج',
                variant: 'destructive',
            });
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Package className="w-16 h-16 text-muted-foreground" />
                <h2 className="text-2xl font-semibold">المنتج غير موجود</h2>
                <Button onClick={() => navigate('/dashboard/products')}>العودة للمنتجات</Button>
            </div>
        );
    }

    const discountPercentage = product.currentPrice < product.originalPrice
        ? Math.round(((product.originalPrice - product.currentPrice) / product.originalPrice) * 100)
        : 0;

    return (
        <div className="container py-6 space-y-8 animate-fade-up">
            <Helmet>
                <title>{product.seoTitle || product.name} | TopHome</title>
                <meta name="description" content={product.seoDescription || product.description?.slice(0, 160) || ''} />
                <link rel="canonical" href={product.canonicalUrl || window.location.href} />

                {/* Open Graph / Facebook */}
                <meta property="og:type" content="product" />
                <meta property="og:title" content={product.seoTitle || product.name} />
                <meta property="og:description" content={product.seoDescription || product.description?.slice(0, 160) || ''} />
                <meta property="og:image" content={activeImage} />
                <meta property="og:url" content={product.canonicalUrl || window.location.href} />

                {/* Twitter */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={product.seoTitle || product.name} />
                <meta name="twitter:description" content={product.seoDescription || product.description?.slice(0, 160) || ''} />
                <meta name="twitter:image" content={activeImage} />

                {product.metaKeywords && <meta name="keywords" content={product.metaKeywords} />}
                {!product.isIndexed && <meta name="robots" content="noindex" />}
            </Helmet>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate('/dashboard/products')}
                    >
                        <ArrowRight className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">{product.name}</h1>
                        <div className="flex items-center gap-2 text-muted-foreground mt-1">
                            <Badge variant="outline" className="font-normal">
                                {product.categoryName || 'بدون فئة'}
                            </Badge>
                            <span>•</span>
                            <span className="text-sm">
                                تم الإضافة: {new Date(product.createdAt || '').toLocaleDateString('ar-EG')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="outline" asChild>
                        <Link to={`/dashboard/products/${product.slug}-${product.id}/edit`}>
                            <Edit className="w-4 h-4 me-2" />
                            تعديل
                        </Link>
                    </Button>

                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">
                                <Trash2 className="w-4 h-4 me-2" />
                                حذف
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>هل أنت متأكد من حذف المنتج؟</AlertDialogTitle>
                                <AlertDialogDescription>
                                    سيتم نقل المنتج إلى سلة المحذوفات ويمكن استعادته لاحقاً.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    {isDeleting ? 'جاري الحذف...' : 'حذف'}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Images Gallery */}
                <div className="space-y-4">
                    <div className="aspect-square rounded-xl overflow-hidden border bg-muted/20 relative group">
                        {product.images.some(img => img.url) ? (
                            <img
                                src={activeImage}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <Package className="w-16 h-16" />
                            </div>
                        )}
                        {discountPercentage > 0 && (
                            <Badge className="absolute top-4 right-4 bg-red-500 hover:bg-red-600">
                                خصم {discountPercentage}%
                            </Badge>
                        )}
                    </div>
                    {product.images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {product.images.map((img) => (
                                <button
                                    key={img.id}
                                    onClick={() => setActiveImage(img.url)}
                                    className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${activeImage === img.url
                                        ? 'border-primary ring-2 ring-primary/20'
                                        : 'border-transparent opacity-70 hover:opacity-100'
                                        }`}
                                >
                                    <img
                                        src={img.url}
                                        alt={img.altText || product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main Info */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Price and Stock */}
                    <Card>
                        <CardHeader className="pb-4">
                            <CardTitle>تفاصيل السعر والمخزون</CardTitle>
                        </CardHeader>
                        <CardContent className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <span className="text-sm text-muted-foreground">السعر الحالي</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold font-mono text-primary">
                                        {product.currentPrice.toLocaleString()} {product.currency}
                                    </span>
                                    {product.originalPrice > product.currentPrice && (
                                        <span className="text-sm text-muted-foreground line-through decoration-red-500/50">
                                            {product.originalPrice.toLocaleString()} {product.currency}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <span className="text-sm text-muted-foreground">حالة المخزون</span>
                                <div className="flex items-center gap-2">
                                    {product.stockQuantity > 0 ? (
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-red-500" />
                                    )}
                                    <span className={`font-medium ${product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {product.stockQuantity > 0 ? 'متوفر' : 'نفد من المخزون'}
                                        <span className="text-muted-foreground text-sm font-normal ms-1">
                                            ({product.stockQuantity} قطعة)
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="details" className="w-full">
                        <TabsList className="w-full justify-start h-auto p-1 bg-muted/50 rounded-lg">
                            <TabsTrigger value="details" className="flex-1 sm:flex-none">التفاصيل والمواصفات</TabsTrigger>
                            <TabsTrigger value="features" className="flex-1 sm:flex-none">المميزات</TabsTrigger>
                            <TabsTrigger value="seo" className="flex-1 sm:flex-none">SEO</TabsTrigger>
                            <TabsTrigger value="reviews" className="flex-1 sm:flex-none">
                                المراجعات
                                <Badge variant="secondary" className="ms-2 h-5 px-1.5 min-w-[1.25rem]">
                                    {reviewsLoading ? '...' : reviews.length}
                                </Badge>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="details" className="mt-6 space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2">الوصف</h3>
                                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                                    {product.description}
                                </div>
                            </div>

                            <Separator />

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-primary">
                                        <Box className="w-4 h-4" />
                                        <h4 className="font-medium">الأبعاد والوزن</h4>
                                    </div>
                                    <dl className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">العرض:</dt>
                                            <dd className="font-medium">{product.width} {product.dimensionUnit}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">العمق:</dt>
                                            <dd className="font-medium">{product.depth} {product.dimensionUnit}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">الارتفاع:</dt>
                                            <dd className="font-medium">{product.height} {product.dimensionUnit}</dd>
                                        </div>
                                        <div className="flex justify-between pt-1 border-t">
                                            <dt className="text-muted-foreground">الوزن:</dt>
                                            <dd className="font-medium">{product.weight} {product.weightUnit}</dd>
                                        </div>
                                    </dl>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-primary">
                                        <Palette className="w-4 h-4" />
                                        <h4 className="font-medium">المواد والألوان</h4>
                                    </div>
                                    <dl className="space-y-2 text-sm">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">الخامة:</dt>
                                            <dd className="font-medium">{product.material}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">اللون:</dt>
                                            <dd className="flex items-center gap-2">
                                                <div
                                                    className="w-4 h-4 rounded-full border shadow-sm"
                                                    style={{ backgroundColor: product.color }}
                                                />
                                                <span className="font-medium" dir="ltr">{product.color}</span>
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-primary">
                                        <Layers className="w-4 h-4" />
                                        <h4 className="font-medium">معلومات الشحن</h4>
                                    </div>
                                    <dl className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">وقت التوصيل:</dt>
                                            <dd className="font-medium">{product.deliveryDays} {product.deliveryUnit}</dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="features" className="mt-6">
                            <div className="grid sm:grid-cols-2 gap-4">
                                {product.features?.map((feature, index) => (
                                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 transition-colors hover:bg-muted/60">
                                        <div className="mt-0.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                                        </div>
                                        <span className="text-sm leading-relaxed">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="seo" className="mt-6">
                            <SeoPreview
                                title={product.seoTitle || product.name}
                                description={product.seoDescription || product.description}
                                slug={product.slug || ''}
                                imageUrl={activeImage}
                            />

                            <div className="mt-6 grid gap-4 p-4 border rounded-xl bg-muted/20">
                                <div className="space-y-2">
                                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">الكلمات المفتاحية</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {product.metaKeywords?.split(',').map((keyword, i) => (
                                            <Badge key={i} variant="secondary" className="font-normal">
                                                {keyword.trim()}
                                            </Badge>
                                        )) || <span className="text-sm text-muted-foreground italic">لا توجد كلمات مفتاحية</span>}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">الرابط الأساسي (Canonical)</Label>
                                    <code className="block p-2 bg-muted rounded text-xs font-mono break-all">
                                        {product.canonicalUrl || window.location.href}
                                    </code>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="reviews" className="mt-6">
                            <div className="space-y-6">
                                {reviewsLoading ? (
                                    <div className="flex justify-center py-8">
                                        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                    </div>
                                ) : reviews.length > 0 ? (
                                    <div className="grid gap-4">
                                        {reviews.map((review) => (
                                            <Card key={review.id}>
                                                <CardContent className="p-4">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-start gap-3">
                                                            <Avatar className="w-10 h-10 border">
                                                                <AvatarFallback>{review.userName?.[0] || '?'}</AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-semibold text-sm">{review.userName || 'عميل'}</span>
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {review.reviewDate ? new Date(review.reviewDate).toLocaleDateString('ar-EG') : ''}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1 mb-2">
                                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                                        <Star
                                                                            key={i}
                                                                            className={`w-3.5 h-3.5 ${i < review.rating
                                                                                ? 'fill-amber-400 text-amber-400'
                                                                                : 'fill-muted text-muted'
                                                                                }`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                                <p className="text-sm text-foreground/80 leading-relaxed">
                                                                    {review.comment}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                                        <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                                        <p className="text-muted-foreground text-sm font-medium">لا توجد مراجعات لهذا المنتج بعد</p>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}

function Label({ className, children }: { className?: string, children: React.ReactNode }) {
    return <div className={className}>{children}</div>;
}
