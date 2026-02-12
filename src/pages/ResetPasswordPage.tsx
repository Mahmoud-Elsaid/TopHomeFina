import { Suspense } from 'react'
import AuthContainer from '@/components/auth/AuthContainer'
import ResetPasswordForm from '@/components/auth/ResetPasswordForm'

export default function ResetPasswordPage() {
    return (
        <AuthContainer title="إعادة تعيين كلمة المرور" description="أدخل كلمة المرور الجديدة">
            <Suspense fallback={<div className="flex justify-center py-8"><div className="w-8 h-8 border-3 border-gray-200 border-t-[#D4AF37] rounded-full animate-spin" /></div>}>
                <ResetPasswordForm />
            </Suspense>
        </AuthContainer>
    )
}
