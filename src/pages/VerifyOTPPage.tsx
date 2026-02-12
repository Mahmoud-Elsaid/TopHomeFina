import AuthContainer from '@/components/auth/AuthContainer'
import OTPVerificationForm from '@/components/auth/OTPVerificationForm'

export default function VerifyOTPPage() {
    return (
        <AuthContainer title="تأكيد رمز التحقق" description="أدخل رمز التحقق المرسل إليك">
            <OTPVerificationForm />
        </AuthContainer>
    )
}
