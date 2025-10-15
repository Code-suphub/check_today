# 数据库序列权限修复指南

## 问题描述

当前有两个接口因为数据库序列权限不足而失败：

1. **访问记录创建** (POST /api/v1/visit/record)
   - 错误：`permission denied for sequence visit_records_id_seq`

2. **月经记录上传** (POST /api/v1/sync/menstrual/upload)
   - 错误：`permission denied for sequence menstrual_records_id_seq`

## 原因分析

- 序列（sequences）的所有者是`postgres`超级用户
- 应用使用的数据库用户`calculator_user`没有这些序列的USAGE和SELECT权限
- 插入数据时需要调用`nextval()`函数获取下一个ID，这需要序列的USAGE权限

## 解决方案

### 方案一：使用postgres超级用户执行（推荐）

**步骤 1**: 以postgres用户连接数据库

```bash
psql -h 47.97.77.163 -U postgres -d calculator_db
```

**步骤 2**: 执行以下SQL授予权限

```sql
-- 授予所有序列的USAGE和SELECT权限
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO calculator_user;

-- 设置未来创建的序列的默认权限
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO calculator_user;
```

**步骤 3**: 验证权限

```sql
-- 检查关键序列的权限
SELECT sequence_schema, sequence_name, 
       has_sequence_privilege('calculator_user', sequence_schema||'.'||sequence_name, 'USAGE') as has_usage,
       has_sequence_privilege('calculator_user', sequence_schema||'.'||sequence_name, 'SELECT') as has_select
FROM information_schema.sequences 
WHERE sequence_schema = 'public' 
  AND sequence_name IN ('visit_records_id_seq', 'menstrual_records_id_seq');
```

预期输出应该显示两列都是`t` (true)。

### 方案二：使用SQL脚本执行

已准备好SQL脚本：`fix_sequence_permissions.sql`

**执行命令**:
```bash
psql -h 47.97.77.163 -U postgres -d calculator_db -f scripts/fix_sequence_permissions.sql
```

### 方案三：请DBA执行

如果你没有postgres超级用户权限，请将以下SQL发送给DBA执行：

```sql
-- ============================================
-- 为calculator_user授予序列权限
-- ============================================

-- 授予所有现有序列的权限
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO calculator_user;

-- 授予关键序列的权限（确保）
GRANT USAGE, SELECT ON SEQUENCE visit_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE menstrual_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE users_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE prediction_history_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE salary_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE articles_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE api_logs_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE city_insurance_rates_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE comments_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE share_group_members_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE share_groups_id_seq TO calculator_user;

-- 设置未来创建序列的默认权限
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO calculator_user;

-- 验证
SELECT 'Permissions granted successfully!' AS status;
```

## 临时解决方案（不推荐）

如果暂时无法修复数据库权限，可以使用以下临时方案：

### 修改GORM配置使用数据库的OWNER权限

修改`configs/config.yaml`中的数据库连接字符串，如果有其他具有足够权限的用户：

```yaml
database:
  source: postgresql://[有权限的用户]:[密码]@47.97.77.163:5432/calculator_db?sslmode=disable
```

## 验证修复

权限修复后，运行测试脚本验证：

```bash
# 运行完整测试
node backend/test-with-token.js

# 或者单独测试受影响的接口
curl -X POST http://localhost:8000/api/v1/visit/record \
  -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "calculator_id": "test-calculator",
    "page_path": "/pages/test/index"
  }'
```

## 预期结果

修复后，测试通过率应该从当前的**82.35%**提升到**88.24%** (15/17)。

剩余1个失败的接口（薪资计算）是因为缺少配置数据，与权限无关。

## 需要的凭证信息

- **数据库主机**: 47.97.77.163
- **数据库名**: calculator_db  
- **需要的用户**: postgres (或其他超级用户)
- **目标用户**: calculator_user

## 相关文档

- [修复报告](../FIX_REPORT.md)
- [测试报告](../API_TEST_REPORT.md)
- [SQL脚本](./fix_sequence_permissions.sql)

---

**创建时间**: 2025-10-13 20:35  
**优先级**: 高  
**预计修复时间**: 5分钟
