import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/dashboard/contexts/AuthContext';
import { LogIn, Loader2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { toast } from '@/dashboard/hooks/use-toast';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال البريد الإلكتروني وكلمة المرور',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);

      // Check for dashboard access rights immediately after login
      // We need to fetch the user again or rely on what login set, 
      // but since login is async and updates state, we might need a small delay or 
      // better yet, check the token directly here if possible, or just trust the redirect logic might kick in?
      // Actually, the user asked for an ALERT on failure. 
      // If login throws, it's a credentials error.
      // If login succeeds but they aren't admin/boss, they get redirected to login by DashboardLayout, 
      // but here we want to prevent them from even thinking they succeeded if they can't access.

      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      // Simple role check based on what we just saved
      const roles = user?.roles || [];
      const hasAccess = roles.includes('Admin') || roles.includes('Boss') || roles.some((r: string) => r.toLowerCase() === 'admin' || r.toLowerCase() === 'boss');

      if (!hasAccess) {
        // Logout immediately if they don't have access
        // We need to import logout from context, but we only destructured login.
        // Let's just throw an error to trigger the catch block
        throw new Error('ليس لديك صلاحية للوصول إلى لوحة التحكم');
      }

      toast({
        title: 'تم تسجيل الدخول',
        description: 'مرحباً بك في لوحة التحكم',
      });
      navigate('/dashboard');
    } catch (error) {
      // If it was our custom error, we should probably clean up
      if (error instanceof Error && error.message.includes('صلاحية')) {
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
      }

      toast({
        title: 'فشل تسجيل الدخول',
        description: error instanceof Error ? error.message : 'بيانات الدخول غير صحيحة',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl gradient-primary flex items-center justify-center shadow-lg mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground">قم بتسجيل الدخول للمتابعة</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>تسجيل الدخول</CardTitle>
            <CardDescription>أدخل بيانات حسابك للوصول للوحة التحكم</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="ps-10"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="ps-10 pe-10"
                    autoComplete="current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full gradient-primary" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 me-2 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4 me-2" />
                )}
                تسجيل الدخول
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-4">
          © 2024 لوحة التحكم. جميع الحقوق محفوظة.
        </p>
      </div>
    </div>
  );
}
