// components/products/ProductDetailClient.tsx

import { useState, type MouseEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import type { Product } from '@/types/product';
import { Star, Truck, ShieldCheck, Package, Palette, Ruler, ShoppingCart, ArrowRight, CheckCircle2, Plus, Minus } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import { getFullImageUrl } from '@/lib/utils';
import {
  translateCategory,
  translateProductName,
  translateFeatures,
  translateMaterial,
  translateColor,
  translateDescription,
} from '@/lib/translate';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { reviewService } from '@/services/review.service';
import { toast } from 'react-hot-toast';

// Import Swiper
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

interface ProductDetailClientProps {
  product: Product;
}

const ZoomableImage = ({ src, alt }: { src: string; alt: string; priority?: boolean }) => {
  const [zoom, setZoom] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setPosition({ x, y });
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden cursor-crosshair bg-white"
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={handleMouseMove}
    >
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 ease-out"
        style={{
          transformOrigin: `${position.x}% ${position.y}%`,
          transform: zoom ? 'scale(2)' : 'scale(1)',
        }}
      />
    </div>
  );
};

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  const { addToCart } = useCartQuery();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0
    }).format(price);
  };

  const getInitialImages = () => {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images.map(img => {
        if (typeof img === 'string') return img;
        return (img as any).url;
      }).filter((url: string) => url && url.trim() !== '');
    }
    const singleImage = (product as any).image || (product as any).pictureUrl || (product as any).thumbnailUrl;
    if (singleImage) return [singleImage];
    return [];
  };

  const displayImages = getInitialImages().map((img: string) => getFullImageUrl(img));
  const hasDiscount = product.discountPercentage > 0;

  const specs = [
    { label: 'الخامة', value: translateMaterial(product.material), icon: Package },
    { label: 'اللون', value: translateColor(product.color), icon: Palette },
    { label: 'الأبعاد', value: `${product.width || 0}×${product.height || 0}×${product.depth || 0} سم`, icon: Ruler },
    { label: 'وقت التوصيل', value: `${product.deliveryDays || 14} يوم`, icon: Truck },
  ].filter(spec => spec.value && spec.value !== '');

  const productName = translateProductName(product.name) || 'منتج بدون اسم';
  const productDescription = translateDescription(product.description) || 'لا يوجد وصف متوفر للمنتج.';
  const productFeatures = translateFeatures(product.features) || [];
  const productCategory = translateCategory(product.category) || 'غير مصنف';

  const handleAddToCart = async () => {
    try {
      setIsAddingToCart(true);
      const basketItem = {
        id: typeof product.id === 'string' ? parseInt(product.id) : product.id,
        productName: productName,
        price: product.currentPrice,
        pictureUrl: displayImages[0] || '',
        category: product.category || 'General',
      };

      const success = await addToCart(basketItem, quantity);
      if (success) {
        toast.success('تمت إضافة المنتج للسلة');
      } else {
        toast.error('فشل إضافة المنتج للسلة');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error('حدث خطأ أثناء الإضافة للسلة');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleRating = async (rating: number) => {
    if (!isAuthenticated || !token) {
      toast.error('يجب تسجيل الدخول لتقييم المنتج');
      navigate('/login');
      return;
    }

    try {
      const reviewText = window.prompt('أضف تعليقاً على تقييمك (اختياري):', '') || '';

      await reviewService.addReview(
        product.id,
        rating,
        reviewText,
        token
      );
      setUserRating(rating);
      toast.success('تم إضافة تقييمك بنجاح');
    } catch (error) {
      console.error('Rating error:', error);
      toast.error('فشل إضافة التقييم. ربما قمت بتقييم هذا المنتج مسبقاً.');
    }
  };

  // SEO data
  const seoTitle = product.seo?.title || productName;
  const seoDescription = product.seo?.metaDescription || productDescription.substring(0, 160);
  const seoImage = product.seo?.mainImage || displayImages[0] || '';
  const seoUrl = product.seo?.canonicalUrl || product.seo?.fullUrl || `${window.location.origin}/product/${product.id}`;
  const seoKeywords = product.seo?.metaTags?.join(', ') || `${productName}, ${productCategory}, أثاث, TOP HOME`;

  return (
    <>
      <Helmet>
        {/* Primary Meta Tags */}
        <title>{seoTitle} | TOP HOME</title>
        <meta name="title" content={seoTitle} />
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={seoKeywords} />
        {product.seo?.index === false && <meta name="robots" content="noindex, nofollow" />}
        {product.seo?.canonicalUrl && <link rel="canonical" href={product.seo.canonicalUrl} />}

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="product" />
        <meta property="og:url" content={seoUrl} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:image" content={seoImage} />
        <meta property="og:site_name" content="TOP HOME" />
        <meta property="og:locale" content="ar_EG" />

        {/* Product-specific Open Graph */}
        <meta property="product:price:amount" content={product.currentPrice.toString()} />
        <meta property="product:price:currency" content={product.currency} />
        <meta property="product:availability" content={product.inStock ? 'in stock' : 'out of stock'} />
        <meta property="product:condition" content="new" />
        <meta property="product:brand" content="TOP HOME" />
        <meta property="product:category" content={productCategory} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={seoUrl} />
        <meta property="twitter:title" content={seoTitle} />
        <meta property="twitter:description" content={seoDescription} />
        <meta property="twitter:image" content={seoImage} />

        {/* Additional SEO */}
        <meta name="author" content="TOP HOME" />
        <meta name="language" content="Arabic" />
        <meta name="revisit-after" content="7 days" />

        {/* JSON-LD Structured Data for Rich Snippets */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": productName,
            "image": displayImages,
            "description": productDescription,
            "brand": {
              "@type": "Brand",
              "name": "TOP HOME"
            },
            "offers": {
              "@type": "Offer",
              "url": seoUrl,
              "priceCurrency": product.currency,
              "price": product.currentPrice,
              "priceValidUntil": new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              "availability": product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              "itemCondition": "https://schema.org/NewCondition"
            },
            "aggregateRating": product.rating > 0 ? {
              "@type": "AggregateRating",
              "ratingValue": product.rating,
              "bestRating": "5",
              "worstRating": "1"
            } : undefined,
            "category": productCategory,
            "material": translateMaterial(product.material),
            "color": translateColor(product.color),
            "weight": {
              "@type": "QuantitativeValue",
              "value": product.weight,
              "unitCode": "KGM"
            }
          })}
        </script>
      </Helmet>

      <div className="flex flex-col gap-8 sm:gap-12">
        {/* Back Button & Breadcrumbs */}
        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-start"
          >
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-md border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-wood-brown/30 transition-all duration-300"
            >
              <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center group-hover:bg-wood-brown group-hover:text-white transition-colors duration-300">
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </div>
              <span className="text-sm font-bold text-gray-600 group-hover:text-wood-brown transition-colors">عـودة</span>
            </button>
          </motion.div>

          <Breadcrumbs
            items={[
              { label: 'المنتجات', href: '/products' },
              { label: productCategory, href: `/products?category=${product.category}` },
              { label: productName }
            ]}
            className="px-2"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Gallery Section with Zoom */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-gray-100 shadow-sm z-10">
              {displayImages.length > 0 ? (
                <Swiper
                  modules={[Navigation, Pagination, Thumbs, EffectFade]}
                  effect="fade"
                  navigation
                  pagination={{ clickable: true }}
                  thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                  className="h-full w-full parent-swiper"
                >
                  {displayImages.map((img: string, idx: number) => (
                    <SwiperSlide key={idx} className="h-full w-full">
                      <ZoomableImage src={img} alt={`${productName} ${idx + 1}`} priority={idx === 0} />
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-gray-100 text-gray-400">
                  <span>لا توجد صور متاحة</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {displayImages.length > 1 && (
              <div className="hidden sm:block">
                <Swiper
                  onSwiper={setThumbsSwiper}
                  spaceBetween={12}
                  slidesPerView={4}
                  watchSlidesProgress
                  className="thumbs-swiper"
                >
                  {displayImages.map((img: string, idx: number) => (
                    <SwiperSlide key={idx} className="cursor-pointer rounded-xl overflow-hidden border-2 border-transparent swiper-slide-thumb-active:border-[#D4AF37]">
                      <div className="relative aspect-square">
                        <img
                          src={img}
                          alt={`صورة مصغرة ${idx + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex flex-col text-right">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full text-xs font-bold">
                {productCategory}
              </div>

              {/* Interactive Rating */}
              <div className="flex items-center gap-1" dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-5 h-5 ${(hoverRating || userRating || product.rating) >= star
                        ? 'text-[#D4AF37] fill-[#D4AF37]'
                        : 'text-gray-300'
                        }`}
                    />
                  </button>
                ))}
                <span className="text-sm font-bold text-gray-600 ml-1">({product.rating || 5.0})</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {productName}
            </h1>

            <div className="flex flex-row-reverse items-center justify-start gap-4 mb-6">
              <span className="text-4xl font-black text-[#D4AF37]">
                {formatPrice(product.currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
                    وفر {product.discountPercentage}%
                  </span>
                </>
              )}
            </div>

            {specs.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mb-8">
                {specs.map((spec, i) => (
                  <div key={i} className="flex flex-row-reverse items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <spec.icon className="w-5 h-5 text-[#D4AF37] shrink-0" />
                    <div className="text-right">
                      <p className="text-[10px] text-gray-500 font-bold uppercase">{spec.label}</p>
                      <p className="text-sm font-bold text-gray-900">{spec.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">الوصف</h3>
              <p className="text-gray-600 leading-relaxed text-base whitespace-pre-line">
                {productDescription}
              </p>
            </div>

            {/* Features */}
            {productFeatures.length > 0 && (
              <div className="mb-10">
                <h3 className="font-bold text-gray-900 mb-4 text-lg">المميزات</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {productFeatures.map((f: string, i: number) => (
                    <div key={i} className="flex flex-row-reverse items-center gap-2 text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                      <span className="text-sm font-medium">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Add to Cart Button */}
            <div className="hidden sm:flex flex-col gap-4 mt-auto">
              <div className="flex items-center gap-4">
                <span className="font-bold text-gray-700">الكمية:</span>
                <div className="flex items-center gap-1 bg-gray-50 rounded-2xl p-1 border border-gray-100">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-charcoal hover:text-wood-brown hover:shadow-md transition-all disabled:opacity-30"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-12 text-center font-black text-charcoal text-lg">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-charcoal hover:text-wood-brown hover:shadow-md transition-all"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="w-full py-5 rounded-2xl text-lg font-bold bg-[#1B2A4A] text-white hover:bg-[#1B2A4A]/90 transition-colors flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isAddingToCart ? (
                  <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ShoppingCart size={24} />
                )}
                {isAddingToCart ? 'جاري الإضافة...' : 'إضافة للسلة'}
              </button>

              <a
                href={`https://wa.me/201032578410?text=${encodeURIComponent(`السلام عليكم، أريد الاستفسار عن المنتج: ${productName}\nالرابط: ${window.location.origin}/product/${product.id}`)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 rounded-2xl text-lg font-bold bg-green-50 text-green-600 border border-green-200 hover:bg-green-100 transition-colors flex items-center justify-center gap-3"
              >
                <FaWhatsapp size={24} />
                استفسر عبر واتساب
              </a>
            </div>
          </div>
        </div>

        {/* Trust & Policy Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-12 border-y border-gray-100">
          <div className="flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-gray-50 shadow-sm">
            <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mb-4">
              <Truck className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">توصيل منزلي</h4>
            <p className="text-sm text-gray-500">نوفر خدمة التوصيل والتركيب لجميع المحافظات</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-gray-50 shadow-sm">
            <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">ضمان حقيقي</h4>
            <p className="text-sm text-gray-500">ضمان لمدة سنتين على جميع العيوب المصنعية</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-gray-50 shadow-sm">
            <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">سياسة الاسترجاع</h4>
            <p className="text-sm text-gray-500">يمكنك فحص المنتج عند الاستلام للتأكد من الجودة</p>
          </div>
        </div>

        {/* Sticky Mobile Add to Cart */}
        <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-lg border-t border-gray-100 z-50 flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="flex-1 py-3.5 rounded-xl font-bold text-base bg-[#1B2A4A] text-white hover:bg-[#1B2A4A]/90 transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-70"
          >
            {isAddingToCart ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ShoppingCart size={20} />
            )}
            {isAddingToCart ? 'إضافة...' : 'للسلة'}
          </button>

          <a
            href={`https://wa.me/201032578410?text=${encodeURIComponent(`السلام عليكم، أريد الاستفسار عن المنتج: ${productName}\nالرابط: ${window.location.origin}/product/${product.id}`)}`}
            target="_blank"
            rel="noreferrer"
            className="flex-[0.4] py-3.5 rounded-xl font-bold text-base bg-green-50 text-green-600 border border-green-200 hover:bg-green-100 transition-colors flex items-center justify-center"
          >
            <FaWhatsapp size={24} />
          </a>
        </div>
      </div>
  </>
  );
}