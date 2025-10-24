#!/bin/bash

# 房贷计算器服务启动脚本

echo "========================================="
echo "🚀 启动房贷计算器服务"
echo "========================================="

# 进入项目目录
BACKEND_DIR="/Users/bilibili/Documents/personalDir/Tools/check_today/backend"
cd "$BACKEND_DIR"

# 检查并停止已有的服务
echo "📋 检查现有服务..."
OLD_PID=$(ps aux | grep calculator-service | grep -v grep | awk '{print $2}')
if [ ! -z "$OLD_PID" ]; then
  echo "⚠️  发现运行中的服务 (PID: $OLD_PID)，正在停止..."
  kill $OLD_PID 2>/dev/null
  sleep 2
fi

# 启动后端服务
echo "🔧 启动 calculator-service..."
cd "$BACKEND_DIR/calculator-service"
nohup ./bin/calculator-service -conf ./configs > /tmp/calculator-service.log 2>&1 &
CALC_PID=$!
sleep 3

# 检查服务是否启动成功
if ps -p $CALC_PID > /dev/null; then
  echo "✅ Calculator-service 启动成功 (PID: $CALC_PID)"
  echo "   - HTTP: http://localhost:10001"
  echo "   - gRPC: localhost:9000"
  echo "   - 日志: /tmp/calculator-service.log"
else
  echo "❌ Calculator-service 启动失败，请查看日志: /tmp/calculator-service.log"
  exit 1
fi

# 测试API
echo ""
echo "🧪 测试API..."
sleep 2
RESPONSE=$(curl -s -X GET "http://localhost:10001/api/v1/calculator/mortgage/configs" \
  -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production")

if echo "$RESPONSE" | grep -q "configs"; then
  CONFIG_COUNT=$(echo "$RESPONSE" | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d.get('configs', [])))" 2>/dev/null || echo "?")
  echo "✅ API测试通过！配置数量: $CONFIG_COUNT"
else
  echo "⚠️  API测试失败，请检查服务状态"
fi

echo ""
echo "========================================="
echo "✅ 服务启动完成！"
echo "========================================="
echo ""
echo "📱 访问地址："
echo "   • 用户端: http://localhost:5175/mortgage"
echo "   • 管理端: http://localhost:3000/mortgage-config (需单独启动)"
echo ""
echo "📝 相关命令："
echo "   • 查看日志: tail -f /tmp/calculator-service.log"
echo "   • 停止服务: kill $CALC_PID"
echo "   • 重启服务: bash $0"
echo ""
echo "========================================="
