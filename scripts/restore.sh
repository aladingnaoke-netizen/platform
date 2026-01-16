#!/bin/bash

# ==============================================================================
# CollectHub Restore Script
# ==============================================================================

set -e

# 配置
BACKUP_DIR="/workspace/projects/workspace/backups"
DB_PATH="/workspace/projects/workspace/services/api/prisma/dev.db"
BACKUP_FILE="${1:-}"

echo "=========================================="
echo "CollectHub 恢复脚本"
echo "=========================================="

# 检查参数
if [ -z "$BACKUP_FILE" ]; then
  echo "❌ 错误: 请指定备份文件"
  echo ""
  echo "用法: $0 <backup-file>"
  echo ""
  echo "可用的备份文件:"
  ls -lh "$BACKUP_DIR"/*.bak 2>/dev/null || echo "  (无备份文件)"
  exit 1
fi

# 检查备份文件是否存在
if [ ! -f "$BACKUP_DIR/$BACKUP_FILE" ] && [ ! -f "$BACKUP_FILE" ]; then
  echo "❌ 错误: 备份文件不存在: $BACKUP_FILE"
  exit 1
fi

# 确定备份文件路径
if [ -f "$BACKUP_DIR/$BACKUP_FILE" ]; then
  RESTORE_PATH="$BACKUP_DIR/$BACKUP_FILE"
else
  RESTORE_PATH="$BACKUP_FILE"
fi

echo "⚠️  警告: 即将恢复数据库！"
echo "备份文件: $RESTORE_PATH"
echo "目标数据库: $DB_PATH"
echo ""
read -p "确认恢复? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "❌ 恢复已取消"
  exit 0
fi

# 创建当前数据库的临时备份
TEMP_BACKUP="${DB_PATH}.before_restore.$(date +%Y%m%d_%H%M%S).bak"
echo "📦 创建临时备份: $TEMP_BACKUP"
cp "$DB_PATH" "$TEMP_BACKUP"

# 执行恢复
echo "🔄 正在恢复数据库..."
cp "$RESTORE_PATH" "$DB_PATH"

# 验证恢复
if [ -f "$DB_PATH" ]; then
  RESTORED_SIZE=$(ls -lh "$DB_PATH" | awk '{print $5}')
  echo "✅ 恢复完成！"
  echo "数据库大小: $RESTORED_SIZE"
  echo ""
  echo "📋 恢复信息:"
  echo "  备份文件: $RESTORE_PATH"
  echo "  恢复大小: $RESTORED_SIZE"
  echo "  SHA256: $(sha256sum "$DB_PATH" | awk '{print $1}')"
  echo "  原备份: $TEMP_BACKUP"
  
  echo ""
  echo "✅ 恢复流程完成"
  echo ""
  echo "⚠️  注意: 已创建原数据库的备份，位置: $TEMP_BACKUP"
  exit 0
else
  echo "❌ 恢复失败！"
  echo "正在回滚到原数据库..."
  cp "$TEMP_BACKUP" "$DB_PATH"
  exit 1
fi
