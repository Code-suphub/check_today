#!/bin/bash

# 重启所有服务脚本

set -e

# 获取脚本目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 定义颜色
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}================================================================="
echo -e "          🔄 重启 Check Today 计算器系统"
echo -e "=================================================================${NC}"

# 停止所有服务
echo "正在停止所有服务..."
"$SCRIPT_DIR/stop-all.sh"

echo
echo "等待 3 秒..."
sleep 3

# 启动所有服务
echo "正在启动所有服务..."
"$SCRIPT_DIR/start-all.sh"