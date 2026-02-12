// Re-export canonical Product types from product.ts
export type { Product, ProductImage, ProductFormData } from './product';

// Category Types
export interface Category {
  id: string;
  name: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryFormData {
  name: string;
  imageFile: File | null;
}

// Blog Types
export interface BlogPost {
  id: string;
  title: string;
  content: string;
  featuredImage: string;
  categories: string[];
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  slug: string;
  status: 'draft' | 'published' | 'scheduled';
  publishDate: string;
  authorId: string;
  commentsEnabled: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

// Settings Types
export interface SocialMediaLink {
  platform: string;
  url: string;
  isVisible: boolean;
}

export interface PhoneNumber {
  id: string;
  number: string;
  label: string;
  hasWhatsApp: boolean;
}

export interface EmailAddress {
  id: string;
  email: string;
  label: string;
  isPrimary: boolean;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isMainBranch: boolean;
  googleMapsUrl?: string;
}

export interface BusinessHours {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface GeneralSettings {
  appName: string;
  tagline: string;
  logoLight: string;
  logoDark: string;
  favicon: string;
  defaultLanguage: 'ar' | 'en';
  defaultCurrency: string;
  timezone: string;
  dateFormat: string;
  numberFormat: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  newOrders: boolean;
  lowStockAlerts: boolean;
  newComments: boolean;
  newUserRegistrations: boolean;
  systemUpdates: boolean;
}

export interface ThemeSettings {
  mode: 'light' | 'dark';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  direction: 'rtl' | 'ltr';
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large';
  spacing: 'compact' | 'comfortable';
}

// Table & Filter Types
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Currency options
export const CURRENCY_OPTIONS = [
  { value: 'EGP', label: 'جنيه مصري (EGP)' },
  { value: 'USD', label: 'دولار أمريكي ($)' },
];

export const DELIVERY_UNIT_OPTIONS = [
  { value: 'days', label: 'يوم' },
];

export const WEIGHT_UNIT_OPTIONS = [
  { value: 'kg', label: 'كيلوجرام (كجم)' },
];

export const DIMENSION_UNIT_OPTIONS = [
  { value: 'cm', label: 'سنتيمتر (سم)' },
];

export const PHONE_LABEL_OPTIONS = [
  { value: 'رئيسي', label: 'رئيسي' },
  { value: 'مبيعات', label: 'مبيعات' },
  { value: 'دعم فني', label: 'دعم فني' },
  { value: 'طوارئ', label: 'طوارئ' },
];

export const EMAIL_LABEL_OPTIONS = [
  { value: 'info', label: 'معلومات' },
  { value: 'support', label: 'دعم' },
  { value: 'sales', label: 'مبيعات' },
];

export const DAYS_OF_WEEK = [
  { value: 'sunday', label: 'الأحد' },
  { value: 'monday', label: 'الإثنين' },
  { value: 'tuesday', label: 'الثلاثاء' },
  { value: 'wednesday', label: 'الأربعاء' },
  { value: 'thursday', label: 'الخميس' },
  { value: 'friday', label: 'الجمعة' },
  { value: 'saturday', label: 'السبت' },
];

export const SOCIAL_PLATFORMS = [
  { id: 'facebook', label: 'فيسبوك', icon: 'Facebook' },
  { id: 'instagram', label: 'انستجرام', icon: 'Instagram' },
  { id: 'twitter', label: 'تويتر/X', icon: 'Twitter' },
  { id: 'linkedin', label: 'لينكد إن', icon: 'Linkedin' },
  { id: 'youtube', label: 'يوتيوب', icon: 'Youtube' },
  { id: 'tiktok', label: 'تيك توك', icon: 'Music2' },
  { id: 'whatsapp', label: 'واتساب', icon: 'MessageCircle' },
  { id: 'snapchat', label: 'سناب شات', icon: 'Camera' },
  { id: 'pinterest', label: 'بنترست', icon: 'Image' },
  { id: 'telegram', label: 'تيليجرام', icon: 'Send' },
];
