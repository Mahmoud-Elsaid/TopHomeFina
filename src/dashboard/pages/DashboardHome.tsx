import { useEffect, useState } from 'react';
import {
  Package,
  FolderOpen,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Badge } from '@/dashboard/components/ui/badge';

import { useProducts } from '@/dashboard/hooks/queries/useProducts';
import { useCategories } from '@/dashboard/hooks/queries/useCategories';

// Remove API_BASE_URL constant as hooks handle it
// const API_BASE_URL = 'https://tophomedev.runasp.net/api';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  originalPrice: number;
  currentPrice: number;
  currency: string;
  stockQuantity: number;
  images: Array<{ id: number; url: string; alt: string }>;
}

interface Category {
  id: number;
  name: string;
  categoryUrl: string;
  productCount: number;
}

export function DashboardHome() {
  const { data: productsData, isLoading: isLoadingProducts } = useProducts({
    pageIndex: 1,
    pageSize: 6,
    sorting: 'newest'
  });

  const { data: categoriesData, isLoading: isLoadingCategories } = useCategories({
    pageIndex: 1,
    pageSize: 10
  });

  const products = productsData?.items || [];
  const categories = categoriesData?.items || [];
  const totalProducts = productsData?.count || 0;
  const totalCategories = categoriesData?.count || 0;

  const loading = isLoadingProducts || isLoadingCategories;

  const stats = [
    {
      title: 'إجمالي المنتجات',
      value: totalProducts,
      icon: Package,
      change: '+12%',
      changeType: 'positive' as const,
      color: 'bg-primary',
    },
    {
      title: 'الفئات',
      value: totalCategories,
      icon: FolderOpen,
      change: '+2',
      changeType: 'positive' as const,
      color: 'bg-accent',
    },
  ];

  // Get first 5 products
  const recentProducts = products.slice(0, 5);

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'نفد', className: 'badge-destructive' };
    if (quantity <= 5) return { label: 'منخفض', className: 'badge-warning' };
    return { label: 'متوفر', className: 'badge-success' };
  };

  const calculateDiscount = (original: number, current: number) => {
    if (original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground">
          مرحباً بك في لوحة إدارة المتجر
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp
                      className={`w-4 h-4 ${stat.changeType === 'positive'
                        ? 'text-success'
                        : stat.changeType === 'negative'
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                        }`}
                    />
                    <span
                      className={`text-sm font-medium ${stat.changeType === 'positive'
                        ? 'text-success'
                        : stat.changeType === 'negative'
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                        }`}
                    >
                      {stat.change}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      هذا الشهر
                    </span>
                  </div>
                </div>
                <div
                  className={`${stat.color} p-3 rounded-xl text-white shadow-soft`}
                >
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Products */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              أحدث المنتجات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProducts.length > 0 ? (
                recentProducts.map((product) => {
                  const status = getStockStatus(product.stockQuantity);
                  const discount = calculateDiscount(
                    product.originalPrice,
                    product.currentPrice
                  );

                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0].url.startsWith('http')
                              ? product.images[0].url
                              : `https://tophomedev.runasp.net${product.images[0].url}`}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{product.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-bold text-primary">
                            {product.currentPrice.toLocaleString()} {product.currency}
                          </span>
                          {discount > 0 && (
                            <>
                              <span className="text-xs text-muted-foreground line-through">
                                {product.originalPrice.toLocaleString()}
                              </span>
                              <Badge variant="secondary" className="text-xs">
                                -{discount}%
                              </Badge>
                            </>
                          )}
                        </div>
                      </div>
                      <Badge variant="outline" className={status.className}>
                        {status.label}
                      </Badge>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-8">لا توجد منتجات</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Categories Overview */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-accent" />
              الفئات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.length > 0 ? (
                categories.map((category) => {
                  const imageUrl = category.categoryUrl?.startsWith('http')
                    ? category.categoryUrl
                    : `https://tophomedev.runasp.net${category.categoryUrl}`;

                  return (
                    <div
                      key={category.id}
                      className="group flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary hover:shadow-soft transition-all cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        {category.categoryUrl ? (
                          <img
                            src={imageUrl}
                            alt={category.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FolderOpen className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm group-hover:text-primary transition-colors">
                          {category.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {category.productCount} منتج
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-8 col-span-2">لا توجد فئات</p>
              )}
            </div>
            {/* View All Categories Button */}
            <div className="mt-4 pt-4 border-t">
              <a
                href="/categories"
                className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                عرض جميع الفئات ({totalCategories})
                <FolderOpen className="w-4 h-4" />
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'إضافة منتج جديد', icon: Package, href: '/products/new', color: 'bg-primary' },
              { title: 'إضافة فئة جديدة', icon: FolderOpen, href: '/categories/new', color: 'bg-accent' },
              { title: 'كتابة مقال', icon: Eye, href: '/blog/new', color: 'bg-info' },
              { title: 'إعدادات المتجر', icon: Users, href: '/settings/general', color: 'bg-warning' },
            ].map((action) => (
              <a
                key={action.title}
                href={action.href}
                className="flex items-center gap-3 p-4 rounded-xl border border-border hover:border-primary hover:shadow-soft transition-all group"
              >
                <div
                  className={`${action.color} p-2 rounded-lg text-white group-hover:scale-110 transition-transform`}
                >
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="font-medium group-hover:text-primary transition-colors">
                  {action.title}
                </span>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
