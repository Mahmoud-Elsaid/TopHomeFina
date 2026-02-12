// components/shared/Footer.tsx

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import logo from '@/assets/logo.png'
import { useFooterQuery } from '@/hooks/queries/useFooterQuery'
import { getFullImageUrl } from '@/lib/utils'

// Fallback static data
const fallbackFooterData = {
    logoUrl: undefined,
    companyName: 'TOP HOME',
    description: 'علامة رائدة في صناعة الأثاث الفاخر، نقدم تصميمات أنيقة وعصرية تجمع بين الجمال والراحة',
    companyLinks: [
        { title: 'من نحن', url: '/about', order: 1 },
        { title: 'المنتجات', url: '/products', order: 2 },
        { title: 'تواصل معنا', url: '/contact', order: 3 },
        { title: 'المدونة', url: '/blog', order: 4 },
    ],
    supportLinks: [
        { title: 'سياسة الخصوصية', url: '/privacy', order: 1 },
        { title: 'الشروط والأحكام', url: '/terms', order: 2 },
        { title: 'سياسة الإرجاع', url: '/returns', order: 3 },
    ],
    contact: {
        address: 'القاهرة، مصر',
        phone: '+20 103 257 8410',
        email: 'info@tophome.com',
        secondaryPhone: '',
        whatsAppNumber: '',
    },
    aboutUs: {
        title: 'عن توب هوم',
        description: 'علامة رائدة في صناعة الأثاث الفاخر',
        mission: '',
        vision: '',
        values: [],
    }
}

const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: 'https://facebook.com/tophome' },
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com/tophome' },
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com/tophome' },
]

export default function Footer() {
    const [showScrollTop, setShowScrollTop] = useState(false)
    const { footer } = useFooterQuery()

    // Use backend data if available, otherwise use fallback
    const footerData = footer || fallbackFooterData

    // Show scroll to top button when scrolled
    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 400)
        }

        window.addEventListener('scroll', handleScroll)
        handleScroll()

        return () => {
            window.removeEventListener('scroll', handleScroll)
        }
    }, [])

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <footer className="bg-[#1a1a1a] text-white relative">
            {/* Decorative Top Border */}
            <div className="h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-12 md:py-16">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">

                    {/* Brand Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="sm:col-span-2 lg:col-span-1"
                    >
                        <Link to="/" className="flex flex-col gap-4 mb-6 group">
                            <div className="relative h-24 w-24">
                                <img
                                    src={footerData.logoUrl ? getFullImageUrl(footerData.logoUrl) : logo}
                                    alt={`${footerData.companyName} Logo`}
                                    className="object-contain w-full h-full brightness-0 invert"
                                />
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-[#D4AF37] tracking-tighter transition-transform duration-300 group-hover:scale-105">
                                {footerData.companyName}
                            </h3>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-6 text-sm md:text-base">
                            {footerData.description}
                        </p>

                        {/* Social Icons */}
                        <div className="flex gap-3">
                            {socialLinks.map((item) => {
                                const Icon = item.icon
                                return (
                                    <motion.a
                                        key={item.name}
                                        href={item.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        whileHover={{ scale: 1.1, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="w-10 h-10 rounded-lg bg-white/5 hover:bg-[#D4AF37] 
                                                 flex items-center justify-center transition-all duration-300
                                                 border border-white/10 hover:border-[#D4AF37]"
                                        aria-label={item.name}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </motion.a>
                                )
                            })}
                        </div>
                    </motion.div>

                    {/* Company Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <h4 className="text-lg font-bold mb-4 text-white">الشركة</h4>
                        <ul className="space-y-3">
                            {footerData.companyLinks
                                .sort((a, b) => a.order - b.order)
                                .map((link) => (
                                    <li key={link.title}>
                                        <Link
                                            to={link.url}
                                            className="text-gray-400 hover:text-[#D4AF37] transition-colors 
                                                     duration-300 text-sm md:text-base inline-flex items-center gap-2 group"
                                        >
                                            <span className="w-0 h-0.5 bg-[#D4AF37] group-hover:w-4 transition-all duration-300" />
                                            {link.title}
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </motion.div>

                    {/* Support Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <h4 className="text-lg font-bold mb-4 text-white">الدعم</h4>
                        <ul className="space-y-3">
                            {footerData.supportLinks
                                .sort((a, b) => a.order - b.order)
                                .map((link) => (
                                    <li key={link.title}>
                                        <Link
                                            to={link.url}
                                            className="text-gray-400 hover:text-[#D4AF37] transition-colors 
                                                     duration-300 text-sm md:text-base inline-flex items-center gap-2 group"
                                        >
                                            <span className="w-0 h-0.5 bg-[#D4AF37] group-hover:w-4 transition-all duration-300" />
                                            {link.title}
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </motion.div>

                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <h4 className="text-lg font-bold mb-4 text-white">تواصل معنا</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3 text-gray-400 text-sm md:text-base">
                                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#D4AF37]" />
                                <span>{footerData.contact.address}</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-400 text-sm md:text-base">
                                <Phone className="w-5 h-5 flex-shrink-0 text-[#D4AF37]" />
                                <div className="flex flex-col">
                                    <a
                                        href={`https://wa.me/${(footerData.contact.whatsAppNumber || footerData.contact.phone).replace(/[^0-9]/g, '')}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="hover:text-[#D4AF37] transition-colors duration-300"
                                    >
                                        {footerData.contact.phone}
                                    </a>
                                    {footerData.contact.secondaryPhone && (
                                        <a
                                            href={`tel:${footerData.contact.secondaryPhone}`}
                                            className="hover:text-[#D4AF37] transition-colors duration-300 text-xs"
                                        >
                                            {footerData.contact.secondaryPhone}
                                        </a>
                                    )}
                                </div>
                            </li>
                            <li className="flex items-center gap-3 text-gray-400 text-sm md:text-base">
                                <Mail className="w-5 h-5 flex-shrink-0 text-[#D4AF37]" />
                                <div className="flex flex-col">
                                    <a
                                        href={`mailto:${footerData.contact.email}`}
                                        className="hover:text-[#D4AF37] transition-colors duration-300"
                                    >
                                        {footerData.contact.email}
                                    </a>
                                </div>
                            </li>
                        </ul>
                    </motion.div>
                </div>

                {/* Bottom Bar */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="mt-12 pt-8 border-t border-white/10"
                >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-gray-400 text-sm text-center md:text-right">
                            © {new Date().getFullYear()} {footerData.companyName}. جميع الحقوق محفوظة
                        </p>

                        <div className="flex items-center gap-4 text-lg text-gray-400">
                            <span> 💥G.Remon </span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Scroll to Top Button */}
            {showScrollTop && (
                <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    onClick={scrollToTop}
                    className="fixed bottom-6 right-6 z-40 w-12 h-12 bg-[#D4AF37] hover:bg-[#D4AF37]/90 
                             text-white rounded-full shadow-xl hover:shadow-2xl 
                             flex items-center justify-center transition-all duration-300
                             hover:scale-110 group"
                    aria-label="العودة للأعلى"
                >
                    <ArrowUp className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
            )}
        </footer>
    )
}