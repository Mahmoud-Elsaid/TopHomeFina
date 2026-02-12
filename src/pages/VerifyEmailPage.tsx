import AuthContainer from '@/components/auth/AuthContainer'
import EmailVerificationForm from '@/components/auth/EmailVerificationForm'

export default function VerifyEmailPage() {
    return (
        <AuthContainer title="تأكيد البريد الإلكتروني" description="أدخل الرمز المرسل إلى بريدك الإلكتروني">
            <EmailVerificationForm />
        </AuthContainer>
    )
}
