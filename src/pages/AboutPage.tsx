import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Users, Award, Truck, Shield, ArrowLeft } from 'lucide-react'
import { getFullImageUrl } from '@/lib/utils'
import { useFooterQuery } from '@/hooks/queries/useFooterQuery'

const stats = [
    { number: '+500', label: 'عميل سعيد' },
    { number: '+100', label: 'تصميم فاخر' },
    { number: '+5', label: 'سنوات خبرة' },
    { number: '24/7', label: 'دعم فني' },
]

const values = [
    {
        icon: Award,
        title: 'جودة لا تُضاهى',
        description: 'نختار أفضل الخامات والمواد لصناعة أثاث يدوم لسنوات طويلة.',
    },
    {
        icon: Users,
        title: 'فريق متخصص',
        description: 'فريق من المصممين والحرفيين المتخصصين في صناعة الأثاث الفاخر.',
    },
    {
        icon: Truck,
        title: 'توصيل وتركيب',
        description: 'نوفر خدمة توصيل وتركيب مجانية لجميع المحافظات.',
    },
    {
        icon: Shield,
        title: 'ضمان شامل',
        description: 'ضمان حتى 5 سنوات على جميع المنتجات ضد عيوب الصناعة.',
    },
]

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15 },
    },
}

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
}

export default function AboutPage() {
    const { footer } = useFooterQuery();

    const aboutData = footer?.aboutUs || {
        title: 'عن Top Home',
        description: 'نؤمن أن الأثاث ليس مجرد قطع خشبية، بل هو قصة تُروى في كل ركن من أركان منزلك. نجمع بين الحرفية العريقة والتصميم المعاصر لنقدم لك تجربة فريدة.',
        mission: 'بدأت رحلتنا بشغف حقيقي لتقديم أثاث عالي الجودة بأسعار تنافسية. نؤمن أن كل منزل يستحق أن يكون مكاناً مميزاً يعكس ذوق أصحابه.',
        vision: 'نعمل مع أمهر الحرفيين المصريين الذين يجمعون بين مهارات التصنيع التقليدية والتقنيات الحديثة لإنتاج قطع أثاث تتميز بالمتانة والجمال.',
    };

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
                            {aboutData.title.includes('Top') ? (
                                <>عن <span className="text-[#D4AF37]">Top Home</span></>
                            ) : aboutData.title}
                        </h1>
                        <p className="text-lg md:text-xl text-white/80 leading-relaxed">
                            {aboutData.description}
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stats */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-6"
                    >
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                variants={itemVariants}
                                className="text-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100"
                            >
                                <p className="text-3xl md:text-4xl font-black text-[#D4AF37] mb-2">{stat.number}</p>
                                <p className="text-gray-600 font-medium">{stat.label}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Story / Mission / Vision */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7 }}
                        >
                            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6">
                                قصتنا ورؤيتنا
                            </h2>
                            <div className="space-y-6 text-gray-600 leading-relaxed">
                                {aboutData.mission && (
                                    <div>
                                        <h3 className="text-xl font-bold text-[#D4AF37] mb-2">مهمتنا</h3>
                                        <p>{aboutData.mission}</p>
                                    </div>
                                )}
                                {aboutData.vision && (
                                    <div>
                                        <h3 className="text-xl font-bold text-[#D4AF37] mb-2">رؤيتنا</h3>
                                        <p>{aboutData.vision}</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7 }}
                            className="relative"
                        >
                            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
                                <img
                                    src={getFullImageUrl('/images/living.png')}
                                    alt="أثاث Top Home"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#D4AF37]/10 rounded-full -z-10" />
                            <div className="absolute -top-6 -left-6 w-24 h-24 bg-[#1B2A4A]/10 rounded-full -z-10" />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4">
                    <motion.h2
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-4xl font-black text-center text-gray-900 mb-12"
                    >
                        لماذا <span className="text-[#D4AF37]">تختارنا</span>؟
                    </motion.h2>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        {values.map((value, i) => (
                            <motion.div
                                key={i}
                                variants={itemVariants}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center"
                            >
                                <div className="w-14 h-14 bg-[#D4AF37]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <value.icon className="w-7 h-7 text-[#D4AF37]" />
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">{value.title}</h3>
                                <p className="text-sm text-gray-600">{value.description}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20">
                <div className="container mx-auto px-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl font-black text-gray-900 mb-4">
                            جاهز لتحويل منزلك؟
                        </h2>
                        <p className="text-gray-600 mb-8 max-w-lg mx-auto">
                            تصفح مجموعتنا المميزة واكتشف القطعة المثالية لمنزلك
                        </p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors shadow-lg"
                        >
                            تصفح المنتجات
                            <ArrowLeft size={18} />
                        </Link>
                    </motion.div>
                </div>
            </section>
        </main>
    )
}
