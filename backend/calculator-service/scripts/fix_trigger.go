package main

import (
	"fmt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	dsn := "postgresql://calculator_user:Calculator@2025!@47.97.77.163:5432/calculator_db?sslmode=disable"
	db, _ := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	
	// 删除旧触发器和函数
	db.Exec("DROP TRIGGER IF EXISTS update_config_updated_at ON config")
	db.Exec("DROP FUNCTION IF EXISTS update_updated_at_column()")
	
	// 创建新函数
	sql := `
CREATE OR REPLACE FUNCTION update_config_update_time()
RETURNS TRIGGER AS $$
BEGIN
    NEW.update_time = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';`
	
	if err := db.Exec(sql).Error; err != nil {
		fmt.Printf("❌ 创建函数失败: %v\n", err)
		return
	}
	fmt.Println("✅ 函数创建成功")
	
	// 创建新触发器
	trigger := `
CREATE TRIGGER update_config_update_time_trigger 
BEFORE UPDATE ON config 
FOR EACH ROW EXECUTE FUNCTION update_config_update_time();`
	
	if err := db.Exec(trigger).Error; err != nil {
		fmt.Printf("❌ 创建触发器失败: %v\n", err)
		return
	}
	fmt.Println("✅ 触发器创建成功")
	fmt.Println("🎉 修复完成！")
}
