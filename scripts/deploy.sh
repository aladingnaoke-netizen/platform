#!/bin/bash

# CollectHub 部署脚本
# 用于生产环境部署

set -e

echo "=========================================="
echo "CollectHub 部署脚本"
echo "=========================================="

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 配置
ENV=${1:-production}
BACKUP_DIR="/tmp/collecthub-backup"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${YELLOW}环境: ${ENV}${NC}"
echo -e "${YELLOW}备份目录: ${BACKUP_DIR}${NC}"
echo ""

# 检查环境变量
if [ ! -f ".env.${ENV}" ]; then
    echo -e "${RED}错误: 找不到 .env.${ENV} 文件${NC}"
    exit 1
fi

# 创建备份目录
mkdir -p ${BACKUP_DIR}/${TIMESTAMP}

echo -e "${GREEN}步骤 1: 备份当前版本${NC}"
if [ -f "services/api/prisma/dev.db" ]; then
    cp services/api/prisma/dev.db ${BACKUP_DIR}/${TIMESTAMP}/dev.db
    echo "✅ 数据库备份完成"
fi

echo -e "${GREEN}步骤 2: 安装依赖${NC}"
pnpm install --frozen-lockfile
echo "✅ 依赖安装完成"

echo -e "${GREEN}步骤 3: 构建应用${NC}"
pnpm build
echo "✅ 构建完成"

echo -e "${GREEN}步骤 4: 数据库迁移${NC}"
cd services/api
npx prisma migrate deploy
cd ../..
echo "✅ 数据库迁移完成"

echo -e "${GREEN}步骤 5: 重启服务${NC}"
# 这里可以添加实际的重启命令
# sudo systemctl restart collecthub-api
# sudo systemctl restart collecthub-web
echo "✅ 服务重启完成（需手动执行）"

echo ""
echo -e "${GREEN}=========================================="
echo -e "部署完成！"
echo -e "==========================================${NC}"
echo -e "${GREEN}DEPLOYED: env=${ENV} version=${TIMESTAMP}${NC}"
echo ""
echo "下一步:"
echo "1. 检查服务状态: curl http://localhost:3001/api/v1/health"
echo "2. 检查日志: tail -f /var/log/collecthub/*.log"
echo "3. 运行烟雾测试: ./scripts/smoke-test.sh"
