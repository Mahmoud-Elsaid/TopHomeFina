// lib/constants.ts
import type { Product, Category } from '@/types/product'

import living from '@/assets/living.png'
import sleeping from '@/assets/Sleeping.png'
import eat from '@/assets/eat.png'
import mkatb from '@/assets/mkatb.png'
import kharegya from '@/assets/kharegya.png'
import aksesorat from '@/assets/aksesorat.png'
import geld from '@/assets/geld.png'

export const PHONE_NUMBER = '+201234567890'
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL !== undefined && import.meta.env.VITE_API_BASE_URL !== null)
  ? import.meta.env.VITE_API_BASE_URL
  : 'https://tophomedev.runasp.net';

export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net';

export const categories: Category[] = [
  {
    id: 'living-room',
    name: 'غرف المعيشة',
    count: 24,
    description: 'كنبات وطاولات وديكورات غرف المعيشة',
    image: living,
  },
  {
    id: 'bedroom',
    name: 'غرف النوم',
    count: 18,
    description: 'أسرّة وخزائن وطاولات جانبية',
    image: sleeping,
  },
  {
    id: 'dining',
    name: 'طاولات الطعام',
    count: 12,
    description: 'طاولات وكراسي غرف الطعام',
    image: eat,
  },
  {
    id: 'office',
    name: 'أثاث المكاتب',
    count: 8,
    description: 'مكاتب وكراسي ووحدات تخزين',
    image: mkatb,
  },
  {
    id: 'outdoor',
    name: 'أثاث خارجي',
    count: 6,
    description: 'أثاث الحدائق والشرفات',
    image: kharegya,
  },
  {
    id: 'accessories',
    name: 'اكسسوارات',
    count: 15,
    description: 'إكسسوارات وديكورات منزلية',
    image: aksesorat,
  },
]

export const productsList: Product[] = [
  {
    id: '1',
    name: 'كنبة فاخرة من الجلد الطبيعي',
    description: 'كنبة فاخرة مصنوعة من أفضل أنواع الجلد الطبيعي، مصممة لتوفير أقصى درجات الراحة مع الحفاظ على الأناقة. تأتي بضمان 3 سنوات.',
    category: 'living-room',
    material: 'جلد طبيعي - خشب زان',
    weight: 85,
    weightUnit: 'كجم',
    width: 220,
    depth: 95,
    height: 85,
    dimensionUnit: 'سم',
    deliveryDays: 7,
    deliveryUnit: 'أيام عمل',
    originalPrice: 29999,
    currentPrice: 24999,
    discountAmount: 5000,
    discountPercentage: 17,
    currency: 'ج.م',
    stockQuantity: 12,
    inStock: true,
    color: 'أسود',
    images: [
      geld,
      living,
    ],
    features: [
      'تصميم مريح يدعم الظهر',
      'مواد عالية الجودة',
      'سهلة التنظيف والصيانة',
      'ضمان 3 سنوات',
    ],
    rating: 4.8,
  },
  {
    id: '2',
    name: 'سرير فخم من الخشب الطبيعي',
    description: 'سرير فاخر مصنوع من خشب طبيعي عالي الجودة، مصممة لتوفير نوم مريح وثبات عالي مع تصميم أنيق يناسب غرف النوم الحديثة.',
    category: 'bedroom',
    material: 'خشب طبيعي - قماش مبطن',
    weight: 90,
    weightUnit: 'كجم',
    width: 200,
    depth: 160,
    height: 110,
    dimensionUnit: 'سم',
    deliveryDays: 7,
    deliveryUnit: 'أيام عمل',
    originalPrice: 29999,
    currentPrice: 24999,
    discountAmount: 5000,
    discountPercentage: 17,
    currency: 'ج.م',
    stockQuantity: 12,
    inStock: true,
    color: 'بني',
    images: [
      sleeping,
      sleeping,
    ],
    features: [
      'تصميم مريح يدعم الظهر',
      'هيكل قوي وثابت',
      'تشطيب عالي الجودة',
      'ضمان 3 سنوات',
    ],
    rating: 4.8,
  },
  {
    id: '3',
    name: 'طاولة طعام خشبية حديثة',
    description: 'طاولة طعام أنيقة تتسع لـ 6 أشخاص، مصنوعة من خشب البلوط المتين بتصميم عصري يضيف لمسة من الرقي لغرفة الطعام.',
    category: 'dining',
    material: 'خشب بلوط طبيعي',
    weight: 45,
    weightUnit: 'كجم',
    width: 180,
    depth: 90,
    height: 75,
    dimensionUnit: 'سم',
    deliveryDays: 10,
    deliveryUnit: 'أيام عمل',
    originalPrice: 15000,
    currentPrice: 12500,
    discountAmount: 2500,
    discountPercentage: 16,
    currency: 'ج.م',
    stockQuantity: 5,
    inStock: true,
    color: 'بيج',
    images: [
      eat,
      eat,
    ],
    features: [
      'هيكل متين من خشب البلوط',
      'سطح مقاوم للخدش',
      'سهلة التجميع',
    ],
    rating: 4.5,
  },
  {
    id: '4',
    name: 'كرسي مكتب مريح',
    description: 'كرسي مكتب هندسي مصمم لتوفير الدعم الكامل للظهر والرقبة خلال ساعات العمل الطويلة. قابل للتعديل بالكامل.',
    category: 'office',
    material: 'شبك هوائي - معدن',
    weight: 15,
    weightUnit: 'كجم',
    width: 65,
    depth: 60,
    height: 120,
    dimensionUnit: 'سم',
    deliveryDays: 3,
    deliveryUnit: 'أيام عمل',
    originalPrice: 4500,
    currentPrice: 3900,
    discountAmount: 600,
    discountPercentage: 13,
    currency: 'ج.م',
    stockQuantity: 20,
    inStock: true,
    color: 'رمادي',
    images: [
      mkatb,
      mkatb,
    ],
    features: [
      'دعم قابل للتعديل للظهر',
      'مسند رأس مريح',
      'عجلات صامتة وناعمة',
    ],
    rating: 4.9,
  },
  {
    id: '5',
    name: 'طقم جلسة حدائق فاخر',
    description: 'طقم خارجي مقاوم للعوامل الجوية، يتكون من كنبة وطاولتين وكراسي جانبية، مثالي للمساحات المفتوحة والشرفات.',
    category: 'outdoor',
    material: 'راتان صناعي - ألمنيوم',
    weight: 60,
    weightUnit: 'كجم',
    width: 300,
    depth: 200,
    height: 80,
    dimensionUnit: 'سم',
    deliveryDays: 14,
    deliveryUnit: 'أيام عمل',
    originalPrice: 18000,
    currentPrice: 16200,
    discountAmount: 1800,
    discountPercentage: 10,
    currency: 'ج.م',
    stockQuantity: 4,
    inStock: true,
    color: 'أبيض',
    images: [
      kharegya,
      kharegya,
    ],
    features: [
      'مقاوم للشمس والرطوبة',
      'وسائد قابلة للغسل',
      'وزن خفيف وسهل النقل',
    ],
    rating: 4.7,
  },
  {
    id: '6',
    name: 'ساعة حائط كلاسيكية',
    description: 'ساعة حائط خشبية بتصميم كلاسيكي رائع تعطي انطباعاً بالفخامة في أي ركن توضع فيه.',
    category: 'accessories',
    material: 'خشب - زجاج',
    weight: 2,
    weightUnit: 'كجم',
    width: 40,
    depth: 5,
    height: 40,
    dimensionUnit: 'سم',
    deliveryDays: 2,
    deliveryUnit: 'أيام عمل',
    originalPrice: 1200,
    currentPrice: 950,
    discountAmount: 250,
    discountPercentage: 20,
    currency: 'ج.م',
    stockQuantity: 50,
    inStock: true,
    color: 'ذهبي',
    images: [
      aksesorat,
      aksesorat,
    ],
    features: [
      'ماكينة صامتة تماماً',
      'سهلة التعليق',
      'بطارية تدوم طويلاً',
    ],
    rating: 4.6,
  }
]

export const trustPoints = [
  {
    title: 'جودة لا تُضاهى',
    description: 'نستخدم أفضل المواد الخام في تصنيع أثاثنا',
    icon: 'Quality',
  },
  {
    title: 'تصميمات حصرية',
    description: 'كل قطعة مصممة بعناية لتلبي ذوقك الرفيع',
    icon: 'Design',
  },
  {
    title: 'توصيل سريع',
    description: 'نضمن وصول منتجاتك في الوقت المحدد',
    icon: 'Delivery',
  },
  {
    title: 'ضمان 5 سنوات',
    description: 'ثقة في منتجاتنا مع ضمان ممتد',
    icon: 'Warranty',
  },
]

export const navigationLinks = [
  { name: 'الرئيسية', href: '/' },
  { name: 'المنتجات', href: '/products' },
]