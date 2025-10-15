#!/bin/bash

# 修复所有service文件中的context.Value("user_id")问题

FILES=(
  "internal/service/prediction.go"
  "internal/service/sync.go"
  "internal/service/visit.go"
  "internal/service/calculator.go"
)

echo "开始修复context获取user_id的问题..."

for file in "${FILES[@]}"; do
  echo "处理文件: $file"
  
  # 1. 添加middleware导入（如果不存在）
  if ! grep -q '"calculator-service/internal/middleware"' "$file"; then
    echo "  - 添加middleware导入"
    sed -i.bak '/^import (/a\
	"calculator-service/internal/middleware"
' "$file"
  fi
  
  # 2. 替换所有 ctx.Value("user_id").(int64) 为 middleware.GetUserID(ctx)
  echo "  - 替换context获取方式"
  sed -i.bak 's/userID, ok := ctx\.Value("user_id")\.(int64)/userID, ok := middleware.GetUserID(ctx)/g' "$file"
  
  echo "  ✅ $file 处理完成"
done

echo ""
echo "所有文件处理完成！"
echo ""
echo "备份文件已保存为 .bak 后缀"
echo "如需删除备份文件，运行: rm internal/service/*.bak"
