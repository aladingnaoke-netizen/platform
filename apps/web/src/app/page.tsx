import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">CollectHub</div>
          <nav className="flex gap-6">
            <Link href="/listings" className="text-gray-600 hover:text-blue-600">商品列表</Link>
            <Link href="/cart" className="text-gray-600 hover:text-blue-600">购物车</Link>
            <Link href="/auth/login" className="text-gray-600 hover:text-blue-600">登录</Link>
            <Link href="/auth/register" className="text-gray-600 hover:text-blue-600">注册</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            发现收藏品，连接收藏者
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            体育纪念品、宝可梦卡牌、稀有收藏品，尽在 CollectHub
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/listings">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                浏览商品
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="lg" variant="outline">
                免费注册
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle>体育收藏品</CardTitle>
              <CardDescription>
                签名球衣、球星卡、纪念品
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>宝可梦卡牌</CardTitle>
              <CardDescription>
                稀有卡、全息卡、第一版
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>安全交易</CardTitle>
              <CardDescription>
                专业评级、担保交易
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-blue-600">1000+</div>
            <div className="text-gray-600">商品</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600">500+</div>
            <div className="text-gray-600">收藏者</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600">200+</div>
            <div className="text-gray-600">交易</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600">99.9%</div>
            <div className="text-gray-600">满意度</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>© 2024 CollectHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
