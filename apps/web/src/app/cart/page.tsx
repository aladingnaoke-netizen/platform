'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import apiClient from '@/lib/api-client'

interface CartItem {
  id: string
  listingId: string
  quantity: number
  listing: {
    id: string
    price: number
    product: {
      title: string
      images: Array<{ url: string }>
    }
    seller: {
      username: string
    }
  }
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    try {
      const res = await apiClient.get('/cart')
      setItems(res.data)
    } catch (error) {
      console.error('Failed to fetch cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      await apiClient.patch(`/cart/${itemId}`, { quantity })
      setItems(items.map(item => item.id === itemId ? { ...item, quantity } : item))
    } catch (error) {
      console.error('Failed to update quantity:', error)
    }
  }

  const removeItem = async (itemId: string) => {
    try {
      await apiClient.delete(`/cart/${itemId}`)
      setItems(items.filter(item => item.id !== itemId))
    } catch (error) {
      console.error('Failed to remove item:', error)
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.listing.price, 0)
  const tax = subtotal * 0.1
  const shipping = items.length > 0 ? 10 : 0
  const total = subtotal + tax + shipping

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
            <Link href="/listings" className="text-gray-600 hover:text-blue-600">商品列表</Link>
            <Link href="/cart" className="text-blue-600 font-medium">购物车</Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">购物车 ({items.length})</h1>

        {items.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500 text-lg mb-4">购物车是空的</p>
              <Link href="/listings">
                <Button>开始购物</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <img
                        src={item.listing.product.images[0]?.url || 'https://via.placeholder.com/200'}
                        alt={item.listing.product.title}
                        className="w-24 h-24 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <Link href={`/listings/${item.listing.id}`}>
                          <h3 className="font-semibold hover:text-blue-600 cursor-pointer">
                            {item.listing.product.title}
                          </h3>
                        </Link>
                        <p className="text-sm text-gray-500">卖家: {item.listing.seller.username}</p>
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="w-8 h-8 border rounded-md flex items-center justify-center hover:bg-gray-50"
                            >
                              -
                            </button>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 border rounded-md flex items-center justify-center hover:bg-gray-50"
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">${(item.quantity * item.listing.price).toFixed(2)}</p>
                            <p className="text-sm text-gray-500">单价: ${item.listing.price.toFixed(2)}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 text-sm mt-2 hover:underline"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-4">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4">订单摘要</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">小计</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">税费 (10%)</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">运费</span>
                      <span>${shipping.toFixed(2)}</span>
                    </div>
                    <hr />
                    <div className="flex justify-between text-xl font-bold">
                      <span>总计</span>
                      <span className="text-blue-600">${total.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button className="w-full mt-6 bg-blue-600 hover:bg-blue-700">
                    结算
                  </Button>
                  <Link href="/listings">
                    <Button variant="outline" className="w-full mt-3">
                      继续购物
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
