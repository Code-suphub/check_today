package main

import (
	"fmt"
	"log"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// 如果提供了参数，使用参数作为密码
	password := "8D%253pN2vKW%23lqy" // 默认密码，# 编码为 %23
	
	if len(os.Args) > 1 {
		password = os.Args[1]
		fmt.Printf("📝 使用提供的密码: %s\n", password)
	} else {
		fmt.Println("💡 提示: 可以传入密码参数 go run test_db_interactive.go 'your-password'")
		fmt.Printf("📝 使用默认密码: %s\n", password)
	}
	
	// 构建 DSN
	dsn := fmt.Sprintf("postgresql://postgres:%s@db.wsrminozveefwekedung.supabase.co:5432/postgres", password)
	
	fmt.Println("\n🔗 正在连接 Supabase PostgreSQL...")
	fmt.Printf("🌐 Host: db.wsrminozveefwekedung.supabase.co\n")
	fmt.Printf("👤 User: postgres\n")
	fmt.Printf("🗄️  Database: postgres\n")
	
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("\n❌ 连接失败: %v\n\n💡 请检查:\n  1. Supabase 项目是否激活\n  2. 数据库密码是否正确\n  3. IP 是否在白名单中\n  4. 在 Supabase Dashboard > Settings > Database 中查看连接信息\n", err)
	}
	
	fmt.Println("✅ 数据库连接成功！")
	
	// 测试查询
	var result struct {
		Version string
	}
	
	db.Raw("SELECT version()").Scan(&result)
	fmt.Printf("\n📊 PostgreSQL 版本:\n%s\n", result.Version)
	
	// 列出现有的表
	var tables []string
	db.Raw("SELECT tablename FROM pg_tables WHERE schemaname = 'public'").Scan(&tables)
	fmt.Printf("\n📋 现有的表 (%d 个):\n", len(tables))
	for _, table := range tables {
		fmt.Printf("  - %s\n", table)
	}
	
	// 获取数据库实例
	sqlDB, err := db.DB()
	if err != nil {
		log.Fatalf("❌ 获取数据库实例失败: %v", err)
	}
	
	// 测试连接
	if err := sqlDB.Ping(); err != nil {
		log.Fatalf("❌ Ping 失败: %v", err)
	}
	
	fmt.Println("\n✅ 所有测试通过！可以开始创建表了。")
	
	// 关闭连接
	sqlDB.Close()
}