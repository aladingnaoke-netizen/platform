import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { safeSplit } from '@collecthub/shared';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // 全局前缀
  app.setGlobalPrefix(process.env.API_PREFIX || 'api/v1');

  // CORS 配置 - 使用 safeSplit 工具函数 [safeSplit]
  const corsOrigins = safeSplit(process.env.CORS_ORIGIN, ',', ['http://localhost:3000']);
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // Swagger API 文档
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('CollectHub API')
      .setDescription('收藏品市场平台 API 文档')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', '认证与授权')
      .addTag('users', '用户管理')
      .addTag('products', '商品管理')
      .addTag('listings', '商品上架')
      .addTag('cart', '购物车')
      .addTag('orders', '订单管理')
      .addTag('payments', '支付')
      .addTag('notifications', '通知')
      .addTag('saved-searches', '保存搜索')
      .addTag('admin', '管理后台')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    logger.log(`📚 Swagger 文档: http://localhost:${process.env.PORT || 3001}/api/docs`);
  }

  // 启动服务器
  const port = process.env.PORT || 3001;
  await app.listen(port);

  logger.log(`🚀 CollectHub API 运行在 http://localhost:${port}`);
  logger.log(`📡 API 端点: http://localhost:${port}/${process.env.API_PREFIX || 'api/v1'}`);
  logger.log(`✅ READY: api`);
}

bootstrap();
