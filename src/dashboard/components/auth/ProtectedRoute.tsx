import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/dashboard/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredPermission?: string;
    requiredPermissions?: string[];
    requireAny?: boolean; // If true, user needs ANY of the permissions. If false, needs ALL.
}

export function ProtectedRoute({
    children,
    requiredPermission,
    requiredPermissions,
    requireAny = true,
}: ProtectedRouteProps) {
    const { user, isAuthenticated, isLoading, canAccessDashboard, hasPermission, hasAnyPermission, hasRole } = useAuth();
    const location = useLocation();

    // Show loading while checking auth state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // If user can't access dashboard (not Admin/Boss), redirect to login
    if (!canAccessDashboard()) {
        return <Navigate to="/login" state={{ from: location, accessDenied: true }} replace />;
    }

    // Boss role has full access - skip permission check
    if (hasRole('Boss')) {
        return <>{children}</>;
    }

    // Check specific permissions if required (for Admin role)
    const permissions = requiredPermissions || (requiredPermission ? [requiredPermission] : []);

    if (permissions.length > 0) {
        const hasAccess = requireAny
            ? hasAnyPermission(permissions)
            : permissions.every(p => hasPermission(p));

        if (!hasAccess) {
            return <Navigate to="/dashboard/access-denied" replace />;
        }
    }

    return <>{children}</>;
}

