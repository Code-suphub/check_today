# 数据库设置指南

## 📋 概述

本项目使用 **Supabase PostgreSQL** 作为数据库。本文档指导你完成数据库的连接和初始化。

## 🔑 第一步：获取数据库连接信息

### 方式 1：从 Supabase Dashboard 获取（推荐）

1. 访问 [Supabase Dashboard](https://supabase.com/dashboard)
2. 选择你的项目
3. 进入 **Settings** → **Database**
4. 找到 **Connection string** 部分
5. 选择 **URI** 格式，复制连接字符串

示例格式：
```
postgresql://postgres.xxxxx:PASSWORD@db.xxxxx.supabase.co:5432/postgres
```

### 方式 2：使用 Connection Pooling（生产环境推荐）

在同一页面找到 **Connection Pooling** 部分，使用 Transaction mode：
```
postgresql://postgres.xxxxx:PASSWORD@aws-0-xx-xx.pooler.supabase.com:6543/postgres
```

## 🔐 第二步：处理密码中的特殊字符

如果密码包含特殊字符，需要进行 URL 编码：

| 字符 | URL 编码 |
|------|---------|
| `=`  | `%3D`   |
| `#`  | `%23`   |
| `@`  | `%40`   |
| `&`  | `%26`   |
| `?`  | `%3F`   |
| `/`  | `%2F`   |

**示例**：
- 原密码：`8D=pN2vKW#lqy`
- 编码后：`8D%3DpN2vKW%23lqy`

## 🧪 第三步：测试数据库连接

```bash
cd backend/calculator-service/scripts

# 方式 1: 使用环境变量
export DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres"
go run test_db_interactive.go

# 方式 2: 传入参数
go run test_db_interactive.go "YOUR_ENCODED_PASSWORD"
```

成功输出示例：
```
🔗 正在连接 Supabase PostgreSQL...
✅ 数据库连接成功！
📊 PostgreSQL 版本: PostgreSQL 15.x ...
✅ 所有测试通过！可以开始创建表了。
```

## 🏗️ 第四步：创建数据库表

一旦连接测试成功，执行以下命令创建表：

```bash
cd backend/calculator-service/scripts

# 使用环境变量
export DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres"
go run create_tables.go

# 或传入参数
go run create_tables.go "postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres"
```

这将自动：
1. ✅ 创建 10 个数据表
2. ✅ 创建所有索引和约束
3. ✅ 插入初始数据（10个城市的五险一金费率）
4. ✅ 设置自动更新时间的触发器

成功输出：
```
🔗 连接数据库...
✅ 数据库连接成功
🚀 创建表结构...
✅ 表结构创建成功
🚀 插入初始化数据...
✅ 初始化数据插入成功

📋 数据库表列表:
   1. api_logs
   2. articles
   3. city_insurance_rates
   4. comments
   5. menstrual_records
   6. salary_records
   7. share_group_members
   8. share_groups
   9. users
  10. visit_records

🎉 数据库初始化完成！
```

## 📝 第五步：配置项目

### 1. 创建 .env 文件

```bash
cd backend/calculator-service
cp .env.example .env
```

### 2. 编辑 .env 文件

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres
WECHAT_APP_ID=your-app-id
WECHAT_APP_SECRET=your-app-secret
JWT_SECRET=your-secret-key
```

### 3. 更新 config.yaml

编辑 `configs/config.yaml`，将 `YOUR_PASSWORD` 替换为你的实际密码（记得 URL 编码）。

## 🎯 数据库表说明

创建的 10 个表：

| 表名 | 说明 | 主要用途 |
|------|------|---------|
| `users` | 用户表 | 存储用户基本信息 |
| `visit_records` | 访问记录表 | 埋点统计 |
| `menstrual_records` | 月经记录表 | 月经周期管理 |
| `share_groups` | 共享组表 | 多人协作 |
| `share_group_members` | 共享组成员表 | 成员管理 |
| `salary_records` | 薪资记录表 | 五险一金计算 |
| `articles` | 文章表 | 内容管理 |
| `comments` | 评论表 | 文章评论 |
| `api_logs` | 接口日志表 | 接口监控 |
| `city_insurance_rates` | 城市费率表 | 五险一金费率 |

## 🔍 验证数据库

### 在 Supabase Dashboard 中查看

1. 进入 **Table Editor**
2. 应该能看到所有 10 个表
3. 点击 `city_insurance_rates` 查看初始数据（10个城市）

### 使用 SQL 查询

在 **SQL Editor** 中执行：

```sql
-- 查看所有表
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

-- 查看城市费率数据
SELECT city_name, year, base_min, base_max FROM city_insurance_rates;

-- 查看表记录数
SELECT 
    tablename,
    n_live_tup AS row_count
FROM pg_stat_user_tables
ORDER BY tablename;
```

## ❓ 常见问题

### Q1: 密码认证失败

**错误**：`password authentication failed for user "postgres"`

**解决**：
1. 确认密码正确（从 Supabase Dashboard 复制）
2. 确认特殊字符已正确 URL 编码
3. 尝试重置数据库密码：Settings → Database → Reset database password

### Q2: 连接超时

**错误**：`connection timeout`

**解决**：
1. 检查网络连接
2. 确认 Supabase 项目未暂停
3. 尝试使用 Connection Pooling URL

### Q3: SSL 错误

**错误**：`SSL connection error`

**解决**：
在连接字符串末尾添加 `?sslmode=require`：
```
postgresql://...?sslmode=require
```

### Q4: 表已存在

**错误**：`relation "xxx" already exists`

**说明**：这不是错误，表已经创建过了。可以安全忽略。

## 🚀 下一步

数据库初始化完成后，你可以：

1. ✅ 启动 Kratos 服务
2. ✅ 开始实现 API 接口
3. ✅ 进行前后端联调

返回 [Tasks Document](../../.spec-workflow/specs/calculator-backend-features/tasks.md) 继续开发。

## 📚 参考资料

- [Supabase Database 文档](https://supabase.com/docs/guides/database)
- [PostgreSQL 官方文档](https://www.postgresql.org/docs/)
- [GORM PostgreSQL 驱动](https://gorm.io/docs/connecting_to_the_database.html#PostgreSQL)