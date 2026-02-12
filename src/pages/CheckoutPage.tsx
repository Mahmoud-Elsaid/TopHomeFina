import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
    User, MapPin, Phone, Building2, FileText,
    ShoppingBag, CreditCard, ArrowLeft, Loader2,
    CheckCircle
} from 'lucide-react'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { useAuth } from '@/hooks/useAuth'
import { getFullImageUrl, formatPrice } from '@/lib/utils'

const checkoutSchema = z.object({
    fullName: z.string().min(3, 'الاسم يجب أن لا يقل عن 3 أحرف'),
    phone: z.string().min(10, 'رقم الهاتف يجب أن لا يقل عن 10 أرقام'),
    email: z.string().email('بريد إلكتروني غير صالح').optional().or(z.literal('')),
    governorate: z.string().min(1, 'اختر المحافظة'),
    city: z.string().min(1, 'اكتب المدينة'),
    address: z.string().min(5, 'العنوان يجب أن لا يقل عن 5 أحرف'),
    notes: z.string().optional(),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

const governorates = [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'الشرقية', 'الدقهلية',
    'البحيرة', 'المنيا', 'أسيوط', 'سوهاج', 'قنا',
    'الفيوم', 'بني سويف', 'المنوفية', 'الغربية', 'كفر الشيخ',
    'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الأقصر', 'أسوان',
]

export default function CheckoutPage() {
    const navigate = useNavigate()
    const { items, totalPrice, checkout, isLoading: cartLoading } = useCartQuery()
    const { isAuthenticated } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
    })

    const onSubmit = async (data: CheckoutFormData) => {
        try {
            setIsSubmitting(true)
            const result = await checkout({
                customerName: data.fullName,
                customerPhone: data.phone,
                customerAddress: `${data.governorate}, ${data.city}, ${data.address}`,
                notes: `${data.notes || ''}${data.email ? `\nEmail: ${data.email}` : ''}`,
            })

            if (result?.orderReference) {
                navigate(`/order/success?ref=${result.orderReference}`)
            } else {
                navigate('/order/success?ref=N/A')
            }
        } catch (error) {
            console.error('Checkout error:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!items || items.length === 0) {
        return (
            <main className="min-h-screen bg-gray-50 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-20 text-center"
                    >
                        <ShoppingBag size={48} className="text-gray-300 mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">السلة فارغة</h2>
                        <p className="text-gray-500 mb-6">أضف منتجات للسلة أولاً</p>
                        <Link
                            to="/products"
                            className="px-6 py-3 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors"
                        >
                            تصفح المنتجات
                        </Link>
                    </motion.div>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-5xl">
                <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-black text-gray-900 mb-8"
                >
                    إتمام الطلب
                </motion.h1>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Personal Info */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                            >
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <User size={20} className="text-[#D4AF37]" />
                                    البيانات الشخصية
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">الاسم الكامل *</label>
                                        <input
                                            {...register('fullName')}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="الاسم ثلاثي"
                                        />
                                        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">رقم الهاتف *</label>
                                        <input
                                            {...register('phone')}
                                            type="tel"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="01xxxxxxxxx"
                                        />
                                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-1">البريد الإلكتروني (اختياري)</label>
                                        <input
                                            {...register('email')}
                                            type="email"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="example@email.com"
                                        />
                                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Shipping */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                            >
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <MapPin size={20} className="text-[#D4AF37]" />
                                    عنوان التوصيل
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">المحافظة *</label>
                                        <select
                                            {...register('governorate')}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all bg-white"
                                        >
                                            <option value="">اختر المحافظة</option>
                                            {governorates.map((g) => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                        {errors.governorate && <p className="text-red-500 text-xs mt-1">{errors.governorate.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">المدينة *</label>
                                        <input
                                            {...register('city')}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="المدينة / الحي"
                                        />
                                        {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-1">العنوان بالتفصيل *</label>
                                        <textarea
                                            {...register('address')}
                                            rows={3}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all resize-none"
                                            placeholder="الشارع - رقم العمارة - الدور - الشقة"
                                        />
                                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-1">ملاحظات (اختياري)</label>
                                        <textarea
                                            {...register('notes')}
                                            rows={2}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all resize-none"
                                            placeholder="أي ملاحظات إضافية على الطلب"
                                        />
                                    </div>
                                </div>
                            </motion.div>

                            {/* Payment */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                            >
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard size={20} className="text-[#D4AF37]" />
                                    طريقة الدفع
                                </h2>
                                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                    <CheckCircle size={20} className="text-amber-600 shrink-0" />
                                    <div>
                                        <p className="font-bold text-amber-800">الدفع عند الاستلام</p>
                                        <p className="text-sm text-amber-700">ادفع نقداً عند استلام طلبك</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-28"
                            >
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText size={20} className="text-[#D4AF37]" />
                                    ملخص الطلب
                                </h2>

                                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex gap-3 py-2 border-b border-gray-50 last:border-0">
                                            <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                                <img
                                                    src={getFullImageUrl(item.pictureUrl)}
                                                    alt={item.productName}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-gray-900 truncate">{item.productName}</p>
                                                <p className="text-xs text-gray-500">الكمية: {item.quantity}</p>
                                                <p className="text-sm font-bold text-[#D4AF37]">{formatPrice(item.price * item.quantity)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-2 border-t border-gray-100 pt-4 mb-6">
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>المجموع الفرعي</span>
                                        <span className="font-bold">{formatPrice(totalPrice)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>التوصيل</span>
                                        <span className="text-green-600 font-bold">مجاني</span>
                                    </div>
                                    <div className="flex justify-between border-t border-gray-100 pt-2">
                                        <span className="font-bold text-gray-900">الإجمالي</span>
                                        <span className="font-black text-xl text-[#D4AF37]">{formatPrice(totalPrice)}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <Loader2 size={20} className="animate-spin" />
                                    ) : (
                                        <ArrowLeft size={18} />
                                    )}
                                    {isSubmitting ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
                                </button>
                            </motion.div>
                        </div>
                    </div>
                </form>
            </div>
        </main>
    )
}
