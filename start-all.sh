#!/bin/bash

# 一键启动所有服务脚本
# 包含：后端服务、计算器前端、管理前端

set -e

# 获取项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "🚀 项目根目录: $PROJECT_ROOT"

# 定义颜色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查端口是否被占用
check_port() {
    local port=$1
    local service_name="$2"
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_warning "$service_name 端口 $port 已被占用，正在尝试关闭..."
        # 尝试关闭占用端口的进程
        local pids=$(lsof -Pi :$port -sTCP:LISTEN -t 2>/dev/null || true)
        if [ ! -z "$pids" ]; then
            echo $pids | xargs kill -9 2>/dev/null || true
            sleep 2
        fi
    fi
}

# 启动后端服务
start_backend() {
    log_info "启动 Calculator Backend Service..."
    
    cd "$PROJECT_ROOT/backend/calculator-service"
    
    # 检查并构建服务
    if [ ! -f "./bin/calculator-service" ]; then
        log_warning "后端服务未编译，正在编译..."
        make build
        if [ $? -ne 0 ]; then
            log_error "后端服务编译失败"
            return 1
        fi
        log_success "后端服务编译成功"
    fi
    
    # 检查端口
    check_port "10001" "Calculator Backend Service"
    
    # 启动服务
    nohup ./bin/calculator-service -conf ./configs > backend.log 2>&1 &
    local backend_pid=$!
    echo $backend_pid > backend.pid
    
    # 等待服务启动
    log_info "等待后端服务启动..."
    for i in {1..10}; do
        if curl -s http://localhost:10001/api/v1/admin/dashboard >/dev/null 2>&1; then
            log_success "Calculator Backend Service 启动成功 (PID: $backend_pid, Port: 10001)"
            return 0
        fi
        sleep 2
    done
    
    log_error "Calculator Backend Service 启动超时"
    return 1
}

# 启动计算器前端
start_calculator_front() {
    log_info "启动 Calculator Frontend..."
    
    cd "$PROJECT_ROOT/backend/calculator-front"
    
    # 检查 node_modules
    if [ ! -d "node_modules" ]; then
        log_warning "Calculator Frontend 依赖未安装，正在安装..."
        npm install
        if [ $? -ne 0 ]; then
            log_error "Calculator Frontend 依赖安装失败"
            return 1
        fi
        log_success "Calculator Frontend 依赖安装成功"
    fi
    
    # 检查端口
    check_port "5173" "Calculator Frontend"
    
    # 启动服务
    nohup npm run dev > calculator-front.log 2>&1 &
    local frontend_pid=$!
    echo $frontend_pid > calculator-front.pid
    
    # 等待服务启动
    log_info "等待 Calculator Frontend 启动..."
    for i in {1..15}; do
        if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
            log_success "Calculator Frontend 启动成功 (PID: $frontend_pid, Port: 5173)"
            return 0
        fi
        sleep 2
    done
    
    log_error "Calculator Frontend 启动超时"
    return 1
}

# 启动管理前端
start_admin_front() {
    log_info "启动 Admin Frontend..."
    
    cd "$PROJECT_ROOT/backend/admin-front"
    
    # 检查 node_modules
    if [ ! -d "node_modules" ]; then
        log_warning "Admin Frontend 依赖未安装，正在安装..."
        npm install
        if [ $? -ne 0 ]; then
            log_error "Admin Frontend 依赖安装失败"
            return 1
        fi
        log_success "Admin Frontend 依赖安装成功"
    fi
    
    # 检查端口
    check_port "5174" "Admin Frontend"
    
    # 启动服务
    nohup npm run dev -- --port 5174 > admin-front.log 2>&1 &
    local admin_pid=$!
    echo $admin_pid > admin-front.pid
    
    # 等待服务启动
    log_info "等待 Admin Frontend 启动..."
    for i in {1..15}; do
        if lsof -Pi :5174 -sTCP:LISTEN -t >/dev/null 2>&1; then
            log_success "Admin Frontend 启动成功 (PID: $admin_pid, Port: 5174)"
            return 0
        fi
        sleep 2
    done
    
    log_error "Admin Frontend 启动超时"
    return 1
}

# 显示服务状态
show_status() {
    echo
    echo "================================================================="
    echo "                        服务状态"
    echo "================================================================="
    
    # 后端服务
    if lsof -Pi :10001 -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_success "Calculator Backend Service: 运行中 (Port: 10001)"
        echo "   📡 API地址: http://localhost:10001"
        echo "   📊 管理面板: http://localhost:10001/api/v1/admin/dashboard"
    else
        log_error "Calculator Backend Service: 未运行 (Port: 10001)"
    fi
    echo
    
    # 计算器前端
    if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_success "Calculator Frontend: 运行中 (Port: 5173)"
        echo "   🧮 计算器: http://localhost:5173"
    else
        log_error "Calculator Frontend: 未运行 (Port: 5173)"
    fi
    echo
    
    # 管理前端
    if lsof -Pi :5174 -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_success "Admin Frontend: 运行中 (Port: 5174)"
        echo "   👑 管理后台: http://localhost:5174"
    else
        log_error "Admin Frontend: 未运行 (Port: 5174)"
    fi
    echo
    
    echo "================================================================="
    echo "💡 提示:"
    echo "   - 查看后端日志: tail -f backend/calculator-service/backend.log"
    echo "   - 查看前端日志: tail -f backend/calculator-front/calculator-front.log"
    echo "   - 查看管理日志: tail -f backend/admin-front/admin-front.log"
    echo "   - 停止服务: ./stop-all.sh"
    echo "   - 重启服务: ./restart-all.sh"
    echo "================================================================="
}

# 主函数
main() {
    echo "================================================================="
    echo "          🚀 启动 Check Today 计算器系统"
    echo "================================================================="
    
    # 返回项目根目录
    cd "$PROJECT_ROOT"
    
    # 启动后端服务
    if ! start_backend; then
        log_error "后端服务启动失败，终止启动流程"
        exit 1
    fi
    
    # 启动计算器前端
    if ! start_calculator_front; then
        log_error "计算器前端启动失败，但后端服务仍在运行"
    fi
    
    # 启动管理前端
    if ! start_admin_front; then
        log_error "管理前端启动失败，但其他服务仍在运行"
    fi
    
    # 显示服务状态
    show_status
}

# 捕获 Ctrl+C 信号
trap 'echo -e "\n${YELLOW}正在停止服务...${NC}"; ./stop-all.sh 2>/dev/null || true; exit 0' INT

# 运行主函数
main "$@"