// components/shared/Header.tsx

import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu, X, Phone, ChevronDown,
  Home, Grid, User, MessageCircle, Heart,
  ShoppingCart, LayoutDashboard, Newspaper
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import LogoutButton from '@/components/auth/LogoutButton'
import WhatsAppButton from './WhatsAppButton'
import { useWishlistQuery } from '@/hooks/queries/useWishlistQuery'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { useCartUI } from '@/components/providers/CartUIProvider'
import logo from '@/assets/logo.png'

const navigation = [
  { name: 'الرئيسية', href: '/', icon: Home, description: 'الصفحة الرئيسية' },
  { name: 'الأقسام', href: '/categories', icon: Grid, description: 'تصفح بجميع الأقسام' },
  { name: 'المنتجات', href: '/products', icon: Grid, description: 'تصفح جميع المنتجات' },
  { name: 'المدونة', href: '/blog', icon: Newspaper, description: 'أحدث المقالات والأخبار' },
  { name: 'تواصل معنا', href: '/contact', icon: MessageCircle, description: 'اتصل بنا' },
  { name: 'من نحن', href: '/about', icon: Home, description: 'تعرف علينا' },
]

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const [showScrollTop, setShowScrollTop] = useState(false)
  const location = useLocation()
  const pathname = location.pathname
  const navigate = useNavigate()

  const { isAuthenticated, user, isLoading: isAuthLoading } = useAuth()
  const { items, itemCount, isLoading: isCartLoading } = useCartQuery();
  const { toggleDrawer } = useCartUI();
  const { wishlist } = useWishlistQuery();
  const wishlistCount = wishlist.length;
  const isHomePage = pathname === '/'

  // No need for isMounted in Vite as it's client-side only

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

  const isTransparent = isHomePage && !scrolled

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const uniqueWishlistCount = [...new Set(wishlist.map(item => item.id))].length

  return (
    <>
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isTransparent
          ? "bg-white/10 backdrop-blur-md border-b border-white/10"
          : "bg-[#faf9f6]/95 backdrop-blur-md border-b border-[#EFEFEF]"
      )}>
        <div className="max-w-[1320px] mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 group relative z-50"
              aria-label="الصفحة الرئيسية لـ توب هوم"
            >
              <div className="relative h-11 w-11">
                <img
                  src="/images/logo.png"
                  alt="شعار توب هوم"
                  className={cn(
                    "object-contain w-full h-full transition-all duration-300",
                    isTransparent ? "brightness-125 drop-shadow-lg" : ""
                  )}
                />
              </div>
              <div className="flex flex-col">
                <span className={cn(
                  "text-lg font-bold tracking-tight transition-colors duration-300",
                  "text-[#1a1a1a]"
                )}>
                  TOP <span className="text-[#D4AF37]">HOME</span>
                </span>
                <span className={cn(
                  "text-[10px] font-medium tracking-wide transition-colors duration-300",
                  "text-[#1a1a1a]/70"
                )}>
                  أثاث منزلي فاخر
                </span>
              </div>
            </Link>

            {/* Desktop Navigation - Center */}
            <nav className="hidden lg:flex items-center gap-7">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "text-base font-kufi font-medium transition-all duration-300 ease-in-out relative py-2",
                      "text-[#1a1a1a] hover:text-[#D4AF37]",
                      isActive && "text-[#D4AF37]"
                    )}
                    aria-label={item.description}
                  >
                    {item.name}
                    {isActive && (
                      <motion.div
                        layoutId="desktop-nav-indicator"
                        className={cn(
                          "absolute bottom-[-23px] right-0 w-full h-[2px] rounded-full bg-primary"
                        )}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Desktop Actions - Left */}
            <div className="hidden lg:flex items-center gap-3.5">
              {/* Wishlist - Circular Icon */}
              <Link
                to="/wishlist"
                className={cn(
                  "relative w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-200",
                  "border-[#EDEDED] bg-transparent text-[#1a1a1a] hover:text-[#D4AF37] hover:border-[#D4AF37]"
                )}
                aria-label="قائمة المفضلة"
              >
                <Heart
                  size={18}
                  className={cn(
                    "transition-colors duration-200",
                    uniqueWishlistCount > 0 ? "fill-red-500 text-red-500" : ""
                  )}
                />
                {uniqueWishlistCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center border-2 border-white"
                  >
                    {uniqueWishlistCount}
                  </motion.span>
                )}
              </Link>

              {/* Cart - Circular Icon */}
              <button
                onClick={toggleDrawer}
                className={cn(
                  "relative w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-200",
                  "border-[#EDEDED] bg-transparent text-[#1a1a1a] hover:text-[#D4AF37] hover:border-[#D4AF37]"
                )}
                aria-label="سلة التسوق"
              >
                <ShoppingCart
                  size={18}
                  className={cn(
                    "transition-colors duration-200",
                    itemCount > 0 ? "text-[#D4AF37]" : ""
                  )}
                />
                {itemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-[#D4AF37] text-white text-[9px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center border-2 border-white"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </button>

              {/* User/Auth */}
              {!isAuthLoading && (
                !isAuthenticated || !user ? (
                  <Link
                    to="/login"
                    className={cn(
                      "h-10 px-[18px] rounded-[20px] font-medium text-[14px] transition-all duration-200 flex items-center gap-2",
                      "bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90 shadow-sm"
                    )}
                  >
                    <User size={16} />
                    دخول
                  </Link>
                ) : (
                  <div className="flex items-center gap-3">
                    {/* Dashboard link for Admin/Boss */}
                    {(user?.role === 'Admin' || user?.role === 'Boss') && (
                      <Link
                        to="/dashboard"
                        className={cn(
                          "w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-200",
                          "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-white"
                        )}
                        aria-label="لوحة التحكم"
                        title="لوحة التحكم"
                      >
                        <LayoutDashboard size={18} />
                      </Link>
                    )}
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-bold border cursor-pointer transition-all duration-200 uppercase",
                        "bg-gray-50 border-[#EDEDED] text-[#D4AF37]"
                      )}
                      onClick={() => setMobileMenuOpen(true)}
                    >
                      {user?.userName?.charAt(0)}
                    </div>
                    <LogoutButton
                      className="w-10 h-10 bg-red-50 text-red-600 rounded-full flex items-center justify-center hover:bg-red-100 transition-all duration-200 border border-red-100 p-0"
                    />
                  </div>
                )
              )}

              {/* WhatsApp Button */}
              <WhatsAppButton
                phoneNumber="201234567890"
                message="مرحباً، أود الاستفسار عن منتجات توب هوم."
                hideText={true}
                className={cn(
                  "w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center p-0",
                  isTransparent
                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                    : "bg-emerald-500 text-white hover:bg-emerald-600"
                )}
              />
            </div>

            {/* Mobile Menu Button */}
            <div className="flex lg:hidden items-center gap-2">
              <Link
                to="/wishlist"
                aria-label="قائمة الأمنيات"
                className={cn(
                  "relative w-10 h-10 rounded-full border flex items-center justify-center transition-all",
                  "border-[#EDEDED] text-[#1a1a1a]"
                )}
              >
                <Heart
                  size={18}
                  className={uniqueWishlistCount > 0 ? "fill-red-500 text-red-500" : ""}
                />
                {uniqueWishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                    {uniqueWishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label="سلة التسوق"
                className={cn(
                  "relative w-10 h-10 rounded-full border flex items-center justify-center transition-all",
                  "border-[#EDEDED] text-[#1a1a1a]"
                )}
              >
                <ShoppingCart
                  size={18}
                  className={itemCount > 0 ? "text-[#D4AF37]" : ""}
                />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#D4AF37] text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
                className={cn(
                  "w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-200",
                  "border-[#EDEDED] text-[#1a1a1a]"
                )}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-50">
        <motion.nav
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="h-16 bg-white/95 backdrop-blur-xl border border-gray-200 shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-2xl px-2 flex items-center justify-between"
        >
          {navigation.slice(0, 3).map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 flex-1 h-full rounded-xl transition-all duration-300",
                  isActive ? "text-[#22C55E]" : "text-gray-500"
                )}
                aria-label={item.name}
              >
                <div className={cn(
                  "p-2 rounded-lg transition-all duration-300 relative",
                  isActive ? "bg-[#22C55E]/10" : ""
                )}>
                  <Icon size={20} />
                </div>
                <span className="text-[10px] font-semibold">{item.name}</span>
              </Link>
            )
          })}

          {/* WhatsApp Button with Real Official Logo */}
          <div className="relative flex-1 flex justify-center group">
            <a
              href={`https://wa.me/201234567890?text=${encodeURIComponent('مرحباً، أود الاستفسار عن منتجات توب هوم.')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              className="w-14 h-14 -mt-8 rounded-full shadow-[0_8px_24px_rgba(16,185,129,0.4)] bg-gradient-to-br from-emerald-500 to-emerald-600 border-4 border-white flex items-center justify-center active:scale-95 hover:scale-105 transition-all duration-300 hover:shadow-[0_12px_32px_rgba(16,185,129,0.6)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-7 h-7"
                fill="white"
              >
                <path d="M4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98c-0.001,0,0,0,0,0h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303z" />
                <path fill="#fff" d="M4.868,43.803c-0.132,0-0.26-0.052-0.355-0.148c-0.125-0.127-0.174-0.312-0.127-0.483l2.639-9.636c-1.636-2.906-2.499-6.206-2.497-9.556C4.532,13.238,13.273,4.5,24.014,4.5c5.21,0.002,10.105,2.031,13.784,5.713c3.679,3.683,5.704,8.577,5.702,13.781c-0.004,10.741-8.746,19.48-19.486,19.48c-3.189-0.001-6.344-0.788-9.144-2.277l-9.875,2.589C4.953,43.798,4.911,43.803,4.868,43.803z" />
                <path fill="#cfd8dc" d="M24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,4C24.014,4,24.014,4,24.014,4C12.998,4,4.032,12.962,4.027,23.979c-0.001,3.367,0.849,6.685,2.461,9.622l-2.585,9.439c-0.094,0.345,0.002,0.713,0.254,0.967c0.19,0.192,0.447,0.297,0.711,0.297c0.085,0,0.17-0.011,0.254-0.033l9.687-2.54c2.828,1.468,5.998,2.243,9.197,2.244c11.024,0,19.99-8.963,19.995-19.98c0.002-5.339-2.075-10.359-5.848-14.135C34.378,6.083,29.357,4.002,24.014,4L24.014,4z" />
                <path fill="#40c351" d="M35.176,12.832c-2.98-2.982-6.941-4.625-11.157-4.626c-8.704,0-15.783,7.076-15.787,15.774c-0.001,2.981,0.833,5.883,2.413,8.396l0.376,0.597l-1.595,5.821l5.973-1.566l0.577,0.342c2.422,1.438,5.2,2.198,8.032,2.199h0.006c8.698,0,15.777-7.077,15.78-15.776C39.795,19.778,38.156,15.814,35.176,12.832z" />
                <path fill="#fff" fillRule="evenodd" d="M19.268,16.045c-0.355-0.79-0.729-0.806-1.068-0.82c-0.277-0.012-0.593-0.011-0.909-0.011c-0.316,0-0.83,0.119-1.265,0.594c-0.435,0.475-1.661,1.622-1.661,3.956c0,2.334,1.7,4.59,1.937,4.906c0.237,0.316,3.282,5.259,8.104,7.161c4.007,1.58,4.823,1.266,5.693,1.187c0.87-0.079,2.807-1.147,3.202-2.255c0.395-1.108,0.395-2.057,0.277-2.255c-0.119-0.198-0.435-0.316-0.909-0.554s-2.807-1.385-3.242-1.543c-0.435-0.158-0.751-0.237-1.068,0.238c-0.316,0.474-1.225,1.543-1.502,1.859c-0.277,0.317-0.554,0.357-1.028,0.119c-0.474-0.238-2.002-0.738-3.815-2.354c-1.41-1.257-2.362-2.81-2.639-3.285c-0.277-0.474-0.03-0.731,0.208-0.968c0.213-0.213,0.474-0.554,0.712-0.831c0.237-0.277,0.316-0.475,0.474-0.791c0.158-0.317,0.079-0.594-0.04-0.831C20.612,19.329,19.69,16.983,19.268,16.045z" clipRule="evenodd" />
              </svg>
            </a>
          </div>

          {/* More Menu */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 flex-1 h-full rounded-xl transition-all duration-300",
              mobileMenuOpen ? "text-[#22C55E]" : "text-gray-500"
            )}
            aria-label="المزيد من الخيارات"
          >
            <div className={cn(
              "p-2 rounded-lg transition-all duration-300 relative",
              mobileMenuOpen ? "bg-[#22C55E]/10" : ""
            )}>
              <Menu size={20} />
            </div>
            <span className="text-[10px] font-semibold">المزيد</span>
          </button>
        </motion.nav>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-96 bg-white z-50 lg:hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10">
                      <img
                        src={logo}
                        alt="شعار توب هوم"
                        className="object-contain w-full h-full"
                      />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-gray-900">TOP HOME</div>
                      <div className="text-xs text-gray-500">أثاث منزلي فاخر</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    aria-label="إغلاق القائمة"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* User Info */}
                {isAuthenticated && user && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-wood-brown/20 to-amber-900/20 flex items-center justify-center text-wood-brown font-bold border border-wood-brown/20 uppercase text-lg">
                      {user?.userName?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900">{user.userName}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-2">
                    التنقل
                  </h3>
                  {navigation.map((item) => {
                    const isActive = pathname === item.href
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        to={item.href}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl transition-all",
                          isActive
                            ? "bg-[#22C55E] text-white"
                            : "hover:bg-gray-100 text-gray-700"
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Icon size={20} />
                        <span className="flex-1 font-medium">{item.name}</span>
                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </Link>
                    )
                  })}
                </div>

                {/* Wishlist Link */}
                <div className="mt-6">
                  <Link
                    to="/wishlist"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors text-gray-700"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Heart
                      size={20}
                      className={uniqueWishlistCount > 0 ? "fill-red-500 text-red-500" : ""}
                    />
                    <span className="font-medium">المفضلة</span>
                    {uniqueWishlistCount > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {uniqueWishlistCount}
                      </span>
                    )}
                  </Link>
                </div>

                {/* Cart Link */}
                <div className="mt-2">
                  <Link
                    to="/cart"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors text-gray-700"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <ShoppingCart
                      size={20}
                      className={itemCount > 0 ? "text-wood-brown" : ""}
                    />
                    <span className="font-medium">السلة</span>
                    {itemCount > 0 && (
                      <span className="bg-wood-brown text-white text-xs font-bold px-2 py-1 rounded-full">
                        {itemCount}
                      </span>
                    )}
                  </Link>
                </div>

                {/* Contact Link */}
                <div className="mt-6">
                  <a
                    href="tel:+201234567890"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors text-gray-700"
                  >
                    <Phone size={20} />
                    <span className="font-medium">اتصل بنا</span>
                    <span className="text-sm text-gray-500">+20 123 456 7890</span>
                  </a>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-100">
                {isAuthenticated ? (
                  <div className="space-y-3">
                    {/* Dashboard link for Admin/Boss in mobile menu */}
                    {(user?.role === 'Admin' || user?.role === 'Boss') && (
                      <Link
                        to="/dashboard"
                        className="w-full py-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl font-semibold text-center hover:bg-[#D4AF37]/20 transition-colors flex items-center justify-center gap-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LayoutDashboard size={18} />
                        لوحة التحكم
                      </Link>
                    )}
                    <LogoutButton
                      className="w-full py-3 bg-red-50 text-red-600 rounded-xl font-semibold hover:bg-red-100 transition-colors"
                    />
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="w-full py-3 bg-[#22C55E] text-white rounded-xl font-semibold text-center hover:bg-[#1DB954] transition-colors block"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    تسجيل الدخول
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-24 right-4 z-40 w-12 h-12 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors lg:hidden"
            aria-label="الرجوع للأعلى"
          >
            <ChevronDown className="w-6 h-6 text-gray-700 rotate-180" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}