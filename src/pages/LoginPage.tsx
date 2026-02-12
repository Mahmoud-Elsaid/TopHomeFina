import AuthContainer from '@/components/auth/AuthContainer'
import LoginForm from '@/components/auth/LoginForm'

export default function LoginPage() {
    return (
        <AuthContainer title="تسجيل الدخول" description="أدخل بياناتك للدخول إلى حسابك">
            <LoginForm />
        </AuthContainer>
    )
}
