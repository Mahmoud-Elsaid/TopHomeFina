import AuthContainer from '@/components/auth/AuthContainer'
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
    return (
        <AuthContainer title="نسيت كلمة المرور" description="أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور">
            <ForgotPasswordForm />
        </AuthContainer>
    )
}
