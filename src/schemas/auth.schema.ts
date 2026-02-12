import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().min(1, 'البريد الإلكتروني أو رقم الهاتف مطلوب'),
    password: z.string().min(6, 'كلمة المرور يجب أن لا تقل عن 6 أحرف'),
});

export const registerSchema = z.object({
    fullName: z.string().min(3, 'الاسم يجب أن لا يقل عن 3 أحرف'),
    email: z.string().email('بريد إلكتروني غير صالح'),
    phoneNumber: z.string().min(10, 'رقم الهاتف يجب أن لا يقل عن 10 أرقام'),
    password: z.string()
        .min(8, 'كلمة المرور يجب أن لا تقل عن 8 أحرف')
        .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل (A-Z)')
        .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل (a-z)')
        .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل (0-9)')
        .regex(/[^A-Za-z0-9]/, 'يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$%^&*)'),
    confirmPassword: z.string().min(1, 'يرجى تأكيد كلمة المرور'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "كلمات المرور غير متطابقة",
    path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
    email: z.string().email('بريد إلكتروني غير صالح'),
});

export const resetPasswordSchema = z.object({
    email: z.string().email('بريد إلكتروني غير صالح'),
    token: z.string().min(1, 'الرمز مطلوب'),
    password: z.string().min(6, 'كلمة المرور يجب أن لا تقل عن 6 أحرف'),
    confirmPassword: z.string().min(1, 'يرجى تأكيد كلمة المرور'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "كلمات المرور غير متطابقة",
    path: ["confirmPassword"],
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export interface AuthResponse {
    userName: string;
    email: string;
    token: string;
    userId?: string;
    phoneNumber?: string;
    role?: string;
}
