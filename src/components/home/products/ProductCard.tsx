import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Eye, ShoppingCart } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'

import type { Product } from '@/types/product'
import AddToCartButton from '@/components/cart/AddToCartButton'
import { useState } from 'react'
import { getFullImageUrl } from '@/lib/utils'
import {
  translateCategory,
  translateProductName,
  translateDescription
} from '@/lib/translate'
import { getProductUrl } from '@/lib/slug'

interface ProductCardProps {
  product: Product
  index: number
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  // image fix
  const productImage = (() => {
    if (Array.isArray(product.images) && product.images.length > 0) {
      const first = product.images[0];
      const url = typeof first === 'string' ? first : first.url;
      return getFullImageUrl(url);
    }
    return '/images/geld.png';
  })();

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.1,
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative h-full"
      whileHover={{
        y: -15,
        transition: { type: 'spring', stiffness: 300, damping: 25 },
      }}
    >
      <div className="relative z-10 bg-gradient-to-b from-white/95 to-white/80 rounded-2xl shadow-xl overflow-hidden h-full flex flex-col">
        {/* image */}
        <Link
          to={getProductUrl(product.name, product.id)}
          className="block relative aspect-[3/4] overflow-hidden"
        >
          <motion.div
            animate={{ scale: isHovered ? 1.08 : 1 }}
            transition={{ duration: 0.7 }}
            className="relative h-full w-full"
          >
            <img
              src={productImage}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </motion.div>
        </Link>

        {/* content */}
        <div className="p-5 flex flex-col flex-grow">
          <span className="text-xs text-amber-700 mb-2">
            {translateCategory(product.category)}
          </span>

          <h3 className="text-xl font-bold mb-3 line-clamp-2">
            {translateProductName(product.name)}
          </h3>

          <p className="text-sm text-gray-600 mb-4 line-clamp-2 flex-grow">
            {translateDescription(product.description || '')}
          </p>

          <div className="mt-auto pt-4 border-t border-amber-100/50">
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl font-bold text-amber-700">
                {(product.currentPrice || 0).toLocaleString()} ج.م
              </span>
            </div>

            <div className="flex gap-3">
              <a
                href={`https://wa.me/201032578410?text=${encodeURIComponent(`السلام عليكم، أريد الاستفسار عن المنتج: ${translateProductName(product.name)}\nالرابط: ${window.location.origin}${getProductUrl(product.name, product.id)}`)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-green-500 rounded-xl text-sm font-bold text-green-600 hover:bg-green-50 transition-colors"
              >
                <FaWhatsapp className="w-5 h-5" />
                واتساب
              </a>

              <AddToCartButton
                product={product}
                className="flex-1 py-3 rounded-xl font-bold"
                size="md"
              >
                <div className="flex items-center justify-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  أضف للسلة
                </div>
              </AddToCartButton>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

