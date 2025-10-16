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
			// 使用默认配置
			dsn = "postgresql://calculator_user:Calculator@2025!@47.97.77.163:5432/calculator_db?sslmode=disable"
			fmt.Println("⚠️  使用默认数据库连接")
		}
	}
	
	fmt.Println("🔗 连接数据库...")
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("❌ 连接失败: %v", err)
	}
	
	fmt.Println("✅ 数据库连接成功")
	
	// 读取 create_config_table.sql
	fmt.Println("\n📄 读取 create_config_table.sql...")
	sqlFile := "create_config_table.sql"
	
	// 如果在scripts目录下运行，直接读取；否则尝试scripts/目录
	sqlContent, err := os.ReadFile(sqlFile)
	if err != nil {
		sqlFile = "scripts/create_config_table.sql"
		sqlContent, err = os.ReadFile(sqlFile)
		if err != nil {
			log.Fatalf("❌ 读取 SQL 文件失败: %v", err)
		}
	}
	
	// 执行 SQL
	fmt.Println("🚀 创建 config 表...")
	if err := db.Exec(string(sqlContent)).Error; err != nil {
		log.Fatalf("❌ 创建表失败: %v", err)
	}
	
	fmt.Println("✅ config 表创建成功")
	
	// 检查表结构
	fmt.Println("\n📋 验证 config 表...")
	var count int64
	if err := db.Raw("SELECT COUNT(*) FROM config").Scan(&count).Error; err != nil {
		log.Printf("⚠️  查询 config 表失败: %v", err)
	} else {
		fmt.Printf("✅ config 表记录数: %d\n", count)
	}
	
	// 显示配置数据统计
	fmt.Println("\n📊 配置数据统计:")
	
	// 统计个税阶梯配置
	var taxBracketCount int64
	db.Raw("SELECT COUNT(*) FROM config WHERE category = 'tax_calculation' AND calculator = 'personal_income_tax' AND delete_at IS NULL").Scan(&taxBracketCount)
	fmt.Printf("  - 个税阶梯配置: %d 条\n", taxBracketCount)
	
	// 统计城市税率配置
	var cityRateCount int64
	db.Raw("SELECT COUNT(*) FROM config WHERE category = 'insurance_calculation' AND calculator = 'city_rates' AND delete_at IS NULL").Scan(&cityRateCount)
	fmt.Printf("  - 城市税率配置: %d 条\n", cityRateCount)
	
	fmt.Println("\n🎉 config 表初始化完成！")
}
