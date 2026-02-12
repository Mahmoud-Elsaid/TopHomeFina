import { useState, useEffect } from 'react';
import { adminApi } from '@/dashboard/services/adminApi';
import type { UserListDto, AppRole } from '@/dashboard/types/admin';
import { AVAILABLE_ROLES, ROLE_DESCRIPTIONS } from '@/dashboard/types/admin';
import { Shield, Loader2, Check, X } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Badge } from '@/dashboard/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/dashboard/components/ui/dialog';
import { toast } from '@/dashboard/hooks/use-toast';

interface UserRolesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserListDto;
  onUpdate: () => void;
}

export function UserRolesDialog({ open, onOpenChange, user, onUpdate }: UserRolesDialogProps) {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRoles = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const response = await adminApi.getUserRoles(user.id);
        setUserRoles(response.roles);
      } catch (error) {
        toast({
          title: 'خطأ',
          description: 'فشل في تحميل أدوار المستخدم',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (open && user) {
      fetchUserRoles();
    }
  }, [open, user]);

  const handleToggleRole = async (roleName: string) => {
    setUpdatingRole(roleName);
    try {
      const isCurrentlyAssigned = userRoles.some(
        (r) => r.toLowerCase() === roleName.toLowerCase()
      );

      if (isCurrentlyAssigned) {
        await adminApi.removeUserRole(user.id, roleName);
        setUserRoles((prev) => prev.filter((r) => r.toLowerCase() !== roleName.toLowerCase()));
        toast({
          title: 'تم الإزالة',
          description: `تم إزالة دور "${ROLE_DESCRIPTIONS[roleName as AppRole]?.label || roleName}" من ${user.displayName}`,
        });
      } else {
        await adminApi.addUserRole(user.id, roleName);
        setUserRoles((prev) => [...prev, roleName]);
        toast({
          title: 'تم الإضافة',
          description: `تم إضافة دور "${ROLE_DESCRIPTIONS[roleName as AppRole]?.label || roleName}" إلى ${user.displayName}`,
        });
      }
      onUpdate();
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في تحديث الدور',
        variant: 'destructive',
      });
    } finally {
      setUpdatingRole(null);
    }
  };

  const hasRole = (roleName: string) => {
    return userRoles.some((r) => r.toLowerCase() === roleName.toLowerCase());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            إدارة أدوار المستخدم
          </DialogTitle>
          <DialogDescription>
            إدارة أدوار {user.displayName} (@{user.userName})
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-3">
              {AVAILABLE_ROLES.map((role) => {
                const isAssigned = hasRole(role);
                const isUpdating = updatingRole === role;
                const desc = ROLE_DESCRIPTIONS[role];

                return (
                  <div
                    key={role}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${isAssigned
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-border hover:border-primary/30'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${isAssigned ? 'bg-primary text-primary-foreground' : 'bg-muted'
                          }`}
                      >
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium">{desc.label}</p>
                        <p className="text-sm text-muted-foreground">{desc.description}</p>
                      </div>
                    </div>
                    <Button
                      variant={isAssigned ? 'destructive' : 'default'}
                      size="sm"
                      onClick={() => handleToggleRole(role)}
                      disabled={isUpdating}
                    >
                      {isUpdating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isAssigned ? (
                        <>
                          <X className="w-4 h-4 me-1" />
                          إزالة
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 me-1" />
                          إضافة
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex flex-wrap gap-1">
            <span className="text-sm text-muted-foreground me-2">الأدوار الحالية:</span>
            {userRoles.length > 0 ? (
              userRoles.map((role) => (
                <Badge key={role} variant="secondary">
                  {ROLE_DESCRIPTIONS[role as AppRole]?.label || role}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">لا توجد أدوار</span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
