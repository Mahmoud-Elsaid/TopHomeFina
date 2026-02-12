import { useAuthQuery } from '@/hooks/queries/useAuthQuery';
import { authService } from '@/services/auth.service';
import type { ForgotPasswordFormData, ResetPasswordFormData } from '@/schemas/auth.schema';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
    const navigate = useNavigate();
    const {
        user,
        isAuthenticated,
        isLoading: isAuthLoading,
        login: loginMutation,
        register: registerMutation,
        logout
    } = useAuthQuery();

    // Local loading state for forgot/reset password
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const forgotPassword = async (data: ForgotPasswordFormData) => {
        setIsLoading(true);
        setError(null);
        try {
            await authService.forgotPassword(data);
        } catch (err: any) {
            setError(err.message || 'فشل إرسال طلب إعادة تعيين كلمة المرور');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const resetPassword = async (data: ResetPasswordFormData) => {
        setIsLoading(true);
        setError(null);
        try {
            await authService.resetPassword(data);
            navigate('/login');
        } catch (err: any) {
            setError(err.message || 'فشل إعادة تعيين كلمة المرور');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        login: loginMutation,
        register: registerMutation,
        forgotPassword,
        resetPassword,
        logout,
        isAuthenticated,
        user,
        token: localStorage.getItem('token'), // Direct access for compatibility
        isLoading: isLoading || isAuthLoading,
        error,
    };
};
