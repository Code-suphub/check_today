#!/bin/bash

# API 测试脚本
# 用法: ./test_apis.sh

BASE_URL="http://localhost:8000"
TEST_RESULTS=()
PASS_COUNT=0
FAIL_COUNT=0

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试函数
test_api() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local expected_code=$5
    local auth_token=$6
    
    echo -n "Testing: $name ... "
    
    if [ -n "$auth_token" ]; then
        if [ "$method" = "GET" ]; then
            response=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $auth_token" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -H "Authorization: Bearer $auth_token" -d "$data" "$BASE_URL$endpoint")
        fi
    else
        if [ "$method" = "GET" ]; then
            response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint")
        fi
    fi
    
    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" = "$expected_code" ] || [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $http_code)"
        TEST_RESULTS+=("✓ $name")
        ((PASS_COUNT++))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC} (HTTP $http_code)"
        echo "  Response: $body" | head -3
        TEST_RESULTS+=("✗ $name (HTTP $http_code)")
        ((FAIL_COUNT++))
        return 1
    fi
}

echo "=========================================="
echo "  API 接口测试"
echo "=========================================="
echo ""
echo "Base URL: $BASE_URL"
echo "开始时间: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# 1. 健康检查
echo "=========================================="
echo "1. 基础健康检查"
echo "=========================================="
test_api "Health Check" "GET" "/healthz" "" "200"
echo ""

# 2. 文章相关 API (无需认证)
echo "=========================================="
echo "2. 文章系统 API (公开接口)"
echo "=========================================="
test_api "获取文章列表" "GET" "/api/v1/articles?page=1&page_size=10" "" "200"
test_api "获取文章分类" "GET" "/api/v1/articles/categories" "" "200"
test_api "搜索文章" "GET" "/api/v1/articles?keyword=test" "" "200"
echo ""

# 3. 微信登录 API (需要有效的 code，这里测试会失败是正常的)
echo "=========================================="
echo "3. 认证系统 API"
echo "=========================================="
echo "注意: 微信登录需要有效的 code，测试失败是正常的"
test_api "微信登录接口" "POST" "/api/v1/auth/wechat-login" '{"code":"test_code"}' "400"
echo ""

# 4. 用户 API (需要认证，会失败)
echo "=========================================="
echo "4. 用户系统 API (需要认证)"
echo "=========================================="
echo "注意: 以下接口需要 JWT Token，未认证会返回 401"
test_api "获取用户信息" "GET" "/api/v1/user/info" "" "401"
test_api "更新用户信息" "PUT" "/api/v1/user/info" '{"nickname":"test"}' "401"
echo ""

# 5. 访问统计 API (需要认证)
echo "=========================================="
echo "5. 访问统计 API (需要认证)"
echo "=========================================="
test_api "记录访问" "POST" "/api/v1/visit/record" '{"calculator_id":"test","page_path":"/test"}' "401"
test_api "获取用户访问统计" "GET" "/api/v1/visit/user/stats" "" "401"
test_api "获取每日统计" "GET" "/api/v1/visit/daily/stats" "" "401"
echo ""

# 6. 月经记录 API (需要认证)
echo "=========================================="
echo "6. 月经记录同步 API (需要认证)"
echo "=========================================="
test_api "同步月经记录" "POST" "/api/v1/sync/menstrual" '{"records":[]}' "401"
test_api "获取月经记录" "GET" "/api/v1/sync/menstrual" "" "401"
echo ""

# 7. 预测 API (需要认证)
echo "=========================================="
echo "7. 月经周期预测 API (需要认证)"
echo "=========================================="
test_api "预测月经周期" "POST" "/api/v1/prediction/menstrual" '{}' "401"
test_api "预测排卵期" "POST" "/api/v1/prediction/ovulation" '{}' "401"
echo ""

# 8. 薪资计算 API (需要认证)
echo "=========================================="
echo "8. 薪资计算 API (需要认证)"
echo "=========================================="
test_api "计算薪资" "POST" "/api/v1/calculator/salary" '{"base_salary":10000}' "401"
test_api "获取薪资历史" "GET" "/api/v1/calculator/salary/history" "" "401"
test_api "获取年度汇总" "GET" "/api/v1/calculator/salary/annual-summary?year=2025" "" "401"
echo ""

# 9. 管理后台 API (需要认证)
echo "=========================================="
echo "9. 管理后台 API (需要认证)"
echo "=========================================="
test_api "Dashboard 数据" "GET" "/api/v1/admin/dashboard" "" "401"
test_api "用户列表" "GET" "/api/v1/admin/users?page=1&page_size=10" "" "401"
test_api "API 日志" "GET" "/api/v1/admin/api-logs?page=1&page_size=10" "" "401"
echo ""

# 汇总
echo "=========================================="
echo "  测试结果汇总"
echo "=========================================="
echo ""
echo -e "${GREEN}通过: $PASS_COUNT${NC}"
echo -e "${RED}失败: $FAIL_COUNT${NC}"
echo "总计: $((PASS_COUNT + FAIL_COUNT))"
echo ""
echo "通过率: $(awk "BEGIN {printf \"%.1f\", ($PASS_COUNT/($PASS_COUNT+$FAIL_COUNT))*100}")%"
echo ""

# 详细结果
echo "详细结果:"
for result in "${TEST_RESULTS[@]}"; do
    if [[ $result == ✓* ]]; then
        echo -e "${GREEN}$result${NC}"
    else
        echo -e "${RED}$result${NC}"
    fi
done
echo ""

echo "结束时间: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# 返回码
if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}所有测试通过！${NC}"
    exit 0
else
    echo -e "${YELLOW}部分测试失败，详见上方结果${NC}"
    exit 1
fi
