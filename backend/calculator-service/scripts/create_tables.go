package main

import (
	"fmt"
	"log"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// 从环境变量或参数获取数据库连接
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		if len(os.Args) > 1 {
			dsn = os.Args[1]
		} else {
			log.Fatal("❌ 请设置 DATABASE_URL 环境变量或传入连接字符串作为参数")
		}
	}
	
	fmt.Println("🔗 连接数据库...")
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("❌ 连接失败: %v", err)
	}
	
	fmt.Println("✅ 数据库连接成功")
	
	// 读取 schema.sql
	fmt.Println("\n📄 读取 schema.sql...")
	schemaSQL, err := os.ReadFile("schema.sql")
	if err != nil {
		log.Fatalf("❌ 读取 schema.sql 失败: %v", err)
	}
	
	// 执行 schema
	fmt.Println("🚀 创建表结构...")
	if err := db.Exec(string(schemaSQL)).Error; err != nil {
		log.Fatalf("❌ 创建表失败: %v", err)
	}
	
	fmt.Println("✅ 表结构创建成功")
	
	// 读取 init_data.sql
	fmt.Println("\n📄 读取 init_data.sql...")
	initSQL, err := os.ReadFile("init_data.sql")
	if err != nil {
		log.Printf("⚠️  读取 init_data.sql 失败: %v (跳过初始化数据)", err)
	} else {
		// 执行初始化数据
		fmt.Println("🚀 插入初始化数据...")
		if err := db.Exec(string(initSQL)).Error; err != nil {
			log.Printf("⚠️  插入初始化数据失败: %v", err)
		} else {
			fmt.Println("✅ 初始化数据插入成功")
		}
	}
	
	// 列出所有表
	fmt.Println("\n📋 数据库表列表:")
	var tables []string
	db.Raw("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename").Scan(&tables)
	for i, table := range tables {
		fmt.Printf("  %2d. %s\n", i+1, table)
	}
	
	fmt.Println("\n🎉 数据库初始化完成！")
}