#!/bin/bash

# 服务器端部署脚本
# 在服务器上执行此脚本

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}  服务器端部署脚本${NC}"
echo -e "${GREEN}================================${NC}"
echo ""

DEPLOY_DIR="/opt/calculator-service"

# 创建部署目录
echo -e "${YELLOW}[1/5]${NC} 创建部署目录..."
mkdir -p $DEPLOY_DIR
cd $DEPLOY_DIR
echo -e "${GREEN}✓${NC} 目录已创建: $DEPLOY_DIR"
echo ""

# 检查并安装 Docker
echo -e "${YELLOW}[2/5]${NC} 检查 Docker..."
if ! command -v docker &> /dev/null; then
    echo "正在安装 Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl start docker
    systemctl enable docker
    echo -e "${GREEN}✓${NC} Docker 安装完成"
else
    echo -e "${GREEN}✓${NC} Docker 已安装"
fi
echo ""

# 检查并安装 docker-compose
echo -e "${YELLOW}[3/5]${NC} 检查 docker-compose..."
if ! command -v docker-compose &> /dev/null; then
    echo "正在安装 docker-compose..."
    curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo -e "${GREEN}✓${NC} docker-compose 安装完成"
else
    echo -e "${GREEN}✓${NC} docker-compose 已安装"
fi
echo ""

# 解压部署包
echo -e "${YELLOW}[4/5]${NC} 解压部署包..."
if [ -f "deploy-package.tar.gz" ]; then
    tar -xzf deploy-package.tar.gz
    echo -e "${GREEN}✓${NC} 部署包解压完成"
else
    echo -e "${YELLOW}⚠${NC}  未找到 deploy-package.tar.gz，请先上传文件"
    exit 1
fi
echo ""

# 启动服务
echo -e "${YELLOW}[5/5]${NC} 启动服务..."

# 停止旧服务
docker-compose down 2>/dev/null || true

# 启动新服务
docker-compose up -d --build

echo -e "${GREEN}✓${NC} 服务启动完成"
echo ""

# 显示服务状态
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}  部署完成！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "服务状态："
docker-compose ps
echo ""
echo "访问地址："
echo "  - 管理后台: http://www.camellia.ac.cn"
echo "  - API服务:  http://www.camellia.ac.cn:10001"
echo ""
echo "查看日志："
echo "  docker-compose logs -f"
echo ""
