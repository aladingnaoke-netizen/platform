# CollectHub 架构设计文档

## 1. 系统概述

CollectHub 是一个现代化的收藏品交易市场平台，采用 Monorepo 架构，支持多应用、多服务、多包的协同开发。

### 1.1 核心目标
- **可扩展性**: 模块化设计，易于扩展新功能
- **可维护性**: 统一代码规范，清晰的分层架构
- **高可用性**: 服务冗余，数据库主从，缓存加速
- **安全性**: 多层防护，符合 OWASP Top 10 标准

### 1.2 技术选型理由

| 技术栈 | 选型 | 理由 |
|--------|------|------|
| 前端框架 | Next.js 14 | SSR/SSG、优秀的开发者体验、强大的生态 |
| 后端框架 | NestJS | 企业级架构、依赖注入、模块化设计 |
| ORM | Prisma | 类型安全、自动生成、开发效率高 |
| 数据库 | PostgreSQL | 关系型、成熟稳定、支持复杂查询 |
| 缓存 | Redis | 高性能、支持多种数据结构 |
| 包管理器 | pnpm | Monorepo 支持、节省磁盘空间 |

---

## 2. 架构图

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                         客户端层                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Web    │  │  Admin   │  │  Mobile  │  │  Public  │   │
│  │ Next.js  │  │ Next.js  │  │React Native│  │  Landing │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       API 网关层                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Nginx / API Gateway (未来)                   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       应用服务层                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │ Products │  │  Orders  │  │ Payments │   │
│  │  Module  │  │  Module  │  │  Module  │  │  Module  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Cart   │  │   Admin  │  │   Users  │  │ Notifications│ │
│  │  Module  │  │  Module  │  │  Module  │  │   Module  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       数据存储层                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Redis  │  │PostgreSQL│  │   S3     │  │   Logs   │   │
│  │  Cache   │  │ Database  │  │  Storage │  │  System  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 数据流

```
用户请求 → Nginx → NestJS API → 业务逻辑 → Prisma ORM → PostgreSQL
              ↓         ↓           ↓
          静态资源   身份验证    Redis 缓存
```

---

## 3. 模块设计

### 3.1 后端模块 (NestJS)

#### Auth Module
- **职责**: 用户认证、授权、JWT Token 管理
- **功能**:
  - 注册/登录
  - Token 生成与刷新
  - 密码加密 (bcrypt)
  - Guards (JWT, Roles)

#### Products Module
- **职责**: 商品管理
- **功能**:
  - CRUD 操作
  - 图片上传
  - 分类管理

#### Listings Module
- **职责**: 商品上架管理
- **功能**:
  - 创建上架
  - 库存管理
  - 价格设置
  - 搜索与筛选

#### Orders Module
- **职责**: 订单管理
- **功能**:
  - 创建订单
  - 订单状态流转
  - 订单快照

#### Payments Module
- **职责**: 支付处理
- **功能**:
  - Stripe 集成
  - Webhook 处理
  - 退款处理

#### Notifications Module
- **职责**: 通知管理
- **功能**:
  - 创建通知
  - 邮件发送
  - 实时推送 (WebSocket, 未来)

#### Cart Module
- **职责**: 购物车管理
- **功能**:
  - 添加/删除商品
  - 修改数量
  - 价格计算

#### Admin Module
- **职责**: 管理后台功能
- **功能**:
  - 用户管理
  - 内容审核
  - 数据统计

### 3.2 前端模块 (Next.js)

#### Core
- **组件库**: shadcn/ui
- **状态管理**: Zustand
- **数据获取**: TanStack Query
- **路由**: App Router

#### Pages
- `/` - 首页
- `/listings` - 商品列表
- `/listings/[id]` - 商品详情
- `/cart` - 购物车
- `/auth/login` - 登录
- `/auth/register` - 注册
- `/dashboard` - 用户中心

---

## 4. 数据库设计

### 4.1 核心表

| 表名 | 用途 | 索引 |
|------|------|------|
| users | 用户信息 | id, email, username |
| profiles | 用户资料 | user_id |
| products | 商品信息 | id, category |
| image_assets | 商品图片 | product_id |
| listings | 商品上架 | id, seller_id, status, price |
| cart_items | 购物车 | user_id, listing_id |
| orders | 订单 | id, user_id, status |
| order_items | 订单明细 | order_id |
| payments | 支付记录 | id, order_id |
| notifications | 通知 | user_id, read |
| saved_searches | 保存搜索 | user_id |
| admin_actions | 管理操作 | admin_id, target_id |
| audit_logs | 审计日志 | user_id, resource |

### 4.2 关系图

```
User (1) ── (1) Profile
User (1) ── (N) Listing (卖家)
User (1) ── (N) CartItem
User (1) ── (N) Order (买家)
User (1) ── (N) Notification
User (1) ── (N) SavedSearch

Product (1) ── (N) Listing
Product (1) ── (N) ImageAsset

Listing (1) ── (N) CartItem
Listing (1) ── (N) OrderItem

Order (1) ── (N) OrderItem
Order (1) ── (1) Payment
```

---

## 5. 安全设计

### 5.1 认证与授权
- **JWT 双 Token**: Access Token (15m) + Refresh Token (7d)
- **密码加密**: bcrypt (salt rounds: 10)
- **角色权限**: 基于 RBAC 的访问控制

### 5.2 API 安全
- **CORS**: 白名单控制
- **Rate Limiting**: 基于用户的速率限制
- **输入验证**: class-validator + zod
- **SQL 注入防护**: Prisma ORM 参数化查询

### 5.3 数据安全
- **敏感数据**: 加密存储 (考虑未来)
- **审计日志**: 记录关键操作
- **备份**: 定时备份 (每天)

---

## 6. 性能优化

### 6.1 缓存策略
- **Redis 缓存**: 热点数据、Session
- **CDN**: 静态资源
- **HTTP 缓存**: Cache-Control

### 6.2 数据库优化
- **索引**: 合理设计索引
- **查询优化**: 避免 N+1 查询
- **连接池**: Prisma 连接池

### 6.3 前端优化
- **SSR/SSG**: Next.js 服务端渲染
- **代码分割**: 动态导入
- **图片优化**: Next/Image

---

## 7. 部署架构

### 7.1 开发环境
- Docker Compose 本地开发
- 热更新 (HMR)

### 7.2 生产环境
- Docker Swarm / Kubernetes
- 负载均衡
- 数据库主从复制
- Redis 集群

### 7.3 CI/CD
- GitHub Actions
- 自动化测试
- 自动化部署
- 回滚机制

---

## 8. 监控与日志

### 8.1 日志
- **应用日志**: Winston
- **访问日志**: Nginx (未来)
- **错误日志**: Sentry (未来)

### 8.2 监控
- **健康检查**: `/health` 端点
- **性能监控**: APM (未来)
- **告警**: PagerDuty (未来)

---

## 9. 未来规划

- [ ] WebSocket 实时通信
- [ ] Elasticsearch 全文搜索
- [ ] 消息队列 (RabbitMQ/Kafka)
- [ ] 微服务拆分
- [ ] GraphQL API
- [ ] 国际化 (i18n)
- [ ] 推荐系统
- [ ] 区块链认证

---

## 10. 参考资源

- [Next.js 文档](https://nextjs.org/docs)
- [NestJS 文档](https://docs.nestjs.com)
- [Prisma 文档](https://www.prisma.io/docs)
- [shadcn/ui](https://ui.shadcn.com)
