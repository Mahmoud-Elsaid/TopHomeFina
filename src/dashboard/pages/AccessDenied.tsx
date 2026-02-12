import { Link } from 'react-router-dom';
import { ShieldX, Home, ArrowRight } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Card, CardContent } from '@/dashboard/components/ui/card';

export function AccessDenied() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
            <Card className="max-w-md w-full">
                <CardContent className="pt-8 pb-8 text-center space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                        <ShieldX className="w-10 h-10 text-destructive" />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-foreground">
                            غير مصرح بالوصول
                        </h1>
                        <p className="text-muted-foreground">
                            ليس لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.
                            <br />
                            تواصل مع المسؤول إذا كنت تعتقد أن هذا خطأ.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button asChild variant="outline">
                            <Link to="/">
                                <Home className="w-4 h-4 me-2" />
                                الصفحة الرئيسية
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link to="/login">
                                <ArrowRight className="w-4 h-4 me-2" />
                                تسجيل الدخول
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
