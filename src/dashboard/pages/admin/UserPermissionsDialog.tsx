import { useState, useEffect } from 'react';
import { adminApi } from '@/dashboard/services/adminApi';
import type { UserListDto } from '@/dashboard/types/admin';
import { AVAILABLE_PERMISSIONS, PERMISSION_CATEGORIES } from '@/dashboard/types/admin';
import { Key, Loader2, Save, Check } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Badge } from '@/dashboard/components/ui/badge';
import { Checkbox } from '@/dashboard/components/ui/checkbox';
import { ScrollArea } from '@/dashboard/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/dashboard/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/dashboard/components/ui/accordion';
import { toast } from '@/dashboard/hooks/use-toast';

interface UserPermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserListDto;
  onUpdate: () => void;
}

export function UserPermissionsDialog({
  open,
  onOpenChange,
  user,
  onUpdate,
}: UserPermissionsDialogProps) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchUserPermissions = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const response = await adminApi.getUserPermissions(user.id);
        setSelectedPermissions(response.permissions);
      } catch (error) {
        toast({
          title: 'خطأ',
          description: 'فشل في تحميل صلاحيات المستخدم',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (open && user) {
      fetchUserPermissions();
    }
  }, [open, user]);

  const handlePermissionToggle = (permission: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission]
    );
  };

  const handleCategoryToggle = (category: keyof typeof AVAILABLE_PERMISSIONS) => {
    const categoryPermissions = AVAILABLE_PERMISSIONS[category] as readonly string[];
    const allSelected = categoryPermissions.every((p) => selectedPermissions.includes(p));

    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((p) => !categoryPermissions.includes(p)));
    } else {
      setSelectedPermissions((prev) => [
        ...prev,
        ...categoryPermissions.filter((p) => !prev.includes(p)),
      ]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await adminApi.updatePermissions({
        userId: user.id,
        permissions: selectedPermissions,
      });
      toast({
        title: 'تم الحفظ',
        description: 'تم تحديث صلاحيات المستخدم بنجاح',
      });
      onUpdate();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في تحديث الصلاحيات',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryStats = (category: keyof typeof AVAILABLE_PERMISSIONS) => {
    const categoryPermissions = AVAILABLE_PERMISSIONS[category] as readonly string[];
    const selected = categoryPermissions.filter((p) => selectedPermissions.includes(p)).length;
    return { selected, total: categoryPermissions.length };
  };

  const formatPermissionName = (permission: string) => {
    return permission
      .split(/[:.]/) // Split by colon or dot
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1)) // Capitalize first letter
      .join(' → ') // Join with arrow
      .replace(/-/g, ' '); // Replace hyphens with spaces
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            إدارة صلاحيات المستخدم
          </DialogTitle>
          <DialogDescription>
            إدارة صلاحيات {user.displayName} (@{user.userName})
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh] pe-4">
            <Accordion type="multiple" defaultValue={['users', 'products', 'categories', 'blogs', 'system']}>
              {PERMISSION_CATEGORIES.map((category) => {
                const permissions = AVAILABLE_PERMISSIONS[
                  category.key as keyof typeof AVAILABLE_PERMISSIONS
                ] as readonly string[];
                const stats = getCategoryStats(category.key as keyof typeof AVAILABLE_PERMISSIONS);
                const allSelected = stats.selected === stats.total;
                const someSelected = stats.selected > 0 && stats.selected < stats.total;

                return (
                  <AccordionItem key={category.key} value={category.key}>
                    <AccordionTrigger className="hover:no-underline py-2">
                      <div className="flex items-center justify-between w-full pe-4">
                        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={allSelected}
                            // @ts-expect-error - indeterminate is valid prop for Radix UI checkbox but might not be in types
                            indeterminate={someSelected}
                            onCheckedChange={() =>
                              handleCategoryToggle(
                                category.key as keyof typeof AVAILABLE_PERMISSIONS
                              )
                            }
                          />
                          <span className="font-medium">{category.label}</span>
                        </div>
                        <Badge variant="secondary">
                          {stats.selected}/{stats.total}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="grid gap-2 ps-8 pt-2">
                        {permissions.map((permission) => {
                          const isSelected = selectedPermissions.includes(permission);
                          return (
                            <div
                              key={permission}
                              className={`flex items-center gap-3 p-2 rounded-md transition-colors cursor-pointer ${isSelected ? 'bg-primary/5' : 'hover:bg-muted'
                                }`}
                              onClick={() => handlePermissionToggle(permission)}
                            >
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handlePermissionToggle(permission)}
                              />
                              <span className="text-sm">{formatPermissionName(permission)}</span>
                              {isSelected && <Check className="w-4 h-4 text-primary ms-auto" />}
                            </div>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </ScrollArea>
        )}

        <DialogFooter className="border-t pt-4">
          <div className="flex items-center justify-between w-full">
            <span className="text-sm text-muted-foreground">
              {selectedPermissions.length} صلاحية محددة
            </span>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                إلغاء
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="w-4 h-4 me-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 me-2" />
                )}
                حفظ التغييرات
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
