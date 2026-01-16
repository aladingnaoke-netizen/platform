#!/bin/bash

# ==============================================================================
# CollectHub Backup Script
# ==============================================================================

set -e

echo "=========================================="
echo "CollectHub 备份脚本"
echo "=========================================="

# 配置
BACKUP_DIR="/workspace/projects/workspace/backups"
DB_PATH="/workspace/projects/workspace/services/api/prisma/dev.db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="dev.db.$TIMESTAMP.bak"

# 创建备份目录
mkdir -p "$BACKUP_DIR"

echo "📦 开始备份数据库..."
echo "源文件: $DB_PATH"
echo "备份文件: $BACKUP_DIR/$BACKUP_NAME"

# 执行备份
cp "$DB_PATH" "$BACKUP_DIR/$BACKUP_NAME"

# 验证备份
if [ -f "$BACKUP_DIR/$BACKUP_NAME" ]; then
  BACKUP_SIZE=$(ls -lh "$BACKUP_DIR/$BACKUP_NAME" | awk '{print $5}')
  echo "✅ 备份完成！"
  echo "备份大小: $BACKUP_SIZE"
  echo "备份路径: $BACKUP_DIR/$BACKUP_NAME"
  echo ""
  echo "📋 备份信息:"
  echo "  文件名: $BACKUP_NAME"
  echo "  时间戳: $TIMESTAMP"
  echo "  大小: $BACKUP_SIZE"
  echo "  SHA256: $(sha256sum "$BACKUP_DIR/$BACKUP_NAME" | awk '{print $1}')"
  
  # 清理旧备份（保留最近 10 个）
  ls -t "$BACKUP_DIR"/*.bak 2>/dev/null | tail -n +11 | xargs -r rm -v
  
  echo ""
  echo "✅ 备份流程完成"
  exit 0
else
  echo "❌ 备份失败！"
  exit 1
fi
