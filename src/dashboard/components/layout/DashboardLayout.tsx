import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/dashboard/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { useTheme } from '@/dashboard/contexts/ThemeContext';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export function DashboardLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { canAccessDashboard, isLoading } = useAuth();
  const navigate = useNavigate();

  const { theme } = useTheme();

  useEffect(() => {
    if (!isLoading && !canAccessDashboard()) {
      navigate('/login');
    }
  }, [isLoading, canAccessDashboard, navigate]);

  useEffect(() => {
    // Apply theme mode
    document.documentElement.classList.toggle('dark', theme.mode === 'dark');

    // Apply direction
    document.documentElement.dir = theme.direction;
    document.documentElement.lang = theme.direction === 'rtl' ? 'ar' : 'en';

    // Apply font size
    const fontSizes = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };
    document.documentElement.style.fontSize = fontSizes[theme.fontSize];
  }, [theme]);

  // Note: Data fetching is now handled automatically by React Query hooks in components

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!canAccessDashboard()) return null;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:ps-64 transition-all duration-300">
        <Navbar />
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}