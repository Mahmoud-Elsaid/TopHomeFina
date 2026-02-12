import HeroSection from '@/components/home/HeroSection'
import BrandShowcase from '@/components/home/BrandShowcase'
import CategoriesSection from '@/components/home/CategoriesSection'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import WhyTopHome from '@/components/home/WhyTopHome'
import WhatsAppCTA from '@/components/home/WhatsAppCTA'

export default function HomePage() {
    return (
        <>
            <HeroSection />
            <BrandShowcase />
            <CategoriesSection />
            <FeaturedProducts />
            <WhyTopHome />
            <WhatsAppCTA />
        </>
    )
}
