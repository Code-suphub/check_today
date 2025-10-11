#!/bin/bash

# Calculator Service 启动脚本

echo "🚀 启动 Calculator Service..."
echo ""

# 检查二进制文件是否存在
if [ ! -f "./bin/calculator-service" ]; then
    echo "⚠️  未找到编译文件，正在编译..."
    GOPROXY=https://goproxy.cn,direct go build -o ./bin/ ./...
    
    if [ $? -ne 0 ]; then
        echo "❌ 编译失败"
        exit 1
    fi
    echo "✅ 编译成功"
fi

# 启动服务
echo ""
echo "📡 服务地址:"
echo "   HTTP: http://localhost:8000"
echo "   gRPC: localhost:9000"
echo ""
echo "💡 测试接口: curl http://localhost:8000/helloworld/test"
echo ""
echo "按 Ctrl+C 停止服务"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

./bin/calculator-service -conf ./configs