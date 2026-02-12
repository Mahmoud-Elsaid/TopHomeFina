import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  MoreHorizontal,
  Trash2,
  Shield,
  Key,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Loader2,
  Mail,
  Phone,
  Clock,
} from 'lucide-react';
import { adminApi } from '@/dashboard/services/adminApi';
import type { UserListDto, CreateUserDto, AppRole } from '@/dashboard/types/admin';
import { AVAILABLE_ROLES, ROLE_DESCRIPTIONS } from '@/dashboard/types/admin';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Badge } from '@/dashboard/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/dashboard/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/dashboard/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/dashboard/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/dashboard/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/dashboard/components/ui/alert-dialog';
import { Card, CardContent } from '@/dashboard/components/ui/card';
import { Avatar, AvatarFallback } from '@/dashboard/components/ui/avatar';
import { toast } from '@/dashboard/hooks/use-toast';
import { UserRolesDialog } from './UserRolesDialog';
import { UserPermissionsDialog } from './UserPermissionsDialog';

export function UsersPage() {
  const [users, setUsers] = useState<UserListDto[]>([]);
  // Filter out Moderator/Supervisor role
  const DISPLAY_ROLES = AVAILABLE_ROLES;
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [pagination, setPagination] = useState({
    pageIndex: 1,
    pageSize: 10,
    total: 0,
  });

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserListDto | null>(null);
  const [rolesDialogOpen, setRolesDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserListDto | null>(null);

  const [createForm, setCreateForm] = useState<CreateUserDto>({
    userName: '',
    email: '',
    displayName: '',
    phoneNumber: '',
    password: '',
    role: 'User',
  });
  const [isCreating, setIsCreating] = useState(false);

  // Fetch role counts
  const fetchRoleCounts = useCallback(async () => {
    const counts: Record<string, number> = {};

    // Fetch counts for each role in parallel
    await Promise.all(
      DISPLAY_ROLES.map(async (role) => {
        try {
          const response = await adminApi.getUsersByRole(role);
          counts[role] = response.length;
        } catch (error) {
          console.error(`Failed to fetch count for ${role}`, error);
          counts[role] = 0;
        }
      })
    );

    setRoleCounts(counts);
  }, []);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      if (roleFilter === 'all') {
        const response = await adminApi.getAllUsers({
          pageIndex: pagination.pageIndex,
          pageSize: pagination.pageSize,
          searchTerm: search || undefined,
        });
        setUsers(response.items || response.data || []);
        setPagination((prev) => ({ ...prev, total: response.count }));
        setTotalUsersCount(response.count);
      } else {
        const response = await adminApi.getUsersByRole(roleFilter);
        // Apply search filter client-side for role-based list since API returns all
        let filtered = response;
        if (search) {
          const searchLower = search.toLowerCase();
          filtered = response.filter(u =>
            u.userName.toLowerCase().includes(searchLower) ||
            u.email.toLowerCase().includes(searchLower) ||
            u.displayName.toLowerCase().includes(searchLower)
          );
        }
        setUsers(filtered);
        setPagination((prev) => ({ ...prev, total: filtered.length }));
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في تحميل المستخدمين',
        variant: 'destructive',
      });
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.pageIndex, pagination.pageSize, roleFilter, search]);

  useEffect(() => {
    fetchUsers();
    fetchRoleCounts();
  }, [fetchUsers, fetchRoleCounts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (pagination.pageIndex === 1) {
        fetchUsers();
      } else {
        setPagination((prev) => ({ ...prev, pageIndex: 1 }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Filter logic is now handled in fetchUsers
  const filteredUsers = users;

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  // Create user
  const handleCreateUser = async () => {
    if (!createForm.userName || !createForm.email || !createForm.password) {
      toast({
        title: 'خطأ',
        description: 'يرجى ملء جميع الحقول المطلوبة',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);
    try {
      await adminApi.createUser(createForm);
      toast({
        title: 'تم الإنشاء',
        description: 'تم إنشاء المستخدم بنجاح',
      });
      setCreateDialogOpen(false);
      setCreateForm({
        userName: '',
        displayName: '',
        email: '',
        phoneNumber: '',
        password: '',
        role: 'User',
      });
      fetchUsers();
      fetchRoleCounts(); // Refresh counts
    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'فشل في إنشاء المستخدم',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  // Delete user
  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      await adminApi.deleteUser(userToDelete.id);
      toast({
        title: 'تم الحذف',
        description: 'تم حذف المستخدم بنجاح',
      });
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchUsers();
      fetchRoleCounts(); // Refresh counts
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في حذف المستخدم',
        variant: 'destructive',
      });
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    const roleKey = role as AppRole;
    const desc = ROLE_DESCRIPTIONS[roleKey];
    if (desc?.color === 'primary') return 'default';
    if (desc?.color === 'info') return 'secondary';
    if (desc?.color === 'warning') return 'outline';
    return 'outline';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            إدارة المستخدمين
          </h1>
          <p className="text-muted-foreground">
            عرض وإدارة جميع المستخدمين ({roleFilter === 'all' ? totalUsersCount : roleCounts[roleFilter] || 0} مستخدم)
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="gradient-primary">
          <UserPlus className="w-4 h-4 me-2" />
          إضافة مستخدم جديد
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* All Users Card */}
        <Card
          className={`card-hover cursor-pointer ${roleFilter === 'all' ? 'ring-2 ring-primary' : ''}`}
          onClick={() => setRoleFilter('all')}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">الكل</p>
                <p className="text-2xl font-bold">
                  {totalUsersCount}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {DISPLAY_ROLES.map((role) => {
          const desc = ROLE_DESCRIPTIONS[role as AppRole];
          const isSelected = roleFilter === role;

          return (
            <Card
              key={role}
              className={`card-hover cursor-pointer ${isSelected ? `ring-2 ring-${desc.color}` : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{desc.label}</p>
                    <p className="text-2xl font-bold">{roleCounts[role] || 0}</p>
                  </div>
                  <div className={`p-2 rounded-lg bg-${desc.color}/10`}>
                    <Shield className={`w-5 h-5 text-${desc.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters & Tabs */}
      <Card className="shadow-sm border-none bg-muted/30">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Role Tabs */}
            <div className="flex flex-wrap items-center gap-2 p-1 bg-background rounded-lg border w-full md:w-auto">
              <Button
                variant={roleFilter === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setRoleFilter('all')}
              >
                الكل
              </Button>
              {DISPLAY_ROLES.map((role) => (
                <Button
                  key={role}
                  variant={roleFilter === role ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setRoleFilter(role)}
                >
                  {ROLE_DESCRIPTIONS[role].label}
                </Button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث بالاسم، البريد، أو رقم الهاتف..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-10 bg-background"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-md border-none overflow-hidden bg-transparent sm:bg-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-20 space-y-3 bg-card rounded-lg">
              <Users className="w-12 h-12 mx-auto text-muted-foreground/50" />
              <h3 className="text-lg font-semibold">لم يتم العثور على نتائج</h3>
              <p className="text-muted-foreground">جرب تغيير معايير البحث أو الفلترة</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-card rounded-lg border">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="text-start font-bold">المستخدم</TableHead>
                      <TableHead className="text-start font-bold">البريد الإلكتروني</TableHead>
                      <TableHead className="text-start font-bold">رقم الهاتف</TableHead>
                      <TableHead className="text-start font-bold">الأدوار</TableHead>
                      <TableHead className="text-start font-bold">آخر نشاط</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="text-start">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border-2 border-primary/10">
                              <AvatarFallback className="bg-primary/5 text-primary font-bold text-xs">
                                {getInitials(user.displayName || user.userName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm leading-tight">{user.displayName}</span>
                              <span className="text-xs text-muted-foreground leading-tight">@{user.userName}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-start text-sm">{user.email}</TableCell>
                        <TableCell className="text-start text-sm">{user.phoneNumber || '—'}</TableCell>
                        <TableCell className="text-start">
                          <div className="flex flex-wrap gap-1">
                            {user.roles.map((role) => (
                              <Badge key={role} variant={getRoleBadgeVariant(role)} className="px-1.5 py-0 text-[10px] uppercase">
                                {ROLE_DESCRIPTIONS[role as AppRole]?.label || role}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-start">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            {user.lastActiveSince || 'غير متاح'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuLabel className="text-xs">الإجراءات المتاحة</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => { setSelectedUser(user); setRolesDialogOpen(true); }}>
                                <Shield className="w-4 h-4 me-2 text-muted-foreground" /> إدارة الأدوار
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedUser(user); setPermissionsDialogOpen(true); }}>
                                <Key className="w-4 h-4 me-2 text-muted-foreground" /> إدارة الصلاحيات
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => { setUserToDelete(user); setDeleteDialogOpen(true); }}>
                                <Trash2 className="w-4 h-4 me-2" /> حذف المستخدم
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-4">
                {users.map((user) => (
                  <Card key={user.id} className="bg-card shadow-sm border">
                    <CardContent className="p-4">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12 border-2 border-primary/10">
                            <AvatarFallback className="bg-primary/5 text-primary font-bold">
                              {getInitials(user.displayName || user.userName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold">{user.displayName}</h3>
                            <p className="text-sm text-muted-foreground">@{user.userName}</p>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="-me-2">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setSelectedUser(user); setRolesDialogOpen(true); }}>
                              <Shield className="w-4 h-4 me-2 text-muted-foreground" /> إدارة الأدوار
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedUser(user); setPermissionsDialogOpen(true); }}>
                              <Key className="w-4 h-4 me-2 text-muted-foreground" /> إدارة الصلاحيات
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => { setUserToDelete(user); setDeleteDialogOpen(true); }}>
                              <Trash2 className="w-4 h-4 me-2" /> حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Details */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span>{user.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span>{user.phoneNumber || 'غير محدد'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>{user.lastActiveSince || 'غير متاح'}</span>
                        </div>
                      </div>

                      {/* Roles */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {user.roles.map((role) => (
                          <Badge key={role} variant={getRoleBadgeVariant(role)} className="font-normal">
                            {ROLE_DESCRIPTIONS[role as AppRole]?.label || role}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 border-t mt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">عرض</span>
            <Select
              value={pagination.pageSize.toString()}
              onValueChange={(v) => setPagination((prev) => ({ ...prev, pageSize: Number(v), pageIndex: 1 }))}
            >
              <SelectTrigger className="w-20 h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[10, 25, 50].map((size) => (
                  <SelectItem key={size} value={size.toString()}>{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground whitespace-nowrap">من إجمالي {pagination.total} سجل</span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination((prev) => ({ ...prev, pageIndex: Math.max(1, prev.pageIndex - 1) }))}
                disabled={pagination.pageIndex === 1}
                className="h-8 px-2"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-xs font-medium">صفحة {pagination.pageIndex} من {totalPages}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex + 1 }))}
                disabled={pagination.pageIndex >= totalPages}
                className="h-8 px-2"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Dialogs */}
      {createDialogOpen && (
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>إضافة مستخدم جديد</DialogTitle>
              <DialogDescription>املأ البيانات أدناه لإنشاء حساب عضو جديد في النظام.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="displayName">الاسم الكامل</Label>
                <Input
                  id="displayName"
                  placeholder="مثال: أحمد محمد"
                  value={createForm.displayName}
                  onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="userName">اسم المستخدم</Label>
                  <Input
                    id="userName"
                    placeholder="ahmed123"
                    value={createForm.userName}
                    onChange={(e) => setCreateForm({ ...createForm, userName: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phoneNumber">رقم الهاتف</Label>
                  <Input
                    id="phoneNumber"
                    placeholder="010..."
                    value={createForm.phoneNumber}
                    onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label>الدور</Label>
                <Select
                  value={createForm.role}
                  onValueChange={(v) => setCreateForm({ ...createForm, role: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الدور" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISPLAY_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_DESCRIPTIONS[role as AppRole]?.label || role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setCreateDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleCreateUser} disabled={isCreating}>
                {isCreating && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                تأكيد الإضافة
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيؤدي هذا الإجراء إلى حذف حساب المستخدم "{userToDelete?.displayName}" نهائياً من النظام.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive hover:bg-destructive/90">حذف نهائي</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {selectedUser && (
        <>
          <UserRolesDialog open={rolesDialogOpen} onOpenChange={setRolesDialogOpen} user={selectedUser} onUpdate={fetchUsers} />
          <UserPermissionsDialog open={permissionsDialogOpen} onOpenChange={setPermissionsDialogOpen} user={selectedUser} onUpdate={fetchUsers} />
        </>
      )}
    </div>
  );
}