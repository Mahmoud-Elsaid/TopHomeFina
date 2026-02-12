import AuthContainer from '@/components/auth/AuthContainer'
import RegisterForm from '@/components/auth/RegisterForm'

export default function RegisterPage() {
    return (
        <AuthContainer title="إنشاء حساب جديد" description="أدخل بياناتك لإنشاء حساب جديد">
            <RegisterForm />
        </AuthContainer>
    )
}
