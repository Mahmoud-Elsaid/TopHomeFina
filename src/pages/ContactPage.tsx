import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from 'lucide-react'
import { useFooterQuery } from '@/hooks/queries/useFooterQuery'

export default function ContactPage() {
    const { footer } = useFooterQuery()

    const contact = footer?.contact || {
        phone: '+20 103 257 8410',
        email: 'info@tophome.eg',
        address: 'القاهرة، مصر',
        workingHoursWeekdays: 'السبت - الخميس: 10ص - 10م',
        workingHoursFriday: 'الجمعة: 2م - 10م',
        whatsAppNumber: '01032578410'
    }

    const contactCards = [
        {
            icon: Phone,
            title: 'اتصل بنا',
            details: [contact.phone, contact.secondaryPhone].filter(Boolean) as string[],
            color: 'text-blue-500',
            bgColor: 'bg-blue-50',
        },
        {
            icon: Mail,
            title: 'البريد الإلكتروني',
            details: [contact.email, contact.secondaryEmail].filter(Boolean) as string[],
            color: 'text-green-500',
            bgColor: 'bg-green-50',
        },
        {
            icon: MapPin,
            title: 'العنوان',
            details: [contact.address, contact.city, contact.country].filter(Boolean) as string[],
            color: 'text-red-500',
            bgColor: 'bg-red-50',
        },
        {
            icon: Clock,
            title: 'ساعات العمل',
            details: [contact.workingHoursWeekdays, contact.workingHoursFriday].filter(Boolean) as string[],
            color: 'text-amber-500',
            bgColor: 'bg-amber-50',
        },
    ]

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setIsSubmitting(false)
        setSubmitted(true)
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
        setTimeout(() => setSubmitted(false), 5000)
    }

    const whatsappLink = `https://wa.me/${(contact.whatsAppNumber || contact.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(contact.whatsAppMessage || 'مرحباً، أود الاستفسار عن...')}`

    return (
        <main className="min-h-screen bg-white">
            {/* Hero */}
            <section className="relative bg-[#1B2A4A] text-white pt-32 pb-20 overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl mx-auto text-center"
                    >
                        <h1 className="text-4xl md:text-6xl font-black mb-6">
                            {contact.contactPageTitle || <>تواصل <span className="text-[#D4AF37]">معنا</span></>}
                        </h1>
                        <p className="text-lg md:text-xl text-white/80 leading-relaxed">
                            {contact.contactPageSubtitle || 'نسعد بتلقي استفساراتك واقتراحاتك. فريقنا جاهز لمساعدتك.'}
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 -mt-12 relative z-10">
                        {contactCards.map((info, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 text-center"
                            >
                                <div className={`w-14 h-14 ${info.bgColor} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                                    <info.icon className={`w-7 h-7 ${info.color}`} />
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">{info.title}</h3>
                                {info.details.map((detail, j) => (
                                    <p key={j} className="text-sm text-gray-600">{detail}</p>
                                ))}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Form + WhatsApp */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
                        >
                            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                                {contact.formSectionTitle || 'أرسل لنا رسالة'}
                            </h2>
                            <p className="text-center text-gray-500 mb-8 -mt-4 text-sm">
                                {contact.formSectionSubtitle}
                            </p>

                            {submitted && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 text-center font-medium"
                                >
                                    ✅ تم إرسال رسالتك بنجاح! سنتواصل معك في أقرب وقت.
                                </motion.div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">الاسم</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="اسمك الكامل"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">البريد الإلكتروني</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="example@email.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">رقم الهاتف</label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="01xxxxxxxxx"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">الموضوع</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.subject}
                                            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all"
                                            placeholder="موضوع الرسالة"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">الرسالة</label>
                                    <textarea
                                        required
                                        rows={5}
                                        value={formData.message}
                                        onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 outline-none transition-all resize-none"
                                        placeholder="اكتب رسالتك هنا..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Send size={18} />
                                    )}
                                    {isSubmitting ? 'جاري الإرسال...' : 'إرسال الرسالة'}
                                </button>
                            </form>

                            {/* WhatsApp Alternative */}
                            <div className="mt-8 pt-8 border-t text-center">
                                <h3 className="font-bold text-gray-900 mb-2">
                                    {contact.whatsAppCtaTitle || 'تواصل معنا مباشرة عبر واتساب'}
                                </h3>
                                <p className="text-gray-500 text-sm mb-6">
                                    {contact.whatsAppCtaSubtitle || 'رد سريع على كافة استفساراتكم'}
                                </p>
                                <a
                                    href={whatsappLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white font-black rounded-2xl hover:bg-emerald-600 transition-all hover:scale-105 shadow-xl shadow-emerald-200"
                                >
                                    <MessageCircle size={24} />
                                    تحدث معنا الآن
                                </a>
                                {contact.whatsAppCtaFeatures && (
                                    <p className="mt-4 text-xs text-gray-400">
                                        {contact.whatsAppCtaFeatures}
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>
        </main>
    )
}
