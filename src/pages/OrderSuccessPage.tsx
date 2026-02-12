import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    CheckCircle, ShoppingBag, Phone, Home,
    Copy, MessageCircle
} from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { PHONE_NUMBER } from '@/lib/constants'

export default function OrderSuccessPage() {
    const [searchParams] = useSearchParams()
    const orderRef = searchParams.get('ref') || 'N/A'
    const { showToast } = useToast()

    const copyOrderRef = () => {
        navigator.clipboard.writeText(orderRef)
        showToast('تم نسخ رقم الطلب', 'success')
    }

    const whatsappMessage = encodeURIComponent(
        `مرحباً، أود متابعة طلبي رقم: ${orderRef}`
    )
    const whatsappLink = `https://wa.me/${PHONE_NUMBER.replace('+', '')}?text=${whatsappMessage}`

    return (
        <main className="min-h-screen bg-gradient-to-b from-green-50 to-white pt-24 pb-32">
            <div className="container mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl mx-auto"
                >
                    {/* Success Icon */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className="flex justify-center mb-8"
                    >
                        <div className="relative">
                            <div className="w-32 h-32 rounded-full bg-green-100 flex items-center justify-center">
                                <CheckCircle size={64} className="text-green-500" />
                            </div>
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1.3, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
                                className="absolute inset-0 rounded-full border-4 border-green-400"
                            />
                        </div>
                    </motion.div>

                    {/* Success Message */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-center mb-10"
                    >
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            تم تأكيد طلبك بنجاح! 🎉
                        </h1>
                        <p className="text-lg text-gray-600">
                            شكراً لتسوقك معنا. سنتواصل معك قريباً لتأكيد التفاصيل.
                        </p>
                    </motion.div>

                    {/* Order Reference Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8"
                    >
                        <div className="text-center">
                            <p className="text-sm text-gray-500 mb-2">رقم الطلب</p>
                            <div className="flex items-center justify-center gap-3">
                                <span className="text-2xl md:text-3xl font-black text-[#D4AF37] tracking-wider">
                                    {orderRef}
                                </span>
                                <button
                                    onClick={copyOrderRef}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    aria-label="نسخ رقم الطلب"
                                >
                                    <Copy size={20} className="text-gray-400" />
                                </button>
                            </div>
                            <p className="text-sm text-gray-500 mt-3">
                                احتفظ بهذا الرقم لمتابعة طلبك
                            </p>
                        </div>
                    </motion.div>

                    {/* What's Next */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-amber-50 rounded-2xl border border-amber-200 p-6 mb-8"
                    >
                        <h2 className="text-lg font-bold text-amber-800 mb-4">ماذا بعد؟</h2>
                        <ul className="space-y-3 text-amber-700">
                            <li className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5 text-sm font-bold">1</div>
                                <p>سيتصل بك أحد ممثلينا خلال 24 ساعة لتأكيد الطلب والعنوان</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5 text-sm font-bold">2</div>
                                <p>سنقوم بشحن طلبك وإرسال رقم التتبع لك</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5 text-sm font-bold">3</div>
                                <p>الدفع عند الاستلام - ادفع نقداً للمندوب</p>
                            </li>
                        </ul>
                    </motion.div>

                    {/* Action Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="space-y-4"
                    >
                        <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                        >
                            <MessageCircle size={24} />
                            تواصل معنا عبر واتساب
                        </a>

                        <div className="grid grid-cols-2 gap-4">
                            <Link
                                to="/"
                                className="flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all"
                            >
                                <Home size={18} />
                                الصفحة الرئيسية
                            </Link>
                            <Link
                                to="/products"
                                className="flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all"
                            >
                                <ShoppingBag size={18} />
                                تابع التسوق
                            </Link>
                        </div>
                    </motion.div>

                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="mt-12 text-center"
                    >
                        <p className="text-gray-500 mb-2">هل لديك أي استفسار؟</p>
                        <a
                            href={`tel:${PHONE_NUMBER}`}
                            className="inline-flex items-center gap-2 text-[#D4AF37] font-bold hover:underline"
                        >
                            <Phone size={18} />
                            {PHONE_NUMBER}
                        </a>
                    </motion.div>
                </motion.div>
            </div>
        </main>
    )
}
