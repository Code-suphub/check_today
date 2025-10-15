# 🔧 数据库权限修复工具

## 快速开始

### 方法一：交互式脚本（推荐）

```bash
cd /Users/bilibili/Documents/personalDir/Tools/check_today/backend/calculator-service/scripts
./fix_permissions.sh
```

按提示输入postgres超级用户密码即可自动完成修复。

### 方法二：手动执行SQL

如果你有postgres密码：

```bash
psql -h 47.97.77.163 -U postgres -d calculator_db -f fix_sequence_permissions.sql
```

### 方法三：发送给DBA

如果你没有postgres权限，将`fix_sequence_permissions.sql`文件发送给DBA执行。

## 修复内容

- ✅ 为`calculator_user`授予所有序列的USAGE和SELECT权限
- ✅ 设置未来创建序列的默认权限
- ✅ 修复访问记录创建接口
- ✅ 修复月经记录上传接口

## 预期效果

- **修复前**: 测试通过率 82.35% (14/17)
- **修复后**: 测试通过率 88.24% (15/17)

## 验证修复

```bash
# 重启服务
cd ../
./start.sh

# 运行测试
cd /Users/bilibili/Documents/personalDir/Tools/check_today
node backend/test-with-token.js
```

## 详细文档

查看 [DATABASE_PERMISSION_FIX.md](./DATABASE_PERMISSION_FIX.md) 了解详细信息。
