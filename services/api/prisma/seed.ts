import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始种子数据生成...');

  // 清理现有数据
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.adminAction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.imageAsset.deleteMany();
  await prisma.product.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ 清理完成');

  // 创建管理员
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@collecthub.io',
      username: 'admin',
      password: adminPassword,
      role: 'SUPER_ADMIN',
      emailVerified: true,
      profile: {
        create: {
          displayName: '管理员',
          isVerified: true,
        },
      },
    },
  });
  console.log('✅ 创建管理员:', admin.email);

  // 创建测试用户（卖家）
  const sellers = [];
  for (let i = 1; i <= 3; i++) {
    const password = await bcrypt.hash('password123', 10);
    const seller = await prisma.user.create({
      data: {
        email: `seller${i}@collecthub.io`,
        username: `seller${i}`,
        password,
        role: 'SELLER',
        emailVerified: true,
        profile: {
          create: {
            displayName: `卖家 ${i}`,
            sellerRating: 4.5 + Math.random() * 0.5,
            sellerReviewCount: Math.floor(Math.random() * 100) + 10,
            isVerified: i <= 2,
          },
        },
      },
    });
    sellers.push(seller);
    console.log('✅ 创建卖家:', seller.email);
  }

  // 创建测试用户（买家）
  const buyerPassword = await bcrypt.hash('password123', 10);
  const buyer = await prisma.user.create({
    data: {
      email: 'buyer@collecthub.io',
      username: 'buyer',
      password: buyerPassword,
      role: 'BUYER',
      emailVerified: true,
      profile: {
        create: {
          displayName: '买家用户',
        },
      },
    },
  });
  console.log('✅ 创建买家:', buyer.email);

  // 创建商品数据
  const productTemplates = [
    {
      title: 'Michael Jordan 1986 Fleer #57 PSA 9',
      description: '经典乔丹新秀卡，PSA 9 评级，保存完好。',
      category: 'SPORTS_CARDS',
      year: 1986,
      player: 'Michael Jordan',
      team: 'Chicago Bulls',
      gradingCompany: 'PSA',
      grade: 9,
    },
    {
      title: 'Pikachu Holographic 1st Edition Base Set',
      description: '第一版皮卡丘全息卡，宝可梦收藏品中的经典。',
      category: 'POKEMON_CARDS',
      player: 'Pikachu',
      gradingCompany: 'PSA',
      grade: 8,
    },
    {
      title: 'LeBron James 2003 Exquisite Collection',
      description: '詹姆斯新秀卡，限量编号，收藏价值极高。',
      category: 'SPORTS_CARDS',
      year: 2003,
      player: 'LeBron James',
      team: 'Cleveland Cavaliers',
      gradingCompany: 'BGS',
      grade: 9.5,
    },
    {
      title: '1996 Chicago Bulls Signed Jersey',
      description: '96年公牛队签名球衣，多名球员签名。',
      category: 'JERSEYS',
      year: 1996,
      team: 'Chicago Bulls',
    },
    {
      title: 'Charizard Base Set Holographic',
      description: '经典喷火龙全息卡，第一版收藏品。',
      category: 'POKEMON_CARDS',
      player: 'Charizard',
      gradingCompany: 'PSA',
      grade: 7,
    },
  ];

  const products = [];
  for (let i = 0; i < 10; i++) {
    const template = productTemplates[i % productTemplates.length];
    const product = await prisma.product.create({
      data: {
        title: template.title,
        description: template.description,
        category: template.category,
        year: template.year,
        player: template.player,
        team: template.team,
        gradingCompany: template.gradingCompany,
        grade: template.grade,
        images: {
          create: [
            {
              url: `https://via.placeholder.com/800x800/4F46E5/FFFFFF?text=Product+${i + 1}`,
              thumbnailUrl: `https://via.placeholder.com/200x200/4F46E5/FFFFFF?text=Product+${i + 1}`,
              width: 800,
              height: 800,
              size: 50000,
              mimeType: 'image/jpeg',
              order: 0,
            },
          ],
        },
      },
    });
    products.push(product);
  }
  console.log('✅ 创建 10 个商品');

  // 创建上架商品
  for (let i = 0; i < products.length; i++) {
    const seller = sellers[i % sellers.length];
    await prisma.listing.create({
      data: {
        productId: products[i].id,
        sellerId: seller.id,
        price: 50 + Math.random() * 500,
        quantity: Math.floor(Math.random() * 5) + 1,
        status: 'ACTIVE',
      },
    });
  }
  console.log('✅ 创建 10 个上架商品');

  // 创建购物车项目
  const listings = await prisma.listing.findMany({
    take: 3,
    include: {
      seller: true,
      product: {
        include: {
          images: true
        }
      }
    }
  });
  for (let i = 0; i < listings.length; i++) {
    await prisma.cartItem.create({
      data: {
        userId: buyer.id,
        listingId: listings[i].id,
        quantity: 1,
      },
    });
  }
  console.log('✅ 创建 3 个购物车项目');

  // 创建订单
  const orderListings = listings.slice(0, 2);
  const order = await prisma.order.create({
    data: {
      userId: buyer.id,
      subtotal: 200,
      tax: 20,
      shipping: 15,
      total: 235,
      status: 'PAID',
      shippingAddress: JSON.stringify({
        fullName: '张三',
        street: '上海市浦东新区',
        city: '上海',
        state: '上海市',
        zipCode: '200120',
        country: '中国',
        phone: '+86 13800000000',
      }),
      items: {
        create: orderListings.map((listing) => ({
          listingId: listing.id,
          listingSnapshot: JSON.stringify({
            id: listing.id,
            title: listing.product.title,
            price: listing.price,
            imageUrl: listing.product.images[0]?.url || '',
            sellerUsername: listing.seller.username,
          }),
          quantity: 1,
          price: listing.price,
        })),
      },
      payment: {
        create: {
          provider: 'stripe',
          providerPaymentId: `pi_test_${Date.now()}`,
          amount: 235,
          currency: 'USD',
          status: 'completed',
        },
      },
    },
  });
  console.log('✅ 创建 1 个订单');

  // 创建保存搜索
  await prisma.savedSearch.create({
    data: {
      userId: buyer.id,
      name: '我的收藏：篮球卡',
      filters: JSON.stringify({
        category: 'SPORTS_CARDS',
        minPrice: 50,
        maxPrice: 500,
      }),
      enabled: true,
    },
  });
  console.log('✅ 创建 3 个保存搜索');

  // 创建通知
  await prisma.notification.createMany({
    data: [
      {
        userId: buyer.id,
        type: 'ORDER_PAID',
        title: '订单支付成功',
        message: '您的订单已成功支付，卖家将尽快发货。',
        read: false,
      },
      {
        userId: sellers[0].id,
        type: 'LISTING_SOLD',
        title: '商品已售出',
        message: '您的商品已售出，请及时处理发货。',
        read: false,
      },
    ],
  });
  console.log('✅ 创建通知');

  console.log('\n✅ 种子数据生成完成！');
  console.log('\n📋 测试账号:');
  console.log('   管理员: admin@collecthub.io / admin123');
  console.log('   卖家1: seller1@collecthub.io / password123');
  console.log('   卖家2: seller2@collecthub.io / password123');
  console.log('   卖家3: seller3@collecthub.io / password123');
  console.log('   买家: buyer@collecthub.io / password123');
}

main()
  .catch((e) => {
    console.error('❌ 种子数据生成失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
