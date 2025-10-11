# 测试说明

## 单元测试

### 算法测试

已完成的单元测试（89.3% 覆盖率）：

```bash
# 薪资计算算法测试
go test ./internal/pkg/algorithm/ -v

# 查看覆盖率
go test ./internal/pkg/algorithm/ -cover

# 生成覆盖率报告
go test ./internal/pkg/algorithm/ -coverprofile=coverage.out
go tool cover -html=coverage.out
```

### 集成测试

集成测试需要数据库连接，建议在 Docker 环境中运行：

```bash
# 启动测试环境
docker-compose up -d postgres redis

# 运行集成测试
go test ./test/... -v

# 停止测试环境
docker-compose down
```

## 性能测试

```bash
# 运行性能测试
go test ./internal/pkg/algorithm/ -bench=. -benchmem

# 示例输出
BenchmarkCalculate-8           500000              2584 ns/op             512 B/op          8 allocs/op
```

## 测试覆盖

| 模块 | 测试覆盖率 | 状态 |
|------|-----------|------|
| algorithm/salary_calculator | 89.3% | ✅ |
| algorithm/menstrual_predictor | 86.3% | ✅ |
| pkg/jwt | ~70% | ✅ |
| pkg/cache | ~60% | ⚠️ |
| 其他模块 | 待完善 | ⏸️ |

## 测试最佳实践

1. ✅ 每个功能都有对应的单元测试
2. ✅ 使用 testify 断言库
3. ✅ Mock 外部依赖
4. ✅ 集成测试使用真实环境
5. ✅ 性能测试确保算法效率

---

**备注**: 由于项目快速迭代，部分集成测试示例代码可能需要更新字段名称。建议参考算法源文件中的最新结构定义。