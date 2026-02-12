// components/blog/MrkoonBlogNavbar.tsx

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Globe, Menu, X, Recycle } from 'lucide-react'

const navLinks = [
    { name: 'الصفحة الرئيسية', href: '/' },
    { name: 'الخدمات', href: '#' },
    { name: 'تواصل معنا', href: '/contact' },
    { name: 'عن مركون', href: '/about' },
]

export default function MrkoonBlogNavbar() {
    const [mobileOpen, setMobileOpen] = useState(false)

    return (
        <>
            <nav className="mrkoon-navbar font-cairo">
                {/* Logo */}
                <Link to="/" className="nav-logo">
                    <div className="logo-circle">
                        <Recycle strokeWidth={2.5} />
                    </div>
                    <span className="logo-text">MRKOON</span>
                </Link>

                {/* Desktop Nav Links */}
                <div className="nav-links">
                    {navLinks.map((link) => (
                        <Link key={link.name} to={link.href}>
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Desktop Actions */}
                <div className="nav-actions">
                    <button className="icon-btn" aria-label="الإشعارات">
                        <Bell size={20} strokeWidth={1.5} />
                    </button>
                    <button className="icon-btn" aria-label="اللغة">
                        <Globe size={20} strokeWidth={1.5} />
                    </button>
                    <button className="btn-login">تسجيل الدخول</button>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileOpen(true)}
                    aria-label="فتح القائمة"
                >
                    <Menu size={24} />
                </button>
            </nav>

            {/* Mobile Menu Overlay */}
            {mobileOpen && (
                <div className="mrkoon-mobile-menu font-cairo">
                    <div className="mobile-menu-header">
                        <Link to="/" className="nav-logo" onClick={() => setMobileOpen(false)}>
                            <div className="logo-circle" style={{ width: 32, height: 32, background: '#3CB84A', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Recycle size={18} color="#fff" strokeWidth={2.5} />
                            </div>
                            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B2A4A' }}>MRKOON</span>
                        </Link>
                        <button
                            onClick={() => setMobileOpen(false)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1B2A4A', padding: 6 }}
                            aria-label="إغلاق القائمة"
                        >
                            <X size={24} />
                        </button>
                    </div>
                    <div className="mobile-nav-links">
                        {navLinks.map((link) => (
                            <Link key={link.name} to={link.href} onClick={() => setMobileOpen(false)}>
                                {link.name}
                            </Link>
                        ))}
                    </div>
                    <div className="mobile-menu-actions">
                        <button className="icon-btn" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1B2A4A', padding: 6 }}>
                            <Bell size={20} strokeWidth={1.5} />
                        </button>
                        <button className="icon-btn" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1B2A4A', padding: 6 }}>
                            <Globe size={20} strokeWidth={1.5} />
                        </button>
                        <button className="btn-login">تسجيل الدخول</button>
                    </div>
                </div>
            )}
        </>
    )
}
