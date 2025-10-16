#!/bin/bash

# 停止所有服务脚本

set -e

# 获取项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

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

# 停止指定端口的服务
stop_service_by_port() {
    local port=$1
    local service_name="$2"
    
    local pids=$(lsof -Pi :$port -sTCP:LISTEN -t 2>/dev/null || true)
    
    if [ ! -z "$pids" ]; then
        log_info "停止 $service_name (端口 $port)..."
        echo $pids | xargs kill -15 2>/dev/null || true
        sleep 2
        
        # 检查是否还在运行，如果是则强制关闭
        local remaining_pids=$(lsof -Pi :$port -sTCP:LISTEN -t 2>/dev/null || true)
        if [ ! -z "$remaining_pids" ]; then
            log_warning "强制停止 $service_name..."
            echo $remaining_pids | xargs kill -9 2>/dev/null || true
        fi
        
        log_success "$service_name 已停止"
    else
        log_info "$service_name 未运行"
    fi
}

# 停止通过PID文件记录的服务
stop_service_by_pid() {
    local pid_file="$1"
    local service_name="$2"
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 $pid 2>/dev/null; then
            log_info "停止 $service_name (PID: $pid)..."
            kill -15 $pid 2>/dev/null || true
            sleep 2
            
            # 检查是否还在运行
            if kill -0 $pid 2>/dev/null; then
                log_warning "强制停止 $service_name..."
                kill -9 $pid 2>/dev/null || true
            fi
            
            log_success "$service_name 已停止"
        fi
        rm -f "$pid_file"
    fi
}

# 主函数
main() {
    echo "================================================================="
    echo "          🛑 停止 Check Today 计算器系统"
    echo "================================================================="
    
    cd "$PROJECT_ROOT"
    
    # 通过端口停止服务
    stop_service_by_port "10001" "Calculator Backend Service"
    stop_service_by_port "5173" "Calculator Frontend"
    stop_service_by_port "5174" "Admin Frontend"
    
    # 通过PID文件停止服务
    stop_service_by_pid "backend/calculator-service/backend.pid" "Calculator Backend Service"
    stop_service_by_pid "backend/calculator-front/calculator-front.pid" "Calculator Frontend"
    stop_service_by_pid "backend/admin-front/admin-front.pid" "Admin Frontend"
    
    # 清理额外的node进程
    log_info "清理可能残留的Node.js进程..."
    pkill -f "vite.*calculator" 2>/dev/null || true
    pkill -f "calculator-service" 2>/dev/null || true
    
    echo "================================================================="
    log_success "所有服务已停止"
    echo "================================================================="
}

# 运行主函数
main "$@"