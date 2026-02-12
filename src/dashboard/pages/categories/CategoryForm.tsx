import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  useCategory,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory
} from '@/dashboard/hooks/queries/useCategories';
import {
  FolderOpen,
  Upload,
  X,
  Save,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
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
import { toast } from '@/dashboard/hooks/use-toast';
import type { Category } from '@/dashboard/types/category.type';

export function CategoryForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const categoryId = Number(id);

  // Queries and Mutations
  const { data: categoryData, isLoading: isLoadingCategory } = useCategory(categoryId, isEdit);
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  // Form State
  const [categoryName, setCategoryName] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  // Initialize form when data is loaded
  useEffect(() => {
    if (categoryData) {
      setCategoryName(categoryData.categoryName || categoryData.name || '');

      const imageUrl = categoryData.categoryUrl?.startsWith('http')
        ? categoryData.categoryUrl
        : `${import.meta.env.VITE_IMAGE_BASE_URL}${categoryData.categoryUrl}`;
      setImagePreview(imageUrl);
    }
  }, [categoryData]);

  const removeImage = () => {
    setImageFile(null);
    // If editing, keep the old preview
    if (isEdit && categoryData) {
      const imageUrl = categoryData.categoryUrl?.startsWith('http')
        ? categoryData.categoryUrl
        : `${import.meta.env.VITE_IMAGE_BASE_URL}${categoryData.categoryUrl}`;
      setImagePreview(imageUrl);
    } else {
      setImagePreview('');
    }
  };

  // Handle image drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'خطأ',
          description: 'حجم الصورة يجب أن يكون أقل من 5 ميجابايت',
          variant: 'destructive',
        });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/webp': ['.webp'],
    },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
  });

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال اسم الفئة',
        variant: 'destructive',
      });
      return;
    }

    if (categoryName.trim().length < 2) {
      toast({
        title: 'خطأ',
        description: 'اسم الفئة يجب أن يكون حرفين على الأقل',
        variant: 'destructive',
      });
      return;
    }

    if (!isEdit && !imageFile) {
      toast({
        title: 'خطأ',
        description: 'يرجى اختيار صورة للفئة',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (isEdit && id) {
        // Update category
        const updatePayload = {
          categoryName: categoryName.trim(),
          ...(imageFile && { categoryUrl: imageFile }),
        };

        await updateCategoryMutation.mutateAsync({
          id: categoryId,
          data: updatePayload
        });

        toast({
          title: 'تم التحديث',
          description: 'تم تحديث الفئة بنجاح',
        });
      } else {
        // Create new category
        if (!imageFile) throw new Error('صورة الفئة مطلوبة');

        await createCategoryMutation.mutateAsync({
          categoryName: categoryName.trim(),
          categoryUrl: imageFile,
        });

        toast({
          title: 'تمت الإضافة',
          description: 'تم إضافة الفئة بنجاح',
        });
      }

      // Delay navigation
      setTimeout(() => {
        navigate('/dashboard/categories');
      }, 500);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('[ERROR] Failed to save category:', error);
      toast({
        title: 'خطأ',
        description: isEdit ? 'فشل في تحديث الفئة' : 'فشل في إضافة الفئة',
        variant: 'destructive',
      });
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!isEdit || !id) return;

    try {
      await deleteCategoryMutation.mutateAsync(categoryId);
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الفئة بنجاح',
      });
      navigate('/dashboard/categories');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في حذف الفئة',
        variant: 'destructive',
      });
    }
  };

  const isSubmitting = createCategoryMutation.isPending ||
    updateCategoryMutation.isPending ||
    deleteCategoryMutation.isPending;

  if (isLoadingCategory) {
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
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-up max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard/categories')}
          >
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? 'تعديل الفئة' : 'إضافة فئة جديدة'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'تعديل بيانات الفئة' : 'إضافة فئة جديدة للمنتجات'}
            </p>
          </div>
        </div>
      </div>

      {/* Category Image */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-primary" />
            صورة الفئة
          </CardTitle>
          <CardDescription>
            الصيغ المدعومة: JPG, JPEG, PNG, GIF, WebP • الحد الأقصى: 5MB • الحجم الموصى به: 800×800px
          </CardDescription>
        </CardHeader>
        <CardContent>
          {imagePreview ? (
            <div className="relative aspect-video max-w-sm mx-auto rounded-lg overflow-hidden bg-muted">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 end-2 flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => document.getElementById('change-image')?.click()}
                >
                  تغيير
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={removeImage}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <input
                id="change-image"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onDrop([file]);
                  }
                }}
              />
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
                }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-1">
                {isDragActive ? 'أفلت الصورة هنا...' : 'اسحب الصورة هنا'}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                أو انقر لاختيار صورة من جهازك
              </p>
              <Button type="button" variant="outline">
                اختيار صورة
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Information */}
      <Card>
        <CardHeader>
          <CardTitle>معلومات الفئة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="categoryName">
              اسم الفئة *
              <span className="text-muted-foreground text-xs me-2">
                ({categoryName.length}/100)
              </span>
            </Label>
            <Input
              id="categoryName"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value.slice(0, 100))}
              placeholder="أدخل اسم الفئة"
              className="mt-1.5"
              disabled={isSubmitting}
            />
          </div>

          {isEdit && categoryData && (
            <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t">
              <div>
                <Label className="text-muted-foreground text-sm">معرف الفئة</Label>
                <p className="font-medium text-foreground">#{categoryData.categoryId}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">تاريخ الإنشاء</Label>
                <p className="font-medium text-foreground">
                  {new Date().toLocaleDateString('ar-SA')}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-between">
        <div>
          {isEdit && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isSubmitting}
                >
                  <Trash2 className="w-4 h-4 me-2" />
                  حذف الفئة
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    سيتم حذف هذه الفئة نهائياً ولا يمكن التراجع عن هذا الإجراء.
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
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard/categories')}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="gradient-primary"
          >
            <Save className="w-4 h-4 me-2" />
            {isSubmitting ? 'جاري الحفظ...' : isEdit ? 'حفظ التغييرات' : 'إضافة الفئة'}
          </Button>
        </div>
      </div>
    </form>
  );
}
