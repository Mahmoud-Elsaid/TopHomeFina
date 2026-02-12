import { useEffect, useState, useCallback } from 'react';
import { SeoPreview } from '@/dashboard/components/seo/SeoPreview';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { useProductBySlug, useCreateProduct, useUpdateProduct } from '@/dashboard/hooks/queries/useProducts';
import { useAllCategories } from '@/dashboard/hooks/queries/useCategories';
import {
  CURRENCY_OPTIONS,
  DELIVERY_UNIT_OPTIONS,
  WEIGHT_UNIT_OPTIONS,
  DIMENSION_UNIT_OPTIONS,
} from '@/dashboard/types';
import {
  Package,
  Upload,
  X,
  Plus,
  GripVertical,
  Trash2,
  Save,
  ArrowRight,
  Image as ImageIcon,
  Star,
  Eye,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Textarea } from '@/dashboard/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/dashboard/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';
import { Separator } from '@/dashboard/components/ui/separator';
import { toast } from '@/dashboard/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/dashboard/components/ui/dialog";

interface ImageFile {
  id: string;
  file?: File;
  url: string;
  isPrimary: boolean;
  altText?: string;
  title?: string;
}

export function ProductForm() {
  const navigate = useNavigate();
  const { slugWithId } = useParams();
  const isEdit = Boolean(slugWithId);

  // Extract ID from slugWithId for update operations
  const extractIdFromSlug = (slug: string): number | null => {
    const lastDashIndex = slug.lastIndexOf('-');
    if (lastDashIndex === -1) return null;
    const idPart = slug.substring(lastDashIndex + 1);
    const id = parseInt(idPart, 10);
    return isNaN(id) ? null : id;
  };

  const productId = slugWithId ? extractIdFromSlug(slugWithId) : null;

  // React Query hooks
  const { data: categories = [] } = useAllCategories();
  const { data: existingProduct } = useProductBySlug(slugWithId || '', isEdit);
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [originalPrice, setOriginalPrice] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [currency, setCurrency] = useState('EGP');
  const [stockQuantity, setStockQuantity] = useState(0);
  const [deliveryDays, setDeliveryDays] = useState(7);
  const [deliveryUnit, setDeliveryUnit] = useState('days');
  const [material, setMaterial] = useState('');
  const [color, setColor] = useState('#000000');
  const [weight, setWeight] = useState(0);
  const [weightUnit, setWeightUnit] = useState('kg');
  const [width, setWidth] = useState(0);
  const [depth, setDepth] = useState(0);
  const [height, setHeight] = useState(0);
  const [dimensionUnit, setDimensionUnit] = useState('cm');
  const [features, setFeatures] = useState<string[]>(['']);

  // SEO State
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [isIndexed, setIsIndexed] = useState<boolean>(true);

  const [images, setImages] = useState<ImageFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSeoPreview, setShowSeoPreview] = useState(false);

  // Initial data loading
  useEffect(() => {
    if (existingProduct && isEdit) {
      setName(existingProduct.name || '');
      setDescription(existingProduct.description || '');
      setCategoryId(String(existingProduct.categoryId || ''));
      setOriginalPrice(existingProduct.originalPrice || 0);
      setCurrentPrice(existingProduct.currentPrice || 0);
      setCurrency(existingProduct.currency || 'EGP');
      setStockQuantity(existingProduct.stockQuantity || 0);
      setDeliveryDays(existingProduct.deliveryDays || 7);
      setDeliveryUnit(existingProduct.deliveryUnit || 'days');
      setMaterial(existingProduct.material || '');
      setColor(existingProduct.color || '#000000');
      setWeight(existingProduct.weight || 0);
      setWeightUnit(existingProduct.weightUnit || 'kg');
      setWidth(existingProduct.width || 0);
      setDepth(existingProduct.depth || 0);
      setHeight(existingProduct.height || 0);
      setDimensionUnit(existingProduct.dimensionUnit || 'cm');
      setFeatures(existingProduct.features && existingProduct.features.length > 0 ? existingProduct.features : ['']);

      // SEO Data
      setSeoTitle(existingProduct.seoTitle || '');
      setSeoDescription(existingProduct.seoDescription || '');
      setSlug(existingProduct.slug || '');
      setMetaKeywords(existingProduct.metaKeywords || '');
      setCanonicalUrl(existingProduct.canonicalUrl || '');
      setIsIndexed(existingProduct.isIndexed ?? true);

      // Images
      if (existingProduct.images) {
        setImages(existingProduct.images.map((img) => ({
          id: img.id,
          url: img.url,
          isPrimary: img.isPrimary || false,
          altText: img.altText || '',
          title: img.title || ''
        })));
      }
    }
  }, [existingProduct, isEdit]);

  // Calculate discount percentage
  const discountPercentage = originalPrice > currentPrice
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  // Image upload handling
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newImages: ImageFile[] = acceptedFiles.map((file, index) => ({
      id: Date.now().toString() + index,
      file,
      url: URL.createObjectURL(file),
      isPrimary: images.length === 0 && index === 0,
      altText: '',
      title: '',
    }));

    if (images.length + newImages.length > 10) {
      toast({
        title: 'خطأ',
        description: 'الحد الأقصى 10 صور لكل منتج',
        variant: 'destructive',
      });
      return;
    }

    setImages((prev) => [...prev, ...newImages]);
  }, [images.length]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 10,
  });

  const removeImage = (id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0].isPrimary = true;
      }
      return filtered;
    });
  };

  const setPrimaryImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isPrimary: img.id === id,
      }))
    );
  };

  const updateImageAltText = (id: string, altText: string) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, altText } : img))
    );
  };

  const updateImageTitle = (id: string, title: string) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, title } : img))
    );
  };

  // Features handling
  const addFeature = () => {
    setFeatures((prev) => [...prev, '']);
  };

  const updateFeature = (index: number, value: string) => {
    setFeatures((prev) => prev.map((f, i) => (i === index ? value : f)));
  };

  const removeFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  };

  // Slug Generator
  useEffect(() => {
    if (!isEdit && name) {
      const slugValue = name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\u0621-\u064A0-9-]/g, '')
        .replace(/--+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');

      setSlug(slugValue);
    }
  }, [name, isEdit]);

  const generateCanonicalUrl = () => {
    if (!slug && !name) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال الرابط (Slug) أو اسم المنتج أولاً',
        variant: 'destructive'
      });
      return;
    }

    let currentSlug = slug;
    if (!currentSlug) {
      currentSlug = name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\u0621-\u064A0-9-]/g, '')
        .replace(/--+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    }

    const origin = window.location.origin;
    const url = `${origin}/products/${currentSlug}`;
    setCanonicalUrl(url);

    toast({
      title: 'تم',
      description: 'تم توليد الرابط الدائم بنجاح'
    });
  };

  const calculateSeoScore = () => {
    let score = 0;
    if (seoTitle.length >= 30 && seoTitle.length <= 60) score += 20;
    else if (seoTitle.length > 0) score += 10;

    if (seoDescription.length >= 100 && seoDescription.length <= 160) score += 20;
    else if (seoDescription.length > 0) score += 10;

    if (slug) score += 10;
    if (metaKeywords) score += 10;

    const imagesWithAlt = images.filter(img => img.altText).length;
    if (images.length > 0) {
      if (imagesWithAlt === images.length) score += 20;
      else if (imagesWithAlt > 0) score += 10;
    } else {
      score += 20;
    }

    if (canonicalUrl) score += 10;
    if (isIndexed) score += 10;

    return Math.min(100, score);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال اسم المنتج', variant: 'destructive', });
      return;
    }

    if (!categoryId) {
      toast({ title: 'خطأ', description: 'يرجى اختيار قسم للمنتج', variant: 'destructive', });
      return;
    }

    setIsSubmitting(true);

    try {
      const productData = {
        name,
        description,
        categoryId: Number(categoryId),
        originalPrice,
        currentPrice,
        currency,
        stockQuantity,
        deliveryDays,
        deliveryUnit,
        material,
        color,
        weight,
        weightUnit,
        width,
        depth,
        height,
        dimensionUnit,
        features: features.filter((f) => f.trim()),
        imageFiles: images.filter((img) => img.file).map((img) => img.file!),
        seoTitle,
        seoDescription,
        slug,
        metaKeywords,
        canonicalUrl,
        isIndexed,
      };

      if (isEdit) {
        await updateProductMutation.mutateAsync({
          id: productId!,
          product: productData,
          categoryId: Number(categoryId),
        });
        toast({ title: 'تم التحديث', description: 'تم تحديث المنتج بنجاح' });
      } else {
        await createProductMutation.mutateAsync({
          product: productData,
          categoryId: Number(categoryId),
        });
        toast({ title: 'تم الإضافة', description: 'تم إضافة المنتج بنجاح' });
      }

      navigate('/dashboard/products');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ أثناء حفظ المنتج';
      toast({ title: 'خطأ', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/dashboard/products')}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'تعديل بيانات المنتج الحالي' : 'إضافة منتج جديد للمتجر'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard/products')}>
            إلغاء
          </Button>
          <Button type="submit" disabled={isSubmitting} className="gradient-primary">
            <Save className="w-4 h-4 me-2" />
            {isSubmitting ? 'جار الحفظ...' : isEdit ? 'حفظ التعديلات' : 'حفظ المنتج'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                البيانات الأساسية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">اسم المنتج *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخل اسم المنتج"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="description">وصف المنتج</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="أدخل وصف المنتج بالتفصيل"
                  rows={4}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="category">القسم *</Label>
                <Select value={String(categoryId)} onValueChange={setCategoryId}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="اختر القسم" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>التسعير</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="originalPrice">السعر الأصلي</Label>
                  <Input
                    id="originalPrice"
                    type="number"
                    min={0}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="currentPrice">السعر الحالي</Label>
                  <Input
                    id="currentPrice"
                    type="number"
                    min={0}
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="currency">العملة</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>المخزون والشحن</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="stockQuantity">الكمية المتوفرة</Label>
                  <Input
                    id="stockQuantity"
                    type="number"
                    min={0}
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryDays">مدة التوصيل</Label>
                  <Input
                    id="deliveryDays"
                    type="number"
                    min={1}
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryUnit">وحدة الزمن</Label>
                  <Select value={deliveryUnit} onValueChange={setDeliveryUnit}>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELIVERY_UNIT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>المواصفات الإضافية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="material">الخامة</Label>
                  <Input
                    id="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="color">اللون</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-14 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="weight">الوزن</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      id="weight"
                      type="number"
                      min={0}
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="flex-1"
                    />
                    <Select value={weightUnit} onValueChange={setWeightUnit}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WEIGHT_UNIT_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>وحدة الأبعاد</Label>
                  <Select value={dimensionUnit} onValueChange={setDimensionUnit}>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIMENSION_UNIT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="width">العرض ({dimensionUnit})</Label>
                  <Input
                    id="width"
                    type="number"
                    min={0}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="depth">العمق ({dimensionUnit})</Label>
                  <Input
                    id="depth"
                    type="number"
                    min={0}
                    value={depth}
                    onChange={(e) => setDepth(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="height">الارتفاع ({dimensionUnit})</Label>
                  <Input
                    id="height"
                    type="number"
                    min={0}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>المميزات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    placeholder="أدخل ميزة إضافية"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFeature(index)}
                    disabled={features.length === 1}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addFeature} className="w-full">
                <Plus className="w-4 h-4 me-2" />
                إضافة ميزة
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary" />
                  تحسين محركات البحث (SEO)
                </CardTitle>
              </div>
              <Button type="button" onClick={() => setShowSeoPreview(true)}>
                معاينة نتيجة SEO
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-lg flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  تحسين هذه النسبة يساعد في ظهور منتجك في نتائج البحث.
                </div>
                <Badge variant={calculateSeoScore() >= 80 ? 'default' : 'secondary'}>
                  SEO Score: {calculateSeoScore()}%
                </Badge>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-sm font-medium">بيانات محركات البحث</h4>

                <div>
                  <Label htmlFor="slug">رابط المنتج (Slug) *</Label>
                  <Input
                    id="slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="product-name-slug"
                    className="mt-1.5 font-mono text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    الرابط الذي يظهر في المتصفح. يفضل أن يكون باللغة الإنجليزية وبدون مسافات.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <Label htmlFor="seoTitle">عنوان SEO</Label>
                    <span className={`text-[10px] ${seoTitle.length > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {seoTitle.length}/60 حرف
                    </span>
                  </div>
                  <Input
                    id="seoTitle"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="العنوان الذي يظهر في نتائج البحث"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <Label htmlFor="seoDescription">وصف SEO</Label>
                    <span className={`text-[10px] ${(seoDescription.length < 120 || seoDescription.length > 160) ? 'text-orange-500' : 'text-muted-foreground'}`}>
                      {seoDescription.length}/160 حرف
                    </span>
                  </div>
                  <Textarea
                    id="seoDescription"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="الوصف الذي يظهر تحت العنوان في نتائج البحث"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="metaKeywords">الكلمات المفتاحية (Keywords)</Label>
                  <Input
                    id="metaKeywords"
                    value={metaKeywords}
                    onChange={(e) => setMetaKeywords(e.target.value)}
                    placeholder="كلمة1، كلمة2، كلمة3..."
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="canonicalUrl">الرابط المرجعي (Canonical URL)</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      id="canonicalUrl"
                      value={canonicalUrl}
                      onChange={(e) => setCanonicalUrl(e.target.value)}
                      placeholder="https://tophome.com/products/..."
                    />
                    <Button type="button" variant="outline" size="sm" onClick={generateCanonicalUrl}>
                      توليد
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isIndexed"
                    checked={isIndexed}
                    onChange={(e) => setIsIndexed(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 accent-primary"
                  />
                  <Label htmlFor="isIndexed" className="cursor-pointer text-sm">
                    السماح لمحركات البحث بفهرسة هذا المنتج (Index)
                  </Label>
                </div>
              </div>

              <Dialog open={showSeoPreview} onOpenChange={setShowSeoPreview}>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>معاينة SEO</DialogTitle>
                  </DialogHeader>
                  <SeoPreview
                    title={seoTitle || name}
                    description={seoDescription || description?.slice(0, 160) || ''}
                    slug={slug}
                    imageUrl={images.find(img => img.isPrimary)?.url || images[0]?.url}
                    categoryName={categories.find(c => String(c.id) === String(categoryId))?.name}
                    mainKeyword={name}
                    onChange={(field, value) => {
                      if (field === 'seoTitle') setSeoTitle(value);
                      if (field === 'seoDescription') setSeoDescription(value);
                      if (field === 'slug') setSlug(value);
                    }}
                    readOnly={false}
                  />
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                صور المنتج
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
                  }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  {isDragActive ? 'أفلت الصورة هنا...' : 'اضغط هنا أو اسحب الصور للإضافة'}
                </p>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {images.map((image) => (
                    <div key={image.id} className="flex flex-col gap-1">
                      <div className="relative aspect-square rounded-lg overflow-hidden group">
                        <img
                          src={image.url}
                          alt="Product"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            onClick={() => setPrimaryImage(image.id)}
                            disabled={image.isPrimary}
                          >
                            <Star className={`w-4 h-4 ${image.isPrimary ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => removeImage(image.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        {image.isPrimary && (
                          <Badge className="absolute top-2 start-2 bg-primary">الرئيسية</Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1 mt-1">
                        <Input
                          placeholder="Alt"
                          value={image.altText || ''}
                          onChange={(e) => updateImageAltText(image.id, e.target.value)}
                          className="text-xs h-8"
                        />
                        <Input
                          placeholder="Title"
                          value={image.title || ''}
                          onChange={(e) => updateImageTitle(image.id, e.target.value)}
                          className="text-xs h-8"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
