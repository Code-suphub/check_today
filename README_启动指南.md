# Check Today 计算器系统 - 一键启动指南

## 🚀 快速启动

### 方式一：一键启动所有服务
```bash
./start-all.sh
```

### 方式二：分别启动服务
```bash
# 启动后端
cd backend/calculator-service && ./start.sh

# 启动计算器前端
cd backend/calculator-front && npm run dev

# 启动管理后台
cd backend/admin-front && npm run dev -- --port 5174
```

## 🛑 停止服务

```bash
./stop-all.sh
```

## 🔄 重启服务

```bash
./restart-all.sh
```

## 📱 服务访问地址

| 服务 | 端口 | 访问地址 | 说明 |
|------|------|----------|------|
| 后端API | 10001 | http://localhost:10001 | 计算器后端服务 |
| 计算器前端 | 5173 | http://localhost:5173 | 个税计算器界面 |
| 管理后台 | 5174 | http://localhost:5174 | 系统管理界面 |

## 🔧 年终奖拖拽功能

### 使用方法：
1. **进入年度计算**：访问计算器前端，点击"年度计算"选项卡
2. **填写基本信息**：
   - 选择城市（自动填充五险税率）
   - 输入月薪
   - 输入年终奖金额
3. **点击计算**：年终奖默认显示在12月份
4. **拖拽年终奖**：将12月的年终奖拖拽到任意其他月份
5. **自动重算**：系统会自动重新计算所有月份的个税分布

### 功能特点：
- ✅ **实时计算**：拖拽后立即重新计算个税
- ✅ **视觉反馈**：年终奖卡片有动画效果和颜色提示
- ✅ **灵活分配**：可以将年终奖放在任意月份
- ✅ **税务优化**：不同月份发放年终奖会产生不同的税负

## 📊 系统监控

### 检查服务状态
```bash
# 检查端口占用
lsof -i :10001  # 后端服务
lsof -i :5173   # 计算器前端
lsof -i :5174   # 管理后台

# 检查进程
ps aux | grep calculator-service
ps aux | grep vite
```

### 查看日志
```bash
# 后端日志
tail -f backend/calculator-service/backend.log

# 计算器前端日志
tail -f backend/calculator-front/calculator-front.log

# 管理后台日志
tail -f backend/admin-front/admin-front.log
```

## 🛠️ 故障排除

### 后端启动失败
```bash
cd backend/calculator-service
make build  # 重新编译
./start.sh  # 启动服务
```

### 前端启动失败
```bash
cd backend/calculator-front
npm install  # 重新安装依赖
npm run dev  # 启动开发服务器
```

### 端口被占用
```bash
# 查找占用进程
lsof -i :端口号

# 终止进程
kill -9 进程ID

# 或使用停止脚本
./stop-all.sh
```

## 📋 开发环境要求

- **Node.js**: >= 16.0
- **Go**: >= 1.19
- **系统**: macOS/Linux
- **工具**: curl, lsof, make

## 🎯 项目结构

```
check_today/
├── backend/
│   ├── calculator-service/     # Go后端服务
│   ├── calculator-front/       # React计算器前端
│   └── admin-front/           # React管理后台
├── start-all.sh               # 一键启动脚本
├── stop-all.sh               # 停止所有服务
├── restart-all.sh            # 重启所有服务
└── README_启动指南.md         # 本指南
```

## 💡 使用提示

1. **首次启动**：建议使用 `./start-all.sh`，会自动检查依赖和编译
2. **开发调试**：可以分别启动服务以便查看具体日志
3. **生产环境**：建议使用Docker或PM2等进程管理工具
4. **年终奖功能**：确保后端服务正常运行后再使用拖拽功能

## 🔥 新功能说明

### 年终奖分布拖拽
- **默认行为**：年终奖默认在12月发放
- **拖拽操作**：可以拖拽到1-12月任意月份
- **重新计算**：拖拽后自动重新计算个税分布
- **数据传递**：前端正确传递年终奖分布信息给后端
- **税务影响**：不同月份发放会影响个税累进税率计算

---

🎉 **Happy Coding!** 如有问题请查看日志或联系开发团队。