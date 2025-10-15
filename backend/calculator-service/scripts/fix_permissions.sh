#!/bin/bash

# ============================================
# 数据库序列权限修复脚本
# ============================================
# 用途：为calculator_user授予序列权限
# 执行前提：需要postgres超级用户密码
# ============================================

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║           数据库序列权限修复工具                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# 数据库配置
DB_HOST="47.97.77.163"
DB_PORT="5432"
DB_NAME="calculator_db"
DB_USER="postgres"  # 需要超级用户权限
TARGET_USER="calculator_user"

# 提示输入postgres密码
echo -e "${YELLOW}请输入postgres超级用户密码:${NC}"
read -s POSTGRES_PASSWORD
echo ""

# 测试连接
echo -e "${YELLOW}正在测试数据库连接...${NC}"
if PGPASSWORD="$POSTGRES_PASSWORD" psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT 1;" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ 数据库连接成功${NC}"
else
    echo -e "${RED}✗ 数据库连接失败，请检查密码${NC}"
    exit 1
fi

# 执行权限授予
echo ""
echo -e "${YELLOW}正在授予序列权限...${NC}"

PGPASSWORD="$POSTGRES_PASSWORD" psql -h $DB_HOST -U $DB_USER -d $DB_NAME << 'EOSQL'

-- 授予所有序列的USAGE和SELECT权限
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO calculator_user;

-- 单独确认关键序列
GRANT USAGE, SELECT ON SEQUENCE visit_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE menstrual_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE users_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE prediction_history_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE salary_records_id_seq TO calculator_user;

-- 设置未来序列的默认权限
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO calculator_user;

-- 显示成功消息
SELECT '权限授予成功！' AS status;

EOSQL

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ 序列权限授予成功${NC}"
else
    echo -e "${RED}✗ 权限授予失败${NC}"
    exit 1
fi

# 验证权限
echo ""
echo -e "${YELLOW}正在验证权限...${NC}"

PGPASSWORD="$POSTGRES_PASSWORD" psql -h $DB_HOST -U $DB_USER -d $DB_NAME << 'EOSQL'

-- 检查关键序列的权限
SELECT 
    sequence_name,
    has_sequence_privilege('calculator_user', 'public.'||sequence_name, 'USAGE') as has_usage,
    has_sequence_privilege('calculator_user', 'public.'||sequence_name, 'SELECT') as has_select
FROM pg_sequences 
WHERE schemaname = 'public' 
  AND sequence_name IN ('visit_records_id_seq', 'menstrual_records_id_seq')
ORDER BY sequence_name;

EOSQL

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                  权限修复完成！                               ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}下一步：${NC}"
echo "  1. 重启Go服务: cd ../calculator-service && ./start.sh"
echo "  2. 运行测试: cd ../../ && node backend/test-with-token.js"
echo ""
echo -e "${GREEN}预期结果：${NC}"
echo "  • 访问记录创建接口将正常工作"
echo "  • 月经记录上传接口将正常工作"
echo "  • 测试通过率将从 82.35% 提升到 88.24%"
echo ""
