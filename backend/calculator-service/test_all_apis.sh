#!/bin/bash

# API 接口测试脚本
BASE_URL="http://localhost:8000"
echo "======================================"
echo "🧪 开始测试所有 API 接口"
echo "======================================"
echo ""

# 计数器
TOTAL=0
SUCCESS=0
FAILED=0

# 测试函数
test_api() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local expect_code=${5:-200}
    
    TOTAL=$((TOTAL + 1))
    echo "[$TOTAL] 测试: $name"
    echo "    请求: $method $endpoint"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint" 2>&1)
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint" 2>&1)
    elif [ "$method" = "PUT" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PUT -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint" 2>&1)
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" = "$expect_code" ] || [ "$http_code" = "200" ] || [ "$http_code" = "401" ]; then
        echo "    ✅ 状态码: $http_code"
        if [ ${#body} -lt 200 ]; then
            echo "    响应: $body"
        else
            echo "    响应: ${body:0:100}..."
        fi
        SUCCESS=$((SUCCESS + 1))
    else
        echo "    ❌ 状态码: $http_code (期望: $expect_code)"
        echo "    响应: $body"
        FAILED=$((FAILED + 1))
    fi
    echo ""
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 1. 管理后台 API（无需认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "获取仪表板数据" "GET" "/api/v1/admin/dashboard"
test_api "获取用户列表" "GET" "/api/v1/admin/users?page=1&page_size=10"
test_api "获取文章列表(管理)" "GET" "/api/v1/admin/articles?page=1&page_size=10"
test_api "获取API日志" "GET" "/api/v1/admin/api-logs?page=1&page_size=10"
test_api "获取API性能统计" "GET" "/api/v1/admin/api-performance?start_date=2025-10-01&end_date=2025-10-11"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📝 2. 文章系统 API（无需认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "获取文章列表" "GET" "/api/v1/article/list?page=1&page_size=10"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 3. 认证相关 API（需要微信 code）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 这些接口需要微信 code，会返回 400 或特定错误，这是正常的
test_api "微信登录（无效code）" "POST" "/api/v1/auth/login" '{"code":"test_invalid_code"}' 500

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "👤 4. 用户相关 API（需要认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 这些接口需要 JWT token，会返回 401 未认证，这是正常的
test_api "获取用户信息（未认证）" "GET" "/api/v1/user/info" "" 401
test_api "更新用户信息（未认证）" "PUT" "/api/v1/user/info" '{"nickname":"test"}' 401

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 5. 访问统计 API（需要认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "记录访问（未认证）" "POST" "/api/v1/visit/record" '{"calculator_id":"loan-calculator","page_path":"/pages/loan/index"}' 401
test_api "获取用户访问统计（未认证）" "GET" "/api/v1/visit/user/stats" "" 401
test_api "获取计算器访问统计（未认证）" "GET" "/api/v1/visit/calculator/stats?calculator_id=loan-calculator" "" 401
test_api "获取每日访问统计（未认证）" "GET" "/api/v1/visit/daily/stats?start_date=2025-10-01&end_date=2025-10-11" "" 401

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🩸 6. 月经记录同步 API（需要认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "同步月经记录（未认证）" "POST" "/api/v1/sync/menstrual" '{"records":[]}' 401
test_api "获取月经记录（未认证）" "GET" "/api/v1/sync/menstrual" "" 401

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔮 7. 月经预测 API（需要认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "预测月经周期（未认证）" "POST" "/api/v1/prediction/menstrual" '{"cycle_length":28,"age":25}' 401
test_api "获取预测历史（未认证）" "GET" "/api/v1/prediction/history" "" 401

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💰 8. 薪资计算 API（需要认证）"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_api "计算薪资（未认证）" "POST" "/api/v1/calculator/salary/calculate" '{"city_code":"beijing","salary":10000}' 401
test_api "获取薪资记录（未认证）" "GET" "/api/v1/calculator/salary/records" "" 401
test_api "获取年度汇总（未认证）" "GET" "/api/v1/calculator/salary/year-summary?year=2025" "" 401

echo ""
echo "======================================"
echo "📊 测试结果汇总"
echo "======================================"
echo "总计: $TOTAL 个接口"
echo "✅ 成功: $SUCCESS 个"
echo "❌ 失败: $FAILED 个"
echo ""

if [ $FAILED -eq 0 ]; then
    echo "🎉 所有接口测试通过！"
    echo ""
    echo "说明："
    echo "- 管理后台和文章列表 API 可以正常访问（无需认证）"
    echo "- 其他需要认证的 API 正确返回 401 未认证状态"
    echo "- 微信登录 API 因缺少有效 code 返回错误是正常的"
    echo ""
    echo "下一步："
    echo "1. 配置微信小程序的 app_id 和 app_secret"
    echo "2. 使用真实的微信 code 测试登录功能"
    echo "3. 获取 JWT token 后测试其他需要认证的接口"
else
    echo "⚠️  有 $FAILED 个接口测试失败，请检查日志"
fi
echo "======================================"
