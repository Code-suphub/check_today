package data

import (
	"context"
	"time"

	"calculator-service/internal/conf"
	"calculator-service/internal/data/cache"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/google/wire"
	"github.com/redis/go-redis/v9"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	gormlogger "gorm.io/gorm/logger"
)

// ProviderSet is data providers.
var ProviderSet = wire.NewSet(NewData, NewDB, NewRedis, NewCache, NewGreeterRepo, NewUserRepo, NewMenstrualRecordRepo, NewSalaryRecordRepo, NewArticleRepo, NewAdminRepo, NewVisitRepo, NewUserProfileRepo, NewFitnessRepo, NewMortgageRepo)

// Data .
type Data struct {
	db    *gorm.DB
	rdb   *redis.Client
	Cache *cache.Cache
	log   *log.Helper
}

// NewData .
func NewData(db *gorm.DB, rdb *redis.Client, cache *cache.Cache, logger log.Logger) (*Data, func(), error) {
	l := log.NewHelper(log.With(logger, "module", "data"))
	cleanup := func() {
		l.Info("closing the data resources")
		// 关闭数据库连接
		if sqlDB, err := db.DB(); err == nil {
			sqlDB.Close()
		}
		// 关闭 Redis 连接
		rdb.Close()
	}
	return &Data{db: db, rdb: rdb, Cache: cache, log: l}, cleanup, nil
}

// NewDB 初始化 GORM 数据库连接
func NewDB(c *conf.Data, logger log.Logger) *gorm.DB {
	l := log.NewHelper(log.With(logger, "module", "gorm"))

	// 自定义日志适配器
	gormLogger := gormlogger.New(
		&gormLogWriter{helper: l},
		gormlogger.Config{
			SlowThreshold:             time.Duration(200) * time.Millisecond,
			LogLevel:                  gormlogger.Warn,
			IgnoreRecordNotFoundError: true,
			Colorful:                  false,
		},
	)

	db, err := gorm.Open(postgres.Open(c.Database.Source), &gorm.Config{
		Logger: gormLogger,
	})
	if err != nil {
		l.Fatalf("failed opening connection to postgres: %v", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		l.Fatalf("failed to get underlying sql.DB: %v", err)
	}

	sqlDB.SetMaxIdleConns(int(c.Database.MaxIdleConns))
	sqlDB.SetMaxOpenConns(int(c.Database.MaxOpenConns))
	sqlDB.SetConnMaxLifetime(c.Database.ConnMaxLifetime.AsDuration())

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err = sqlDB.PingContext(ctx); err != nil {
		l.Fatalf("failed to connect to database: %v", err)
	}

	l.Info("database connected successfully")
	return db
}

// NewRedis 初始化 Redis 客户端
func NewRedis(c *conf.Data, logger log.Logger) *redis.Client {
	l := log.NewHelper(log.With(logger, "module", "redis"))
	rdb := redis.NewClient(&redis.Options{
		Network:      c.Redis.Network,
		Addr:         c.Redis.Addr,
		Password:     c.Redis.Password,
		DB:           int(c.Redis.Db),
		ReadTimeout:  c.Redis.ReadTimeout.AsDuration(),
		WriteTimeout: c.Redis.WriteTimeout.AsDuration(),
		DialTimeout:  c.Redis.DialTimeout.AsDuration(),
		PoolSize:     int(c.Redis.PoolSize),
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := rdb.Ping(ctx).Err(); err != nil {
		l.Fatalf("failed to connect to redis: %v", err)
	}

	l.Info("redis connected successfully")
	return rdb
}

// NewCache 初始化 Cache 实例
func NewCache(rdb *redis.Client, logger log.Logger) *cache.Cache {
	return cache.NewCache(rdb, logger)
}

// DB 获取数据库连接（带 Context）
func (d *Data) DB(ctx context.Context) *gorm.DB {
	return d.db.WithContext(ctx)
}

// Redis 获取 Redis 客户端
func (d *Data) Redis() *redis.Client {
	return d.rdb
}

// WithContext 统一事务管理
func (d *Data) WithContext(ctx context.Context) *gorm.DB {
	return d.db.WithContext(ctx)
}

// BeginTx 开始事务
func (d *Data) BeginTx(ctx context.Context) *gorm.DB {
	return d.db.WithContext(ctx).Begin()
}

// gormLogWriter GORM 日志适配器
type gormLogWriter struct {
	helper *log.Helper
}

func (l *gormLogWriter) Printf(format string, args ...interface{}) {
	l.helper.Infof(format, args...)
}