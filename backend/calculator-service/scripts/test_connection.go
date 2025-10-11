package main

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// Supabase PostgreSQL 连接
	// 尝试原始密码（但 # 需要编码）
	dsn := "postgresql://postgres:8D%253pN2vKW%23lqy@db.iunouzpzkqdapkohtokg.supabase.co:5432/postgres"
	
	fmt.Println("🔗 正在连接 Supabase PostgreSQL...")
	
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("❌ 连接失败: %v", err)
	}
	
	fmt.Println("✅ 数据库连接成功！")
	
	// 测试查询
	var result struct {
		Version string
	}
	
	db.Raw("SELECT version()").Scan(&result)
	fmt.Printf("📊 PostgreSQL 版本: %s\n", result.Version)
	
	// 获取数据库实例
	sqlDB, err := db.DB()
	if err != nil {
		log.Fatalf("❌ 获取数据库实例失败: %v", err)
	}
	
	// 测试连接
	if err := sqlDB.Ping(); err != nil {
		log.Fatalf("❌ Ping 失败: %v", err)
	}
	
	fmt.Println("✅ 数据库连接测试通过！")
	
	// 关闭连接
	sqlDB.Close()
}