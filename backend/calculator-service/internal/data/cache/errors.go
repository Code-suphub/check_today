package cache

import "errors"

var (
	// ErrCacheNotFound 缓存未找到
	ErrCacheNotFound = errors.New("cache: key not found")
)