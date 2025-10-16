#!/bin/bash

# 自动化部署脚本（使用 expect）

SERVER_USER="root"
SERVER_IP="47.97.77.163"
REMOTE_DIR="/opt/calculator-service"
PASSWORD_FILE="$HOME/.ssh/.aliyunpasswd"

# 读取密码
if [ ! -f "$PASSWORD_FILE" ]; then
    echo "错误: 密码文件 $PASSWORD_FILE 不存在"
    exit 1
fi

PASSWORD=$(cat "$PASSWORD_FILE")

echo "==================================="
echo "  自动化部署脚本"
echo "==================================="

# 1. 上传部署包
echo ""
echo "[1/2] 上传部署包到服务器..."
expect << EOF
set timeout 60
spawn scp deploy-package.tar.gz server-deploy.sh ${SERVER_USER}@${SERVER_IP}:${REMOTE_DIR}/
expect {
    "password:" {
        send "${PASSWORD}\r"
        exp_continue
    }
    "100%" {
        puts "上传完成"
    }
    timeout {
        puts "上传超时"
        exit 1
    }
    eof
}
expect eof
EOF

if [ $? -ne 0 ]; then
    echo "✗ 上传失败"
    exit 1
fi
echo "✓ 上传完成"

# 2. SSH 到服务器执行部署
echo ""
echo "[2/2] 连接服务器执行部署..."
expect << 'EOF'
set timeout 1200
set password [exec cat $env(HOME)/.ssh/.aliyunpasswd]
spawn ssh root@47.97.77.163 "cd /opt/calculator-service && chmod +x server-deploy.sh && ./server-deploy.sh"
expect {
    "password:" {
        send "$password\r"
        exp_continue
    }
    "✓ Docker 服务已在后台启动" {
        puts "部署成功"
    }
    "ERROR" {
        puts "部署出现错误"
    }
    timeout {
        puts "部署超时（可能是在下载依赖，请稍等...）"
    }
    eof
}
expect eof
EOF

echo ""
echo "==================================="
echo "  部署脚本执行完成！"
echo "  请检查服务状态"
echo "==================================="
