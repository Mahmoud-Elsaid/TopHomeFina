// components/products/ProductCard.tsx

import { memo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Info, Heart } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import type { Product } from '@/types/product'
import { formatPrice, getFullImageUrl, cn } from '@/lib/utils'
import { translateProductName, translateCategory } from '@/lib/translate'
import AddToCartButton from '@/components/cart/AddToCartButton'
import { useWishlistQuery } from '@/hooks/queries/useWishlistQuery'
import { useAuth } from '@/hooks/useAuth'
import { getProductUrl } from '@/lib/slug'

interface ProductCardProps {
  product: Product
}

const ProductCard = memo(({ product }: ProductCardProps) => {
  const [isHovered, setIsHovered] = useState(false)
  const { toggleWishlist, isInWishlist } = useWishlistQuery()
  // const { isAuthenticated, token, isLoading: isAuthLoading } = useAuth()
  // Actually hook usage in handlers or effect is better if we want to redirect
  // But here we check auth in onClick.
  const auth = useAuth();

  const navigate = useNavigate()

  const isFavorite = isInWishlist(product.id)

  // Clean URL generation for client side
  // getProductUrl returns /products/slug-id. Next.js Link works with that.
  // React Router Link also works with that.

  const mainImage = getFullImageUrl(product.images?.[0])
  const hoverImage = getFullImageUrl(product.images?.[1] || product.images?.[0])
  const hasDiscount = product.originalPrice > product.currentPrice
  const discountPercentage = hasDiscount
    ? Math.round(((product.originalPrice - product.currentPrice) / product.originalPrice) * 100)
    : 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative h-full flex flex-col bg-white rounded-[16px] border border-[#EDEDED] p-0 overflow-hidden hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition-shadow duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badges */}
      <div className="absolute top-5 right-5 z-20 flex flex-col gap-1.5">
        {hasDiscount && (
          <motion.span
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm"
          >
            خصم {discountPercentage}%
          </motion.span>
        )}
        {product.inStock && (
          <motion.span
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-green-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm"
          >
            متوفر
          </motion.span>
        )}
      </div>

      {/* Wishlist Heart - Top Left */}
      <div className="absolute top-5 left-5 z-20">
        <motion.button
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Check auth
            const canUseWishlist = !auth.isLoading && auth.isAuthenticated && auth.token
            if (!canUseWishlist) {
              navigate('/login')
              return
            }
            toggleWishlist(product);
          }}
          className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center transition-all bg-white/80 backdrop-blur-md shadow-sm border border-gray-100",
            isFavorite ? "text-red-500" : "text-gray-400 hover:text-red-400"
          )}
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        >
          <Heart
            size={14}
            className={cn("transition-all", isFavorite ? "fill-current" : "")}
          />
        </motion.button>
      </div>

      {/* Image Container */}
      <Link
        to={getProductUrl(product.name, product.id)}
        className="relative h-[200px] w-full block focus:ring-2 focus:ring-wood-brown outline-none"
        aria-label={`عرض تفاصيل ${translateProductName(product.name)}`}
      >
        <img
          src={mainImage}
          alt={translateProductName(product.name)}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:opacity-0"
          loading="lazy"
        />
        <img
          src={hoverImage}
          alt={`${translateProductName(product.name)} - منظر بديل`}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700 opacity-0 group-hover:opacity-100 group-hover:scale-105"
        />

        {/* Quick View Overlay on Hover (Desktop) */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/10 backdrop-blur-[2px] hidden sm:flex items-center justify-center"
            >
              <div className="w-8 h-8 rounded-full bg-white text-wood-brown flex items-center justify-center shadow-xl">
                <Info size={16} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-grow text-right p-[14px] pt-4">
        {/* Category & Rating */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-[13px] text-[#777]">
            {translateCategory(product.category)}
          </span>
          {product.rating > 0 && (
            <div className="flex items-center gap-0.5" aria-label={`تقييم: ${product.rating} من 5`}>
              <Star size={12} className="text-[#D4AF37] fill-[#D4AF37]" aria-hidden="true" />
              <span className="text-[12px] font-bold text-gray-700">{product.rating}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-[15px] font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-wood-brown transition-colors leading-[1.5]">
          <Link
            to={getProductUrl(product.name, product.id)}
            className="focus:underline outline-none"
          >
            {translateProductName(product.name)}
          </Link>
        </h3>

        {/* Price Section */}
        <div className="mb-3">
          <div className="flex items-center justify-start gap-2">
            <span className="text-lg font-bold text-wood-brown">
              {formatPrice(product.currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[13px] text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <AddToCartButton
            product={product}
            className="flex-1 h-[40px] rounded-[12px] font-semibold text-[13px] bg-wood-brown hover:bg-wood-brown/90 text-white"
            size="sm"
          />
          <a
            href={`https://wa.me/201032578410?text=${encodeURIComponent(`السلام عليكم، أريد الاستفسار عن المنتج: ${translateProductName(product.name)}\nالرابط: ${window.location.origin}${getProductUrl(product.name, product.id)}`)}`}
            target="_blank"
            rel="noreferrer"
            className="flex-[0.4] h-[40px] flex items-center justify-center rounded-[12px] bg-green-50 text-green-600 border border-green-200 hover:bg-green-100 transition-colors"
            title="استفسر عبر واتساب"
          >
            <FaWhatsapp size={20} />
          </a>
        </div>
      </div>
    </motion.div>
  )
})

ProductCard.displayName = 'ProductCard'

export default ProductCard