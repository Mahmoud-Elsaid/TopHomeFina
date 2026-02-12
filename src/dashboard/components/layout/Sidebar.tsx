import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/dashboard/lib/utils';
import { useAuth } from '@/dashboard/contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  FileText,
  Settings,
  Palette,
  LogOut,
  ChevronDown,
  Plus,
  List,
  Star,
  MessageSquare,
  Users,
  Bell,
  Globe,
  Phone,
  X,
  Shield,
  Key,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { ScrollArea } from '@/dashboard/components/ui/scroll-area';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/dashboard/components/ui/collapsible';

interface NavChild {
  title: string;
  href: string;
  icon: React.ElementType;
  permission?: string;
}

interface NavItem {
  title: string;
  icon: React.ElementType;
  href?: string;
  permission?: string;
  children?: NavChild[];
}

const navItems: NavItem[] = [
  {
    title: 'لوحة التحكم',
    icon: LayoutDashboard,
    href: '/dashboard',
    // No permission required - visible to all dashboard users
  },
  {
    title: 'المنتجات',
    icon: Package,
    children: [
      { title: 'جميع المنتجات', href: '/dashboard/products', icon: List, permission: 'product:read' },
      { title: 'إضافة منتج جديد', href: '/dashboard/products/new', icon: Plus, permission: 'product:create' },
      { title: 'التقييمات', href: '/dashboard/products/reviews', icon: Star, permission: 'product:read' },
    ],
  },
  {
    title: 'الفئات',
    icon: FolderOpen,
    children: [
      { title: 'جميع الفئات', href: '/dashboard/categories', icon: List, permission: 'category:read' },
      { title: 'إضافة فئة جديدة', href: '/dashboard/categories/new', icon: Plus, permission: 'category:create' },
    ],
  },
  {
    title: 'إدارة النظام',
    icon: Shield,
    children: [
      { title: 'المستخدمين', href: '/dashboard/admin/users', icon: Users, permission: 'user:read' },
      { title: 'الصلاحيات', href: '/dashboard/admin/permissions', icon: Key, permission: 'admin-permissions:read' },
    ],
  },
  {
    title: 'المدونة',
    icon: FileText,
    children: [
      { title: 'جميع المقالات', href: '/dashboard/blog', icon: List, permission: 'blog:read' },
      { title: 'إضافة مقال جديد', href: '/dashboard/blog/new', icon: Plus, permission: 'blog:create' },
      { title: 'التعليقات', href: '/dashboard/blog/comments', icon: MessageSquare, permission: 'blog:read' },
    ],
  },
  {
    title: 'الإعدادات',
    icon: Settings,
    children: [
      { title: 'الإعدادات العامة', href: '/dashboard/settings/general', icon: Settings, permission: 'admin-permissions:read' },
      { title: 'وسائل التواصل', href: '/dashboard/settings/social', icon: Globe, permission: 'admin-permissions:read' },
    ],
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, isAuthenticated, hasPermission, hasRole } = useAuth();
  const [openItems, setOpenItems] = useState<string[]>(['المنتجات', 'الفئات', 'إدارة النظام']);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Check if user has permission for a nav item
  const canAccess = (permission?: string): boolean => {
    // Boss role has full access
    if (hasRole('Boss')) return true;
    // If no permission required, allow access
    if (!permission) return true;
    // Check specific permission
    return hasPermission(permission);
  };

  // Filter children to only show those with permission
  const getAccessibleChildren = (children: NavChild[]): NavChild[] => {
    return children.filter(child => canAccess(child.permission));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleItem = (title: string) => {
    setOpenItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    if (href === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sidebar-foreground text-lg">لوحة التحكم</h1>
            <p className="text-xs text-sidebar-foreground/60">إدارة المتجر</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden text-sidebar-foreground"
          onClick={() => setIsMobileOpen(false)}
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item) => {
            if (item.children) {
              // Filter children by permission
              const accessibleChildren = getAccessibleChildren(item.children);

              // Don't render section if no accessible children
              if (accessibleChildren.length === 0) return null;

              return (
                <Collapsible
                  key={item.title}
                  open={openItems.includes(item.title)}
                  onOpenChange={() => toggleItem(item.title)}
                >
                  <CollapsibleTrigger asChild>
                    <button
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        openItems.includes(item.title) && 'bg-sidebar-accent text-sidebar-accent-foreground'
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <item.icon className="w-5 h-5" />
                        {item.title}
                      </span>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 transition-transform duration-200',
                          openItems.includes(item.title) && 'rotate-180'
                        )}
                      />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-1 space-y-1 ps-4">
                    {accessibleChildren.map((child) => (
                      <NavLink
                        key={child.href}
                        to={child.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                            isActive
                              ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                              : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          )
                        }
                      >
                        <child.icon className="w-4 h-4" />
                        {child.title}
                      </NavLink>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              );
            }

            return (
              <NavLink
                key={item.href}
                to={item.href!}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.title}
              </NavLink>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-3 space-y-1">
        <Link
          to="/"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <ExternalLink className="w-5 h-5" />
          الذهاب للموقع
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-40 hidden w-64 bg-sidebar border-e border-sidebar-border lg:block',
          className
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-50 w-64 bg-sidebar border-e border-sidebar-border lg:hidden transition-transform duration-300',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Toggle Button - exposed for Navbar */}
      <button
        id="mobile-sidebar-toggle"
        className="hidden"
        onClick={() => setIsMobileOpen(true)}
      />
    </>
  );
}

// Export function to open mobile sidebar
export const openMobileSidebar = () => {
  document.getElementById('mobile-sidebar-toggle')?.click();
};
