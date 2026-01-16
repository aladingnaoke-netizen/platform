'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import apiClient from '@/lib/api-client'

interface Listing {
  id: string
  price: number
  quantity: number
  product: {
    id: string
    title: string
    description: string
    category: string
    year?: number
    player?: string
    team?: string
    gradingCompany?: string
    grade?: number
    images: Array<{
      url: string
      thumbnailUrl: string
      width: number
      height: number
    }>
  }
  seller: {
    id: string
    username: string
    profile: {
      displayName: string
      sellerRating: number
      sellerReviewCount: number
      isVerified: boolean
    }
  }
}

export default function ListingDetailPage() {
  const params = useParams()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (params.id) {
      fetchListing(params.id as string)
    }
  }, [params.id])

  const fetchListing = async (id: string) => {
    try {
      const res = await apiClient.get(`/listings/${id}`)
      setListing(res.data)
    } catch (error) {
      console.error('Failed to fetch listing:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async () => {
    try {
      await apiClient.post('/cart', {
        listingId: listing?.id,
        quantity,
      })
      alert('已添加到购物车')
    } catch (error: any) {
      alert(error.response?.data?.message || '添加失败，请先登录')
    }
  }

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

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg">商品不存在</p>
          <Link href="/listings">
            <Button className="mt-4">返回商品列表</Button>
          </Link>
        </div>
      </div>
    )
  }

  const product = listing.product

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            CollectHub
          </Link>
          <nav className="flex gap-6">
            <Link href="/listings" className="text-gray-600 hover:text-blue-600">商品列表</Link>
            <Link href="/cart" className="text-gray-600 hover:text-blue-600">购物车</Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg overflow-hidden shadow-sm">
              <img
                src={product.images[selectedImage]?.url}
                alt={product.title}
                className="w-full aspect-square object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? 'border-blue-600' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image.thumbnailUrl}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
              <p className="text-sm text-gray-500">分类: {product.category}</p>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl font-bold text-blue-600">
                    ${listing.price.toFixed(2)}
                  </span>
                  <span className="text-gray-500">USD</span>
                </div>

                {listing.quantity < 10 && (
                  <div className="bg-orange-50 border border-orange-200 rounded-md p-3 mb-4">
                    <p className="text-sm text-orange-800">
                      库存紧张！仅剩 {listing.quantity} 件
                    </p>
                  </div>
                )}

                <div className="flex gap-3 mb-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 border rounded-md flex items-center justify-center hover:bg-gray-50"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(listing.quantity, Number(e.target.value))))}
                    className="w-20 border rounded-md text-center"
                    min={1}
                    max={listing.quantity}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(listing.quantity, quantity + 1))}
                    className="w-10 h-10 border rounded-md flex items-center justify-center hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>

                <Button onClick={addToCart} className="w-full bg-blue-600 hover:bg-blue-700">
                  加入购物车
                </Button>
              </CardContent>
            </Card>

            {/* Seller Info */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">卖家信息</h3>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">
                      {listing.seller.profile.displayName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{listing.seller.profile.displayName}</p>
                    <p className="text-sm text-gray-500">
                      {listing.seller.profile.sellerRating.toFixed(1)} ⭐ ({listing.seller.profile.sellerReviewCount} 评价)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product Details */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">商品详情</h3>
                <p className="text-gray-600 mb-4">{product.description}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {product.year && (
                    <div>
                      <span className="text-gray-500">年份:</span>
                      <span className="ml-2 font-medium">{product.year}</span>
                    </div>
                  )}
                  {product.player && (
                    <div>
                      <span className="text-gray-500">球员/角色:</span>
                      <span className="ml-2 font-medium">{product.player}</span>
                    </div>
                  )}
                  {product.team && (
                    <div>
                      <span className="text-gray-500">球队:</span>
                      <span className="ml-2 font-medium">{product.team}</span>
                    </div>
                  )}
                  {product.gradingCompany && (
                    <div>
                      <span className="text-gray-500">评级机构:</span>
                      <span className="ml-2 font-medium">{product.gradingCompany}</span>
                    </div>
                  )}
                  {product.grade && (
                    <div>
                      <span className="text-gray-500">评级:</span>
                      <span className="ml-2 font-medium">{product.grade}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
