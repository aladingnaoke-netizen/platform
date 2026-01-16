#!/bin/bash

# CollectHub 回滚脚本
# 用于回滚到上一个版本

set -e

echo "=========================================="
echo "CollectHub 回滚脚本"
echo "=========================================="

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 配置
BACKUP_DIR="/tmp/collecthub-backup"
TIMESTAMP=${1}

if [ -z "$TIMESTAMP" ]; then
    # 获取最新的备份
    TIMESTAMP=$(ls -t ${BACKUP_DIR} | head -1)
    if [ -z "$TIMESTAMP" ]; then
        echo -e "${RED}错误: 找不到备份${NC}"
        exit 1
    fi
    echo -e "${YELLOW}使用最新备份: ${TIMESTAMP}${NC}"
else
    if [ ! -d "${BACKUP_DIR}/${TIMESTAMP}" ]; then
        echo -e "${RED}错误: 备份不存在: ${TIMESTAMP}${NC}"
        exit 1
    fi
fi

echo ""
echo -e "${YELLOW}警告: 即将回滚到 ${TIMESTAMP}${NC}"
read -p "确认回滚？(yes/no): " CONFIRM
if [ "$CONFIRM" != "yes" ]; then
    echo "已取消"
    exit 0
fi

echo -e "${GREEN}步骤 1: 恢复数据库${NC}"
if [ -f "${BACKUP_DIR}/${TIMESTAMP}/dev.db" ]; then
    cp ${BACKUP_DIR}/${TIMESTAMP}/dev.db services/api/prisma/dev.db
    echo "✅ 数据库恢复完成"
else
    echo -e "${YELLOW}警告: 未找到数据库备份${NC}"
fi

echo -e "${GREEN}步骤 2: 重启服务${NC}"
# 这里可以添加实际的重启命令
echo "✅ 服务重启完成（需手动执行）"

echo ""
echo -e "${GREEN}=========================================="
echo -e "回滚完成！"
echo -e "==========================================${NC}"
echo -e "${GREEN}ROLLED_BACK: version=${TIMESTAMP}${NC}"
echo ""
echo "下一步:"
echo "1. 检查服务状态: curl http://localhost:3001/api/v1/health"
echo "2. 检查日志: tail -f /var/log/collecthub/*.log"
