package cache

import (
	"context"
	"encoding/json"
	"time"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/redis/go-redis/v9"
)

// Cache Redis 缓存工具类
type Cache struct {
	rdb *redis.Client
	log *log.Helper
}

// NewCache 创建缓存实例
func NewCache(rdb *redis.Client, logger log.Logger) *Cache {
	return &Cache{
		rdb: rdb,
		log: log.NewHelper(log.With(logger, "module", "cache")),
	}
}

// Get 获取缓存（自动反序列化）
func (c *Cache) Get(ctx context.Context, key string, value interface{}) error {
	data, err := c.rdb.Get(ctx, key).Bytes()
	if err != nil {
		if err == redis.Nil {
			return ErrCacheNotFound
		}
		c.log.Errorf("failed to get cache key %s: %v", key, err)
		return err
	}

	if err := json.Unmarshal(data, value); err != nil {
		c.log.Errorf("failed to unmarshal cache key %s: %v", key, err)
		return err
	}

	return nil
}

// Set 设置缓存（自动序列化）
func (c *Cache) Set(ctx context.Context, key string, value interface{}, expiration time.Duration) error {
	data, err := json.Marshal(value)
	if err != nil {
		c.log.Errorf("failed to marshal cache key %s: %v", key, err)
		return err
	}

	if err := c.rdb.Set(ctx, key, data, expiration).Err(); err != nil {
		c.log.Errorf("failed to set cache key %s: %v", key, err)
		return err
	}

	return nil
}

// GetString 获取字符串缓存
func (c *Cache) GetString(ctx context.Context, key string) (string, error) {
	value, err := c.rdb.Get(ctx, key).Result()
	if err != nil {
		if err == redis.Nil {
			return "", ErrCacheNotFound
		}
		c.log.Errorf("failed to get string cache key %s: %v", key, err)
		return "", err
	}
	return value, nil
}

// SetString 设置字符串缓存
func (c *Cache) SetString(ctx context.Context, key string, value string, expiration time.Duration) error {
	if err := c.rdb.Set(ctx, key, value, expiration).Err(); err != nil {
		c.log.Errorf("failed to set string cache key %s: %v", key, err)
		return err
	}
	return nil
}

// Delete 删除缓存
func (c *Cache) Delete(ctx context.Context, keys ...string) error {
	if len(keys) == 0 {
		return nil
	}

	if err := c.rdb.Del(ctx, keys...).Err(); err != nil {
		c.log.Errorf("failed to delete cache keys %v: %v", keys, err)
		return err
	}

	return nil
}

// Exists 检查缓存是否存在
func (c *Cache) Exists(ctx context.Context, key string) (bool, error) {
	count, err := c.rdb.Exists(ctx, key).Result()
	if err != nil {
		c.log.Errorf("failed to check cache key %s: %v", key, err)
		return false, err
	}
	return count > 0, nil
}

// Expire 设置过期时间
func (c *Cache) Expire(ctx context.Context, key string, expiration time.Duration) error {
	if err := c.rdb.Expire(ctx, key, expiration).Err(); err != nil {
		c.log.Errorf("failed to set expiration for key %s: %v", key, err)
		return err
	}
	return nil
}

// Incr 原子递增
func (c *Cache) Incr(ctx context.Context, key string) (int64, error) {
	value, err := c.rdb.Incr(ctx, key).Result()
	if err != nil {
		c.log.Errorf("failed to incr key %s: %v", key, err)
		return 0, err
	}
	return value, nil
}

// IncrBy 原子递增指定值
func (c *Cache) IncrBy(ctx context.Context, key string, value int64) (int64, error) {
	result, err := c.rdb.IncrBy(ctx, key, value).Result()
	if err != nil {
		c.log.Errorf("failed to incrby key %s: %v", key, err)
		return 0, err
	}
	return result, nil
}

// Decr 原子递减
func (c *Cache) Decr(ctx context.Context, key string) (int64, error) {
	value, err := c.rdb.Decr(ctx, key).Result()
	if err != nil {
		c.log.Errorf("failed to decr key %s: %v", key, err)
		return 0, err
	}
	return value, nil
}

// GetTTL 获取过期时间
func (c *Cache) GetTTL(ctx context.Context, key string) (time.Duration, error) {
	ttl, err := c.rdb.TTL(ctx, key).Result()
	if err != nil {
		c.log.Errorf("failed to get ttl for key %s: %v", key, err)
		return 0, err
	}
	return ttl, nil
}

// SetNX 当 key 不存在时设置
func (c *Cache) SetNX(ctx context.Context, key string, value interface{}, expiration time.Duration) (bool, error) {
	data, err := json.Marshal(value)
	if err != nil {
		c.log.Errorf("failed to marshal value for key %s: %v", key, err)
		return false, err
	}

	ok, err := c.rdb.SetNX(ctx, key, data, expiration).Result()
	if err != nil {
		c.log.Errorf("failed to setnx key %s: %v", key, err)
		return false, err
	}

	return ok, nil
}

// MGet 批量获取
func (c *Cache) MGet(ctx context.Context, keys ...string) ([]interface{}, error) {
	values, err := c.rdb.MGet(ctx, keys...).Result()
	if err != nil {
		c.log.Errorf("failed to mget keys %v: %v", keys, err)
		return nil, err
	}
	return values, nil
}

// MSet 批量设置（不设置过期时间）
func (c *Cache) MSet(ctx context.Context, pairs map[string]interface{}) error {
	// 转换为 []interface{}
	args := make([]interface{}, 0, len(pairs)*2)
	for key, value := range pairs {
		data, err := json.Marshal(value)
		if err != nil {
			c.log.Errorf("failed to marshal value for key %s: %v", key, err)
			return err
		}
		args = append(args, key, data)
	}

	if err := c.rdb.MSet(ctx, args...).Err(); err != nil {
		c.log.Errorf("failed to mset: %v", err)
		return err
	}

	return nil
}

// HGet 获取哈希字段
func (c *Cache) HGet(ctx context.Context, key, field string) (string, error) {
	value, err := c.rdb.HGet(ctx, key, field).Result()
	if err != nil {
		if err == redis.Nil {
			return "", ErrCacheNotFound
		}
		c.log.Errorf("failed to hget key %s field %s: %v", key, field, err)
		return "", err
	}
	return value, nil
}

// HSet 设置哈希字段
func (c *Cache) HSet(ctx context.Context, key string, values map[string]interface{}) error {
	if err := c.rdb.HSet(ctx, key, values).Err(); err != nil {
		c.log.Errorf("failed to hset key %s: %v", key, err)
		return err
	}
	return nil
}

// HGetAll 获取哈希所有字段
func (c *Cache) HGetAll(ctx context.Context, key string) (map[string]string, error) {
	values, err := c.rdb.HGetAll(ctx, key).Result()
	if err != nil {
		c.log.Errorf("failed to hgetall key %s: %v", key, err)
		return nil, err
	}
	return values, nil
}

// HDel 删除哈希字段
func (c *Cache) HDel(ctx context.Context, key string, fields ...string) error {
	if err := c.rdb.HDel(ctx, key, fields...).Err(); err != nil {
		c.log.Errorf("failed to hdel key %s fields %v: %v", key, fields, err)
		return err
	}
	return nil
}

// ZAdd 添加有序集合成员
func (c *Cache) ZAdd(ctx context.Context, key string, members ...redis.Z) error {
	if err := c.rdb.ZAdd(ctx, key, members...).Err(); err != nil {
		c.log.Errorf("failed to zadd key %s: %v", key, err)
		return err
	}
	return nil
}

// ZRange 获取有序集合范围内的成员
func (c *Cache) ZRange(ctx context.Context, key string, start, stop int64) ([]string, error) {
	values, err := c.rdb.ZRange(ctx, key, start, stop).Result()
	if err != nil {
		c.log.Errorf("failed to zrange key %s: %v", key, err)
		return nil, err
	}
	return values, nil
}

// ZRevRange 获取有序集合范围内的成员（倒序）
func (c *Cache) ZRevRange(ctx context.Context, key string, start, stop int64) ([]string, error) {
	values, err := c.rdb.ZRevRange(ctx, key, start, stop).Result()
	if err != nil {
		c.log.Errorf("failed to zrevrange key %s: %v", key, err)
		return nil, err
	}
	return values, nil
}

// ZRemRangeByScore 删除有序集合指定分数范围的成员
func (c *Cache) ZRemRangeByScore(ctx context.Context, key string, min, max string) error {
	if err := c.rdb.ZRemRangeByScore(ctx, key, min, max).Err(); err != nil {
		c.log.Errorf("failed to zremrangebyscore key %s: %v", key, err)
		return err
	}
	return nil
}