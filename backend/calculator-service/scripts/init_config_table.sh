#!/bin/bash

# config表初始化脚本
# 用途：创建config表并插入初始配置数据

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  Config 表初始化工具${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""

# 切换到scripts目录
cd "$(dirname "$0")"

# 检查SQL文件是否存在
if [ ! -f "create_config_table.sql" ]; then
    echo -e "${RED}❌ 错误: create_config_table.sql 文件不存在${NC}"
    exit 1
fi

# 从配置文件读取数据库连接信息
CONFIG_FILE="../configs/config.yaml"
if [ -f "$CONFIG_FILE" ]; then
    echo -e "${YELLOW}📄 从配置文件读取数据库连接...${NC}"
    # 提取数据库连接字符串（简单的grep方式）
    DB_URL=$(grep -A 5 "database:" "$CONFIG_FILE" | grep "source:" | sed 's/.*source: //' | tr -d '"' | tr -d ' ')
    
    if [ -n "$DB_URL" ]; then
        echo -e "${GREEN}✅ 已从配置文件获取数据库连接${NC}"
        export DATABASE_URL="$DB_URL"
    fi
fi

# 如果没有从配置文件获取到，使用默认值
if [ -z "$DATABASE_URL" ]; then
    echo -e "${YELLOW}⚠️  使用默认数据库连接${NC}"
    export DATABASE_URL="postgresql://calculator_user:Calculator@2025!@47.97.77.163:5432/calculator_db?sslmode=disable"
fi

# 编译并执行Go程序
echo -e "\n${YELLOW}🔧 编译初始化程序...${NC}"
go build -o create_config_table create_config_table.go

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 编译失败${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 编译成功${NC}"

# 执行初始化程序
echo -e "\n${YELLOW}🚀 执行初始化...${NC}"
./create_config_table

# 清理编译产物
rm -f create_config_table

echo -e "\n${GREEN}✨ 完成！${NC}"
