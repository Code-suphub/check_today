# 阿里云安全组配置指南

## ⚠️ 重要：开放数据库端口

您的数据库已在服务器 `47.97.77.163` 上安装配置完成，但需要在**阿里云控制台**开放安全组端口才能远程访问。

---

## 🔧 操作步骤

### 1. 登录阿里云控制台

访问: https://ecs.console.aliyun.com

### 2. 找到您的 ECS 实例

- 地域: 选择您的服务器所在地域
- 找到 IP 为 `47.97.77.163` 的实例

### 3. 配置安全组

#### 方法 A: 通过实例页面

1. 点击实例名称进入详情页
2. 点击"安全组"标签
3. 点击安全组ID
4. 点击"配置规则"
5. 点击"添加安全组规则"

#### 方法 B: 直接进入安全组

1. 左侧菜单选择"网络与安全" → "安全组"
2. 找到您实例使用的安全组
3. 点击"配置规则"
4. 点击"添加安全组规则"

### 4. 添加入方向规则

填写以下信息：

| 字段 | 值 |
|------|------|
| **授权策略** | 允许 |
| **优先级** | 1 |
| **协议类型** | 自定义 TCP |
| **端口范围** | 5432/5432 |
| **授权对象** | 0.0.0.0/0 （或您的本地 IP） |
| **描述** | PostgreSQL 数据库 |

⚠️ **安全建议**: 
- 生产环境建议只开放特定 IP 地址
- 或使用阿里云内网连接

### 5. 保存并生效

点击"确定"，规则立即生效

---

## ✅ 验证连接

配置完成后，在本地测试：

```bash
cd /Users/bilibili/Documents/personalDir/Tools/check_today/backend/calculator-service
go run /tmp/test_remote_db.go
```

期望看到：
```
✅ 连接成功！
✅ 查询成功！city_insurance_rates 表有 10 条记录
🎉 数据库配置正确，可以启动服务！
```

---

## 📊 当前状态

### 服务器端

- ✅ PostgreSQL 13 已安装
- ✅ 数据库 calculator_db 已创建
- ✅ 用户 calculator_user 已创建
- ✅ 表结构已创建（10张表）
- ✅ 初始数据已插入
- ✅ PostgreSQL 已配置监听所有地址
- ✅ 防火墙已开放 5432 端口

### 阿里云端

- ⚠️ **安全组需要手动配置**（您需要操作）

### 本地端

- ✅ 配置文件已更新为远程数据库
- ✅ 连接字符串: `postgresql://calculator_user:Calculator@2025!@47.97.77.163:5432/calculator_db`

---

## 🚀 配置完成后启动服务

```bash
cd /Users/bilibili/Documents/personalDir/Tools/check_today/backend/calculator-service

# 清理旧进程
pkill -9 calculator-service 2>/dev/null

# 启动服务
nohup ./bin/calculator-service -conf ./configs/config.yaml > /tmp/calculator-service.log 2>&1 &

# 等待启动
sleep 5

# 查看日志
tail -f /tmp/calculator-service.log

# 测试接口
curl http://localhost:8000/api/v1/articles
```

---

## 🔐 数据库连接信息

```yaml
主机: 47.97.77.163
端口: 5432
数据库: calculator_db
用户: calculator_user
密码: Calculator@2025!
连接字符串: postgresql://calculator_user:Calculator@2025!@47.97.77.163:5432/calculator_db
```

---

## 💡 快速命令

### 在服务器上查看数据库状态

```bash
ssh root@47.97.77.163

# 检查 PostgreSQL 状态
systemctl status postgresql

# 查看端口监听
ss -tuln | grep 5432

# 连接数据库
su - postgres
psql -d calculator_db

# 查看表
\dt

# 查看数据
SELECT * FROM city_insurance_rates LIMIT 5;
```

---

## ❓ 常见问题

### Q: 配置完安全组还是连不上？

A: 检查：
1. 安全组规则是否已保存
2. 端口范围是否正确 (5432/5432)
3. 授权对象是否正确
4. 等待 1-2 分钟让规则生效

### Q: 只想本地IP访问怎么办？

A: 授权对象填写您的公网 IP，例如：`1.2.3.4/32`

查看本地 IP: `curl ifconfig.me`

### Q: 如何使用内网连接？

A: 如果应用部署在同一阿里云，使用内网 IP 连接，不需要开放公网端口

---

**配置完成后，请回到终端运行测试！**
