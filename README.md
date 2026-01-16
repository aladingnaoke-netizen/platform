# CollectHub - 收藏品市场平台

<div align="center">

![CollectHub](./docs/logo.png)

[![CI/CD](https://github.com/collecthub/platform/actions/workflows/ci.yml/badge.svg)](https://github.com/collecthub/platform/actions)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

现代化的收藏品交易市场平台，支持体育纪念品、宝可梦卡牌等收藏品的买卖。

[功能特性](#-功能特性) • [技术栈](#-技术栈) • [快速开始](#-快速开始) • [文档](#-文档) • [贡献](#-贡献)

</div>

---

## ✨ 功能特性

### 🛒 核心功能
- **商品浏览**: 按分类、价格、评级等多维度筛选收藏品
- **商品上架**: 卖家可以轻松上架商品并设置价格和库存
- **购物车**: 添加商品、修改数量、实时计算价格
- **订单管理**: 完整的订单流程，从创建到发货到完成
- **支付集成**: Stripe 支付网关，支持多种支付方式

### 🔐 安全与认证
- **JWT 双 Token**: Access Token + Refresh Token
- **角色权限**: 管理员、卖家、买家多角色支持
- **密码加密**: bcrypt 加密存储
- **速率限制**: 防止暴力破解和 API 滥用

### 🔔 通知与搜索
- **实时通知**: 订单状态、商品匹配等通知
- **保存搜索**: 保存搜索条件，自动匹配新商品
- **邮件通知**: 重要事件邮件提醒

### 📊 管理后台
- **用户管理**: 查看用户信息、封禁账号
- **商品管理**: 审核、下架违规商品
- **订单管理**: 查看所有订单、处理退款
- **数据统计**: 销售额、用户增长等数据

### 📱 移动端
- **React Native**: iOS 和 Android 原生应用
- **响应式设计**: 适配各种屏幕尺寸

---

## 🚀 技术栈

### 前端
- **Web**: Next.js 14 + React 18 + TypeScript
- **UI**: shadcn/ui + Tailwind CSS
- **状态管理**: Zustand + TanStack Query
- **移动端**: React Native (基础架构)

### 后端
- **框架**: NestJS + TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL 15
- **缓存**: Redis 7
- **队列**: Bull (基于 Redis)

### 基础设施
- **容器化**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **部署**: Docker Swarm / Kubernetes

---

## 📦 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose (可选)

### 本地开发

1. **克隆仓库**
```bash
git clone https://github.com/collecthub/platform.git
cd platform/workspace
```

2. **安装依赖**
```bash
pnpm install
```

3. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库、Redis 等
```

4. **启动数据库** (使用 Docker)
```bash
docker-compose -f infra/docker-compose.yml up -d postgres redis
```

5. **运行数据库迁移**
```bash
pnpm db:migrate
pnpm db:seed
```

6. **启动开发服务**
```bash
# 启动 API 服务 (端口 3001)
pnpm dev:api

# 启动 Web 前端 (端口 5000)
pnpm dev

# 启动管理后台 (端口 5001)
pnpm dev:admin
```

7. **访问应用**
- Web 前端: http://localhost:5000
- API 服务: http://localhost:3001
- API 文档: http://localhost:3001/api/docs
- 管理后台: http://localhost:5001

### Docker 部署

1. **启动所有服务**
```bash
docker-compose -f infra/docker-compose.yml up -d
```

2. **运行数据库迁移**
```bash
docker exec collecthub-api npx prisma migrate deploy
docker exec collecthub-api npx prisma db seed
```

3. **验证部署**
```bash
bash scripts/smoke-test.sh
```

---

## 📚 文档

- [架构设计](./docs/ARCHITECTURE.md) - 系统架构和设计决策
- [部署指南](./docs/DEPLOYMENT.md) - 生产环境部署流程
- [API 文档](http://localhost:3001/api/docs) - Swagger API 文档
- [验收测试](./docs/ACCEPTANCE.md) - 功能验收标准

---

## 🧪 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@collecthub.io | admin123 |
| 卖家 1 | seller1@collecthub.io | password123 |
| 卖家 2 | seller2@collecthub.io | password123 |
| 卖家 3 | seller3@collecthub.io | password123 |
| 买家 | buyer@collecthub.io | password123 |

---

## 🛠️ 开发指南

### 项目结构

```
workspace/
├── apps/                 # 应用
│   ├── web/             # Web 前端
│   ├── admin/           # 管理后台
│   └── mobile/          # 移动端
├── services/            # 后端服务
│   └── api/             # NestJS API
├── packages/            # 共享包
│   └── shared/          # 共享类型和工具
├── infra/               # 基础设施
│   └── docker-compose.yml
├── scripts/             # 部署脚本
├── docs/                # 文档
└── .github/             # CI/CD 配置
```

### 常用命令

```bash
# 安装依赖
pnpm install

# 构建
pnpm build

# 运行测试
pnpm test

# 代码检查
pnpm lint

# 数据库迁移
pnpm db:migrate
pnpm db:seed

# Docker 操作
docker-compose up -d
docker-compose down
bash scripts/deploy.sh
bash scripts/backup.sh
bash scripts/smoke-test.sh
```

---

## 🤝 贡献

欢迎贡献！请查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解详情。

---

## 📄 许可证

[MIT](LICENSE)

---

<div align="center">
Built with ❤️ by the CollectHub Team
</div>
