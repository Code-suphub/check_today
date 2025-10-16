# Go 计算器服务 Dockerfile
# 多阶段构建

# 阶段1: 构建阶段
FROM golang:1.21-alpine AS builder

# 安装构建依赖
RUN apk add --no-cache git make

WORKDIR /app

# 复制 go mod 文件
COPY go.mod go.sum ./

# 配置 Go 代理（解决中国服务器网络问题）
ENV GOPROXY=https://goproxy.cn,direct
ENV GO111MODULE=on

# 下载依赖
RUN go mod download

# 复制源代码
COPY . .

# 构建二进制文件
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o calculator-service ./cmd/calculator-service

# 阶段2: 运行阶段
FROM alpine:latest

# 安装运行时依赖
RUN apk --no-cache add ca-certificates tzdata

# 设置时区
ENV TZ=Asia/Shanghai

WORKDIR /app

# 从构建阶段复制二进制文件
COPY --from=builder /app/calculator-service .

# 复制配置文件
COPY configs ./configs

# 暴露端口
EXPOSE 10001 9000

# 运行服务
CMD ["./calculator-service", "-conf", "./configs"]
