/**
 * 存储Mock工具
 * 模拟本地存储功能
 */

const mockStorage = () => {
  // 模拟存储数据
  const storage = new Map();
  
  // Mock localStorage
  global.localStorage = {
    getItem: jest.fn((key) => storage.get(key) || null),
    setItem: jest.fn((key, value) => storage.set(key, value)),
    removeItem: jest.fn((key) => storage.delete(key)),
    clear: jest.fn(() => storage.clear()),
    get length() {
      return storage.size;
    },
    key: jest.fn((index) => {
      const keys = Array.from(storage.keys());
      return keys[index] || null;
    })
  };
  
  // Mock sessionStorage
  global.sessionStorage = {
    getItem: jest.fn((key) => storage.get(key) || null),
    setItem: jest.fn((key, value) => storage.set(key, value)),
    removeItem: jest.fn((key) => storage.delete(key)),
    clear: jest.fn(() => storage.clear()),
    get length() {
      return storage.size;
    },
    key: jest.fn((index) => {
      const keys = Array.from(storage.keys());
      return keys[index] || null;
    })
  };
  
  return { localStorage: global.localStorage, sessionStorage: global.sessionStorage };
};

module.exports = {
  mockStorage
};