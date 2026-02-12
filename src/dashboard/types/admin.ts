// ==================== User Types ====================
export interface User {
  id: string;
  userName: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  lastActive?: string;
  lastActiveSince?: string;
  roles: string[];
  permissions?: string[];
  emailConfirmed?: boolean;
}

export interface UserListDto {
  id: string;
  userName: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  lastActive?: string;
  lastActiveSince?: string;
  roles: string[];
}

export interface UserDetailsDto {
  id: string;
  userName: string;
  email: string;
  displayName: string;
  emailConfirmed: boolean;
  roles: string[];
}

export interface CreateUserDto {
  userName: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  password: string;
  role?: string;
}

export interface UpdateUserDto {
  email: string;
  displayName: string;
}

// ==================== Role Types ====================
export type AppRole = 'Admin' | 'User' | 'Boss';

export const AVAILABLE_ROLES: AppRole[] = ['Admin', 'User', 'Boss'];

export interface RoleInfo {
  id: string;
  name: string;
  normalizedName: string;
}

export interface RolesResponse {
  userId: string;
  roles: string[];
}

export interface AssignUserRolesRequest {
  userId: string;
  roleName: string;
}

export interface AssignRoleResponse {
  message: string;
  userId: string;
  roleName: string;
}

// ==================== Permission Types ====================
export const AVAILABLE_PERMISSIONS = {
  users: [
    'user:read',
    'user:create',
    'user:update',
    'user:delete',
  ],
  products: [
    'product:read',
    'product:create',
    'product:update',
    'product:delete',
  ],
  categories: [
    'category:read',
    'category:create',
    'category:update',
    'category:delete',
  ],
  blogs: [
    'blog:read',
    'blog:create',
    'blog:update',
    'blog:delete',
  ],
  system: [
    'admin-permissions:read',
    'admin-permissions:update',
  ],
} as const;

export const PERMISSION_CATEGORIES = [
  { key: 'users', label: 'إدارة المستخدمين', labelEn: 'User Management', color: 'primary' },
  { key: 'products', label: 'إدارة المنتجات', labelEn: 'Product Management', color: 'info' },
  { key: 'categories', label: 'إدارة التصنيفات', labelEn: 'Category Management', color: 'warning' },
  { key: 'blogs', label: 'إدارة المدونة', labelEn: 'Blog Management', color: 'muted' },
  { key: 'system', label: 'إدارة النظام', labelEn: 'System Management', color: 'destructive' },
] as const;

export interface UpdatePermissionsRequest {
  userId: string;
  permissions: string[];
}

export interface UpdatePermissionsResponse {
  message: string;
  userId: string;
  userName: string;
  wasPromotedToAdmin: boolean;
  currentPermissions: string[];
  newPermissionsAdded: string[];
  permissionsRemoved: string[];
  assignedAt: string;
}

export interface UserPermissionsResponse {
  userId: string;
  userName: string;
  email: string;
  roles: string[];
  permissions: string[];
}

// ==================== Pagination Types ====================
export interface PaginationResponse<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data?: T[];
  items?: T[];
}

export interface UserSpec {
  pageIndex: number;
  pageSize: number;
  searchTerm?: string;
}

// ==================== Auth Types ====================
export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  messeage: string; // Note: API has typo "messeage"
  data: {
    userName: string;
    email: string;
    token: string;
  };
}

export interface StoredUser {
  userName: string;
  email: string;
  token: string;
  roles: string[];
}

// ==================== API Error ====================
export interface ApiError {
  message?: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}

// ==================== Role Descriptions ====================
export const ROLE_DESCRIPTIONS: Record<AppRole, { label: string; description: string; color: string }> = {
  Boss: {
    label: 'مدير أعلى',
    description: 'وصول كامل لجميع ميزات النظام',
    color: 'primary',
  },
  Admin: {
    label: 'مدير',
    description: 'إدارة المستخدمين والأدوار والصلاحيات',
    color: 'info',
  },
  User: {
    label: 'مستخدم',
    description: 'صلاحيات المستخدم الأساسية',
    color: 'muted',
  },
};
