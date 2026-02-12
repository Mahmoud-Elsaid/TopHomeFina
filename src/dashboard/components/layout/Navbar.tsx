import { useState } from 'react';
import { useTheme } from '@/dashboard/contexts/ThemeContext';
import { cn } from '@/dashboard/lib/utils';
import {
  Moon,
  Sun,
  Globe,
  Menu,
} from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/dashboard/components/ui/avatar';
import { useSettings } from '@/dashboard/contexts/SettingsContext';
import { useAuth } from '@/dashboard/contexts/AuthContext';

export function Navbar() {
  const { theme, toggleMode, toggleDirection } = useTheme();
  const { user } = useAuth();

  const openMobileSidebar = () => {
    document.getElementById('mobile-sidebar-toggle')?.click();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/95 backdrop-blur border-b border-border">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={openMobileSidebar}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDirection}
            className="relative"
            title={theme.direction === 'rtl' ? 'Switch to English' : 'التبديل للعربية'}
          >
            <Globe className="w-5 h-5" />
            <span className="absolute -top-1 -end-1 text-[10px] font-bold bg-primary text-primary-foreground rounded px-1">
              {theme.direction === 'rtl' ? 'ع' : 'En'}
            </span>
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMode}
            className="relative overflow-hidden"
            title={theme.mode === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            <Sun
              className={cn(
                'w-5 h-5 transition-all duration-300',
                theme.mode === 'dark'
                  ? 'rotate-0 scale-100'
                  : 'rotate-90 scale-0 absolute'
              )}
            />
            <Moon
              className={cn(
                'w-5 h-5 transition-all duration-300',
                theme.mode === 'dark'
                  ? 'rotate-90 scale-0 absolute'
                  : 'rotate-0 scale-100'
              )}
            />
          </Button>

          {/* User Info (Dynamic) */}
          <div className="flex items-center gap-2 px-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm uppercase">
                {user?.userName?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="hidden lg:flex flex-col items-start">
              <span className="text-sm font-medium">{user?.displayName || user?.userName || 'المستخدم'}</span>
              <span className="text-xs text-muted-foreground">{user?.roles?.join(', ') || 'Guest'}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
