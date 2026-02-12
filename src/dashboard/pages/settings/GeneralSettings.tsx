import { useSettings } from '@/dashboard/contexts/SettingsContext';
import { useTheme } from '@/dashboard/contexts/ThemeContext';
import { Save, Moon, Sun, Globe, Type, Maximize } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Label } from '@/dashboard/components/ui/label';
import { Input } from '@/dashboard/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
import { Switch } from '@/dashboard/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/dashboard/components/ui/select';
import { toast } from '@/dashboard/hooks/use-toast';

export function GeneralSettings() {
  const { general, updateGeneral } = useSettings();
  const { theme, setTheme, toggleMode, toggleDirection, resetTheme } = useTheme();

  const handleSave = () => {
    toast({ title: 'تم الحفظ', description: 'تم حفظ الإعدادات بنجاح' });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">الإعدادات العامة</h1>
          <p className="text-muted-foreground">إعدادات التطبيق والمظهر</p>
        </div>
        <Button onClick={handleSave} className="gradient-primary">
          <Save className="w-4 h-4 me-2" />
          حفظ التغييرات
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>معلومات التطبيق</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>اسم التطبيق</Label>
              <Input value={general.appName} onChange={(e) => updateGeneral({ appName: e.target.value })} className="mt-1.5" />
            </div>
            <div>
              <Label>الشعار</Label>
              <Input value={general.tagline} onChange={(e) => updateGeneral({ tagline: e.target.value })} className="mt-1.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {theme.mode === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              المظهر
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>الوضع الليلي</Label>
                <p className="text-sm text-muted-foreground">تفعيل المظهر الداكن</p>
              </div>
              <Switch checked={theme.mode === 'dark'} onCheckedChange={toggleMode} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>اتجاه الواجهة</Label>
                <p className="text-sm text-muted-foreground">{theme.direction === 'rtl' ? 'من اليمين لليسار' : 'من اليسار لليمين'}</p>
              </div>
              <Button variant="outline" size="sm" onClick={toggleDirection}>
                <Globe className="w-4 h-4 me-2" />
                {theme.direction === 'rtl' ? 'EN' : 'ع'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الإعدادات الإقليمية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>العملة الافتراضية</Label>
              <Select value={general.defaultCurrency} onValueChange={(v) => updateGeneral({ defaultCurrency: v })}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ج.م">جنيه مصري</SelectItem>
                  <SelectItem value="$">دولار أمريكي</SelectItem>
                  <SelectItem value="SAR">ريال سعودي</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>تنسيق التاريخ</Label>
              <Select value={general.dateFormat} onValueChange={(v) => updateGeneral({ dateFormat: v })}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>حجم الخط</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={theme.fontSize} onValueChange={(v: 'small' | 'medium' | 'large') => setTheme({ fontSize: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="small">صغير</SelectItem>
                <SelectItem value="medium">متوسط</SelectItem>
                <SelectItem value="large">كبير</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
