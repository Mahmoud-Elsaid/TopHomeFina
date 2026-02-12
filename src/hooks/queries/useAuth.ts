import { useMutation } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import type { LoginFormData, RegisterFormData } from '@/schemas/auth.schema';

export const useLogin = () => {
    return useMutation({
        mutationFn: (data: LoginFormData) => authService.login(data),
    });
};

export const useRegister = () => {
    return useMutation({
        mutationFn: (data: RegisterFormData) => authService.register(data),
    });
};
