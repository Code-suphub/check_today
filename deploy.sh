#!/bin/bash

# 计算器服务部署脚本
# 用途：将项目部署到服务器 47.97.77.163

set -e  # 遇到错误立即退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
SERVER_USER="root"
SERVER_HOST="47.97.77.163"
SERVER_DIR="/opt/calculator-service"
PROJECT_DIR=$(pwd)

echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}  计算器服务部署脚本${NC}"
echo -e "${GREEN}================================${NC}"
echo ""

# 步骤1: 检查本地环境
echo -e "${YELLOW}[1/6]${NC} 检查本地环境..."
if ! command -v docker &> /dev/null; then
    echo -e "${RED}错误: 未安装 Docker${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}错误: 未安装 docker-compose${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} 本地环境检查通过"
echo ""

# 步骤2: 构建前端
echo -e "${YELLOW}[2/6]${NC} 构建前端应用..."
cd backend/admin-front
npm run build
cd ../..
echo -e "${GREEN}✓${NC} 前端构建完成"
echo ""

# 步骤3: 打包项目
echo -e "${YELLOW}[3/6]${NC} 打包项目文件..."
tar -czf deploy-package.tar.gz \
    docker-compose.yml \
    backend/calculator-service \
    backend/admin-front/dist \
    backend/admin-front/nginx.conf \
    backend/admin-front/Dockerfile \
    --exclude='backend/calculator-service/bin' \
    --exclude='backend/calculator-service/.git' \
    --exclude='backend/admin-front/node_modules'
echo -e "${GREEN}✓${NC} 项目打包完成: deploy-package.tar.gz"
echo ""

# 步骤4: 上传到服务器
echo -e "${YELLOW}[4/6]${NC} 上传到服务器..."
ssh ${SERVER_USER}@${SERVER_HOST} "mkdir -p ${SERVER_DIR}"
scp deploy-package.tar.gz ${SERVER_USER}@${SERVER_HOST}:${SERVER_DIR}/
echo -e "${GREEN}✓${NC} 文件上传完成"
echo ""

# 步骤5: 在服务器上部署
echo -e "${YELLOW}[5/6]${NC} 在服务器上部署..."
ssh ${SERVER_USER}@${SERVER_HOST} << 'ENDSSH'
    set -e
    cd /opt/calculator-service
    
    # 解压
    tar -xzf deploy-package.tar.gz
    
    # 检查 Docker
    if ! command -v docker &> /dev/null; then
        echo "安装 Docker..."
        curl -fsSL https://get.docker.com | sh
        systemctl start docker
        systemctl enable docker
    fi
    
    # 检查 docker-compose
    if ! command -v docker-compose &> /dev/null; then
        echo "安装 docker-compose..."
        curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
        chmod +x /usr/local/bin/docker-compose
    fi
    
    # 停止旧容器
    docker-compose down 2>/dev/null || true
    
    # 启动新容器
    docker-compose up -d --build
    
    echo "部署完成！"
ENDSSH
echo -e "${GREEN}✓${NC} 服务器部署完成"
echo ""

# 步骤6: 清理本地临时文件
echo -e "${YELLOW}[6/6]${NC} 清理临时文件..."
rm -f deploy-package.tar.gz
echo -e "${GREEN}✓${NC} 清理完成"
echo ""

# 显示服务状态
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}  部署成功！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "访问地址："
echo "  - 管理后台: http://47.97.77.163:3000"
echo "  - API服务:  http://47.97.77.163:10001"
echo ""
echo "查看服务状态："
echo "  ssh ${SERVER_USER}@${SERVER_HOST} 'cd ${SERVER_DIR} && docker-compose ps'"
echo ""
echo "查看日志："
echo "  ssh ${SERVER_USER}@${SERVER_HOST} 'cd ${SERVER_DIR} && docker-compose logs -f'"
echo ""
