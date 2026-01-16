# CollectHub 部署指南

## 1. 前置要求

### 1.1 硬件要求

#### 开发环境
- CPU: 4 核心及以上
- 内存: 8GB 及以上
- 磁盘: 50GB SSD

#### 生产环境
- CPU: 8 核心及以上
- 内存: 16GB 及以上
- 磁盘: 200GB SSD

### 1.2 软件要求

- Docker 20.10+
- Docker Compose 2.0+
- Node.js 18+
- pnpm 8+
- Git 2.0+

---

## 2. 本地部署

### 2.1 克隆仓库

```bash
git clone https://github.com/collecthub/platform.git
cd platform/workspace
```

### 2.2 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，至少配置以下项：

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/collecthub?schema=public"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379

# JWT
JWT_ACCESS_SECRET="your-secret-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-key-here"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### 2.3 启动数据库

```bash
docker-compose -f infra/docker-compose.yml up -d postgres redis
```

### 2.4 安装依赖

```bash
pnpm install
```

### 2.5 数据库迁移

```bash
pnpm db:migrate
pnpm db:seed
```

### 2.6 启动服务

```bash
# API 服务
pnpm dev:api

# Web 前端 (新终端)
pnpm dev

# 管理后台 (新终端)
pnpm dev:admin
```

### 2.7 验证部署

```bash
bash scripts/smoke-test.sh
```

---

## 3. Docker 部署

### 3.1 构建镜像

```bash
docker build -f Dockerfile.api -t collecthub-api:latest .
docker build -f Dockerfile.web -t collecthub-web:latest .
```

### 3.2 启动所有服务

```bash
docker-compose -f infra/docker-compose.yml up -d
```

### 3.3 查看日志

```bash
docker-compose logs -f
docker-compose logs -f api
docker-compose logs -f web
```

### 3.4 停止服务

```bash
docker-compose down
```

---

## 4. 生产环境部署

### 4.1 服务器准备

#### Ubuntu/Debian

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装 pnpm
npm install -g pnpm
```

### 4.2 配置 Nginx 反向代理

```nginx
# /etc/nginx/sites-available/collecthub

upstream api {
    server localhost:3001;
}

upstream web {
    server localhost:5000;
}

upstream admin {
    server localhost:5001;
}

server {
    listen 80;
    server_name collecthub.io www.collecthub.io;

    # Web 前端
    location / {
        proxy_pass http://web;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API 服务
    location /api/ {
        proxy_pass http://api/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 管理后台
    location /admin {
        proxy_pass http://admin;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用配置：

```bash
sudo ln -s /etc/nginx/sites-available/collecthub /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4.3 SSL 配置 (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d collecthub.io -d www.collecthub.io
```

### 4.4 自动部署

使用提供的部署脚本：

```bash
./scripts/deploy.sh prod v1.0.0
```

---

## 5. 数据库管理

### 5.1 备份数据库

```bash
./scripts/backup.sh
```

### 5.2 恢复数据库

```bash
./scripts/restore.sh backups/collecthub_backup_20240116_120000.sql
```

### 5.3 定时备份

添加到 crontab：

```bash
crontab -e

# 每天凌晨 2 点备份
0 2 * * * cd /path/to/collecthub/workspace && ./scripts/backup.sh
```

---

## 6. 监控与日志

### 6.1 查看日志

```bash
# Docker 日志
docker-compose logs -f api
docker-compose logs -f web

# 应用日志
tail -f logs/app.log
```

### 6.2 健康检查

```bash
# API 健康检查
curl http://localhost:3001/api/v1/health

# 冒烟测试
bash scripts/smoke-test.sh
```

### 6.3 性能监控

考虑集成以下工具：
- Prometheus + Grafana
- Sentry (错误追踪)
- New Relic / Datadog (APM)

---

## 7. 回滚操作

### 7.1 使用 Git 回滚

```bash
./scripts/rollback.sh v1.0.0
```

### 7.2 手动回滚

```bash
# 1. 停止服务
docker-compose down

# 2. 切换到指定版本
git checkout v1.0.0

# 3. 重新部署
docker-compose up -d
```

---

## 8. 故障排查

### 8.1 服务无法启动

```bash
# 检查日志
docker-compose logs api

# 检查端口占用
sudo lsof -i :3001
sudo lsof -i :5000
```

### 8.2 数据库连接失败

```bash
# 检查数据库状态
docker-compose ps postgres

# 进入数据库容器
docker exec -it collecthub-postgres psql -U postgres -d collecthub
```

### 8.3 Redis 连接失败

```bash
# 检查 Redis 状态
docker-compose ps redis

# 测试 Redis 连接
docker exec -it collecthub-redis redis-cli ping
```

---

## 9. CI/CD

### 9.1 GitHub Actions

CI/CD 流程已配置在 `.github/workflows/ci.yml`：

- **Lint & Test**: 代码检查和测试
- **Type Check**: TypeScript 类型检查
- **Docker Build**: 构建 Docker 镜像
- **Deploy**: 自动部署到指定环境

### 9.2 手动触发部署

```bash
# 创建 Git tag
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

---

## 10. 安全加固

### 10.1 防火墙配置

```bash
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### 10.2 Fail2Ban

```bash
sudo apt install fail2ban
sudo systemctl enable fail2ban
```

### 10.3 安全更新

```bash
sudo apt update
sudo apt upgrade -y
sudo apt autoremove -y
```

---

## 11. 扩展部署

### 11.1 Docker Swarm

```bash
# 初始化 Swarm
docker swarm init

# 部署 Stack
docker stack deploy -c docker-compose.yml collecthub

# 查看服务
docker service ls
```

### 11.2 Kubernetes

使用 Helm Charts 或 kubectl 部署。

---

## 12. 附录

### 12.1 环境变量参考

见 `.env.example` 文件。

### 12.2 端口清单

| 服务 | 内部端口 | 外部端口 |
|------|----------|----------|
| API | 3001 | 3001 |
| Web | 3000 | 5000 |
| Admin | 3000 | 5001 |
| PostgreSQL | 5432 | 5432 |
| Redis | 6379 | 6379 |

### 12.3 目录权限

```bash
sudo chown -R $USER:$USER /path/to/collecthub
chmod -R 755 /path/to/collecthub
```

---

## 13. 支持

如有问题，请联系：
- 邮箱: support@collecthub.io
- GitHub Issues: https://github.com/collecthub/platform/issues
