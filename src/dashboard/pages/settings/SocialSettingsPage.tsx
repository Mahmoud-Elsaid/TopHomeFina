import { useState, useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Textarea } from '@/dashboard/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/dashboard/components/ui/tabs';
import { footerApi } from '@/dashboard/services/footerApi';
import { FooterDto } from '@/dashboard/types/settings';
import { toast } from 'sonner';
import {
    Loader2,
    Plus,
    Trash2,
    Save,
    Upload,
    LayoutTemplate,
    Building2,
    LifeBuoy,
    Phone,
    Info,
    RefreshCw
} from 'lucide-react';

export function SocialSettingsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FooterDto>({
        defaultValues: {
            companyName: '',
            description: '',
            contact: { address: '', phone: '', email: '' },
            aboutUs: { title: '', description: '', mission: '', vision: '', values: [] },
            companyLinks: [],
            supportLinks: []
        }
    });

    const { fields: companyLinkFields, append: appendCompanyLink, remove: removeCompanyLink } = useFieldArray({
        control,
        name: "companyLinks"
    });

    const { fields: supportLinkFields, append: appendSupportLink, remove: removeSupportLink } = useFieldArray({
        control,
        name: "supportLinks"
    });

    const [aboutUsValues, setAboutUsValues] = useState<string[]>([]);

    const loadSettings = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await footerApi.getFooter();
            if (data) {
                reset(data);
                if (data.logoUrl) {
                    setLogoPreview(data.logoUrl);
                }
                if (data.aboutUs?.values) {
                    setAboutUsValues(data.aboutUs.values);
                }
            }
        } catch (error) {
            // 404 is expected if no settings exist yet
            if (error instanceof Error && (
                error.message.includes('404') ||
                error.message.includes('Not Found') ||
                error.message.includes('settings not found')
            )) {
                // Just keep default values and don't log as error
                return;
            }
            console.error('Failed to load settings:', error);
        } finally {
            setIsLoading(false);
        }
    }, [reset]);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    const onSubmit = async (data: FooterDto) => {
        try {
            setIsSaving(true);
            if (data.aboutUs) {
                data.aboutUs.values = aboutUsValues;
            }

            const fileInput = document.getElementById('logo-upload') as HTMLInputElement;
            const file = fileInput?.files?.[0];

            await footerApi.createOrUpdateFooter(data, file);
            toast.success('تم حفظ التغييرات بنجاح');
        } catch (error) {
            toast.error('فشل حفظ التغييرات');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const addValue = () => setAboutUsValues([...aboutUsValues, '']);
    const updateValue = (index: number, val: string) => {
        const newValues = [...aboutUsValues];
        newValues[index] = val;
        setAboutUsValues(newValues);
    };
    const removeValue = (index: number) => {
        const newValues = aboutUsValues.filter((_, i) => i !== index);
        setAboutUsValues(newValues);
    };

    if (isLoading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="w-[95%] mx-auto py-6">
            <Card className="shadow-sm border-border/50">
                <CardHeader className="pb-4 border-b">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <LayoutTemplate className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">إعدادات الفوتر</CardTitle>
                            <CardDescription className="mt-1">
                                قم بتعديل محتوى تذييل الصفحة أدناه. سيتم تحديث التغييرات في الوقت الفعلي.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <Tabs defaultValue="basic" className="w-full">
                            <TabsList className="grid w-full grid-cols-5 bg-muted/50 p-1">
                                <TabsTrigger value="basic" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <LayoutTemplate className="w-4 h-4" />
                                    <span>عام</span>
                                </TabsTrigger>
                                <TabsTrigger value="company" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Building2 className="w-4 h-4" />
                                    <span>الشركة</span>
                                </TabsTrigger>
                                <TabsTrigger value="support" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <LifeBuoy className="w-4 h-4" />
                                    <span>الدعم</span>
                                </TabsTrigger>
                                <TabsTrigger value="contact" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Phone className="w-4 h-4" />
                                    <span>تواصل معنا</span>
                                </TabsTrigger>
                                <TabsTrigger value="about" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <Info className="w-4 h-4" />
                                    <span>من نحن</span>
                                </TabsTrigger>
                            </TabsList>

                            {/* Basic Tab */}
                            <TabsContent value="basic" className="mt-6 space-y-6 animate-in fade-in-50">
                                <div className="grid gap-6">
                                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                                        <div className="space-y-3">
                                            <Label>الشعار</Label>
                                            <div className="relative w-32 h-32 border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group">
                                                {logoPreview ? (
                                                    <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-2" />
                                                ) : (
                                                    <div className="text-center p-2 text-muted-foreground/60 group-hover:text-primary transition-colors">
                                                        <Upload className="w-8 h-8 mx-auto mb-2" />
                                                        <span className="text-xs font-medium">رفع شعار</span>
                                                    </div>
                                                )}
                                                <input
                                                    id="logo-upload"
                                                    type="file"
                                                    accept="image/*"
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                    onChange={handleLogoChange}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-4 w-full">
                                            <div className="space-y-2">
                                                <Label>اسم الشركة</Label>
                                                <Input {...register('companyName', { required: 'اسم الشركة مطلوب' })} placeholder="TopHome" className="h-10" />
                                                {errors.companyName && <p className="text-sm text-destructive">{errors.companyName.message}</p>}
                                            </div>

                                            <div className="space-y-2">
                                                <Label>وصف مختصر</Label>
                                                <Textarea
                                                    {...register('description')}
                                                    placeholder="وصف قصير يظهر في الفوتر..."
                                                    className="resize-none min-h-[100px]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            {/* Company Links Tab */}
                            <TabsContent value="company" className="mt-6 animate-in fade-in-50">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-medium">روابط الشركة</h3>
                                            <p className="text-sm text-muted-foreground">قم بإدارة الروابط التي تظهر تحت قسم الشركة</p>
                                        </div>
                                        <Button type="button" variant="outline" size="sm" onClick={() => appendCompanyLink({ title: '', url: '', order: 0 })}>
                                            <Plus className="h-4 w-4 me-2" /> إضافة رابط
                                        </Button>
                                    </div>

                                    <div className="space-y-3">
                                        {companyLinkFields.map((field, index) => (
                                            <div key={field.id} className="group flex gap-3 items-start bg-card border rounded-lg p-3 hover:shadow-sm transition-all duration-200">
                                                <div className="grid gap-3 flex-1 sm:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">العنوان</Label>
                                                        <Input {...register(`companyLinks.${index}.title` as const)} placeholder="مثال: من نحن" className="h-9" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">الرابط</Label>
                                                        <Input {...register(`companyLinks.${index}.url` as const)} placeholder="/about" className="h-9 font-mono text-xs" dir="ltr" />
                                                    </div>
                                                </div>
                                                <div className="w-20 space-y-1">
                                                    <Label className="text-xs text-muted-foreground">الترتيب</Label>
                                                    <Input type="number" {...register(`companyLinks.${index}.order` as const)} className="h-9" />
                                                </div>
                                                <Button type="button" variant="ghost" size="icon" className="mt-5 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => removeCompanyLink(index)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        {companyLinkFields.length === 0 && (
                                            <div className="text-center py-8 border-2 border-dashed rounded-lg bg-muted/10">
                                                <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
                                                    <Building2 className="w-6 h-6 text-muted-foreground" />
                                                </div>
                                                <p className="text-sm text-muted-foreground">لا توجد روابط مضافة بعد</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            {/* Support Links Tab */}
                            <TabsContent value="support" className="mt-6 animate-in fade-in-50">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-medium">روابط الدعم</h3>
                                            <p className="text-sm text-muted-foreground">قم بإدارة الروابط التي تظهر تحت قسم الدعم</p>
                                        </div>
                                        <Button type="button" variant="outline" size="sm" onClick={() => appendSupportLink({ title: '', url: '', order: 0 })}>
                                            <Plus className="h-4 w-4 me-2" /> إضافة رابط
                                        </Button>
                                    </div>

                                    <div className="space-y-3">
                                        {supportLinkFields.map((field, index) => (
                                            <div key={field.id} className="group flex gap-3 items-start bg-card border rounded-lg p-3 hover:shadow-sm transition-all duration-200">
                                                <div className="grid gap-3 flex-1 sm:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">العنوان</Label>
                                                        <Input {...register(`supportLinks.${index}.title` as const)} placeholder="مثال: سياسة الخصوصية" className="h-9" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">الرابط</Label>
                                                        <Input {...register(`supportLinks.${index}.url` as const)} placeholder="/privacy" className="h-9 font-mono text-xs" dir="ltr" />
                                                    </div>
                                                </div>
                                                <div className="w-20 space-y-1">
                                                    <Label className="text-xs text-muted-foreground">الترتيب</Label>
                                                    <Input type="number" {...register(`supportLinks.${index}.order` as const)} className="h-9" />
                                                </div>
                                                <Button type="button" variant="ghost" size="icon" className="mt-5 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => removeSupportLink(index)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        {supportLinkFields.length === 0 && (
                                            <div className="text-center py-8 border-2 border-dashed rounded-lg bg-muted/10">
                                                <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
                                                    <LifeBuoy className="w-6 h-6 text-muted-foreground" />
                                                </div>
                                                <p className="text-sm text-muted-foreground">لا توجد روابط مضافة بعد</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            {/* Contact Tab */}
                            <TabsContent value="contact" className="mt-6 space-y-6 animate-in fade-in-50 px-1">
                                <div className="grid gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-base">العنوان</Label>
                                        <Input {...register('contact.address')} placeholder="123 شارع الرئيسي، المدينة، الدولة" className="h-11" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-base">رقم الهاتف</Label>
                                        <Input {...register('contact.phone')} placeholder="+20 123 456 7890" dir="ltr" className="h-11 text-left" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-base">البريد الإلكتروني</Label>
                                        <Input {...register('contact.email')} type="email" placeholder="contact@company.com" dir="ltr" className="h-11 text-left" />
                                    </div>
                                </div>
                            </TabsContent>

                            {/* About Tab */}
                            <TabsContent value="about" className="mt-6 space-y-6 animate-in fade-in-50">
                                <div className="grid gap-6">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label>العنوان</Label>
                                            <Input {...register('aboutUs.title')} placeholder="من نحن" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>الوصف</Label>
                                            <Input {...register('aboutUs.description')} placeholder="نبذة مختصرة..." />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>الرؤية (Vision)</Label>
                                        <Textarea {...register('aboutUs.vision')} placeholder="رؤيتنا هي..." className="min-h-[80px]" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>الرسالة (Mission)</Label>
                                        <Textarea {...register('aboutUs.mission')} placeholder="رسالتنا هي..." className="min-h-[80px]" />
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <div className="flex items-center justify-between">
                                            <Label>القيم (Values)</Label>
                                            <Button type="button" variant="outline" size="sm" onClick={addValue}>
                                                <Plus className="h-3 w-3 me-1" /> إضافة قيمة
                                            </Button>
                                        </div>
                                        <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                                            {aboutUsValues.map((val, index) => (
                                                <div key={index} className="flex gap-2">
                                                    <Input
                                                        value={val}
                                                        onChange={(e) => updateValue(index, e.target.value)}
                                                        placeholder={`قيمة ${index + 1}`}
                                                    />
                                                    <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeValue(index)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <div className="flex items-center justify-end gap-3 pt-6 border-t mt-6">
                                <Button type="button" variant="outline" onClick={() => loadSettings()} disabled={isLoading || isSaving}>
                                    <RefreshCw className={`w-4 h-4 me-2 ${isLoading ? 'animate-spin' : ''}`} />
                                    إعادة تعيين النموذج
                                </Button>
                                <Button type="submit" disabled={isSaving} className="gradient-primary min-w-[140px]">
                                    {isSaving ? (
                                        <Loader2 className="me-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="me-2 h-4 w-4" />
                                    )}
                                    حفظ التغييرات
                                </Button>
                            </div>
                        </Tabs>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
