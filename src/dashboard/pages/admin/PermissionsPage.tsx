import { useState, useEffect } from 'react';
import { adminApi } from '@/dashboard/services/adminApi';
import { Key, Loader2, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';
import { ScrollArea } from '@/dashboard/components/ui/scroll-area';
import { toast } from '@/dashboard/hooks/use-toast';

export function PermissionsPage() {
    const [permissions, setPermissions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchPermissions();
    }, []);

    const fetchPermissions = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getAllPermissions();
            // Ensure we have an array, handling potential API response variations
            const perms = Array.isArray(response) ? response : response.permissions || [];
            setPermissions(perms);
        } catch (error) {
            toast({
                title: 'خطأ',
                description: 'فشل في تحميل قائمة الصلاحيات',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Group permissions by resource (first part of the string, e.g., "user" from "user:read")
    const groupedPermissions = permissions.reduce((acc, perm) => {
        const resource = perm.split(':')[0] || 'other';
        if (!acc[resource]) acc[resource] = [];
        acc[resource].push(perm);
        return acc;
    }, {} as Record<string, string[]>);

    return (
        <div className="space-y-6 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <Key className="w-7 h-7 text-primary" />
                        صلاحيات النظام
                    </h1>
                    <p className="text-muted-foreground">
                        عرض جميع الصلاحيات المعرفة في النظام
                    </p>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-1">
                    {permissions.length} صلاحية
                </Badge>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                </div>
            ) : permissions.length === 0 ? (
                <div className="text-center py-20 space-y-3">
                    <ShieldAlert className="w-12 h-12 mx-auto text-muted-foreground/50" />
                    <h3 className="text-lg font-semibold">لا توجد صلاحيات</h3>
                    <p className="text-muted-foreground">لم يتم العثور على أي صلاحيات معرفة في النظام</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(groupedPermissions).map(([resource, perms]) => (
                        <Card key={resource} className="card-hover">
                            <CardHeader className="pb-3">
                                <CardTitle className="capitalize flex items-center justify-between">
                                    {resource}
                                    <Badge variant="secondary" className="text-xs">
                                        {perms.length}
                                    </Badge>
                                </CardTitle>
                                <CardDescription>صلاحيات قسم {resource}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[150px] pr-4">
                                    <div className="flex flex-wrap gap-2">
                                        {perms.map((perm) => (
                                            <Badge key={perm} variant="outline" className="font-mono text-xs">
                                                {perm}
                                            </Badge>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
