'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface Product {
  id: string
  title: string
  description: string
  category: string
  images: Array<{
    url: string
    thumbnailUrl: string
  }>
  listings: Array<{
    id: string
    price: number
    quantity: number
    seller: {
      username: string
      profile: {
        sellerRating: number
      }
    }
  }>
}

export default function ListingsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/products?take=20`)
      const data = await res.json()
      setProducts(data.products || [])
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false
    if (filters.minPrice || filters.maxPrice) {
      const listing = product.listings[0]
      if (!listing) return false
      if (filters.minPrice && listing.price < Number(filters.minPrice)) return false
      if (filters.maxPrice && listing.price > Number(filters.maxPrice)) return false
    }
    return true
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            CollectHub
          </Link>
          <nav className="flex gap-6">
            <Link href="/listings" className="text-blue-600 font-medium">商品列表</Link>
            <Link href="/cart" className="text-gray-600 hover:text-blue-600">购物车</Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className="w-64 flex-shrink-0">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">筛选</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">分类</label>
                    <select
                      value={filters.category}
                      onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                    >
                      <option value="">全部</option>
                      <option value="SPORTS_CARDS">体育卡牌</option>
                      <option value="POKEMON_CARDS">宝可梦卡牌</option>
                      <option value="JERSEYS">球衣</option>
                      <option value="MEMORABILIA">纪念品</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">最低价格</label>
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                      placeholder="0"
                      className="w-full border rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">最高价格</label>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                      placeholder="不限"
                      className="w-full border rounded-md px-3 py-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-6">商品列表 ({filteredProducts.length})</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const listing = product.listings[0]
                if (!listing) return null

                return (
                  <Link key={product.id} href={`/listings/${listing.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                      <div className="aspect-square bg-gray-100 relative">
                        <img
                          src={product.images[0]?.url || 'https://via.placeholder.com/400'}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                        {listing.quantity < 5 && listing.quantity > 0 && (
                          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded text-xs">
                            仅剩 {listing.quantity} 件
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2 line-clamp-2">{product.title}</h3>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-blue-600">
                            ${listing.price.toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {listing.seller.profile.sellerRating.toFixed(1)} ⭐
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          卖家: {listing.seller.username}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">没有找到符合条件的商品</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
