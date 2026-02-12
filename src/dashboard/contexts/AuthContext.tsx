import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/dashboard/services/adminApi';
import type { User, StoredUser } from '@/dashboard/types/admin';
import { parseJwt, getRolesFromToken } from '@/lib/jwt';

interface AuthContextType {
  user: User | null;
  storedUser: StoredUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  canAccessDashboard: () => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [storedUser, setStoredUser] = useState<StoredUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // Extract user ID from JWT token
  function getUserIdFromToken(token: string): string {
    const decoded = parseJwt(token);
    if (!decoded) return '';
    // Common claim types for user ID
    return decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
      decoded['sub'] ||
      decoded['nameid'] ||
      decoded['id'] ||
      '';
  }

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = adminApi.getUser();
      if (stored) {
        setStoredUser(stored);
        const roles = getRolesFromToken(stored.token);
        const userId = getUserIdFromToken(stored.token);

        // Fetch user's permissions from API (using my-permissions endpoint)
        let permissions: string[] = [];
        if (roles.includes('Admin') || roles.includes('Boss')) {
          try {
            const permResponse = await adminApi.getMyPermissions();
            permissions = permResponse.permissions || [];
          } catch (err) {
            console.error('Failed to fetch permissions:', err);
          }
        }

        setUser({
          id: userId,
          userName: stored.userName,
          email: stored.email,
          displayName: stored.userName,
          roles: roles,
          permissions: permissions,
        });
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    // Listen for auth changes from other parts of the app
    const handleAuthChange = () => {
      console.log('Auth change event received, reloading user...');
      loadUser();
    };

    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, [loadUser]);

  const login = async (email: string, password: string) => {
    const response = await adminApi.login({ email, password });

    const roles = getRolesFromToken(response.data.token);
    const userId = getUserIdFromToken(response.data.token);

    console.log('[Auth] Login successful:', { userId, roles });

    // Fetch user's permissions from API (using my-permissions endpoint that doesn't require special permission)
    let permissions: string[] = [];
    if (roles.includes('Admin') || roles.includes('Boss')) {
      try {
        console.log('[Auth] Fetching my permissions');
        const permResponse = await adminApi.getMyPermissions();
        console.log('[Auth] Permissions response:', permResponse);
        permissions = permResponse.permissions || [];
        console.log('[Auth] User permissions:', permissions);
      } catch (err) {
        console.error('[Auth] Failed to fetch permissions:', err);
      }
    }

    // Update stored user with roles for persistence
    const storedWithRoles: StoredUser = {
      userName: response.data.userName,
      email: response.data.email,
      token: response.data.token,
      roles: roles
    };
    localStorage.setItem('user', JSON.stringify(storedWithRoles));
    setStoredUser(storedWithRoles);

    setUser({
      id: userId,
      userName: response.data.userName,
      email: response.data.email,
      displayName: response.data.userName,
      roles: roles,
      permissions: permissions,
    });
  };

  const logout = () => {
    adminApi.logout();
    localStorage.clear(); // Clear all local storage as requested
    queryClient.clear(); // Clear all React Query cache
    setUser(null);
    setStoredUser(null);
  };

  const hasRole = (role: string): boolean => {
    if (!user?.roles) return false;
    return user.roles.some((r) => r.toLowerCase() === role.toLowerCase());
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some((role) => hasRole(role));
  };

  const hasPermission = (permission: string): boolean => {
    if (!user?.permissions) return false;
    return user.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some((perm) => hasPermission(perm));
  };

  const canAccessDashboard = (): boolean => {
    // For now, allow access if authenticated. In production, check roles.
    if (!storedUser || !user) return false;
    return hasAnyRole(['Admin', 'Boss']);
  };

  const refreshUser = async () => {
    await loadUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        storedUser,
        isAuthenticated: !!storedUser,
        isLoading,
        login,
        logout,
        hasRole,
        hasAnyRole,
        hasPermission,
        hasAnyPermission,
        canAccessDashboard,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
