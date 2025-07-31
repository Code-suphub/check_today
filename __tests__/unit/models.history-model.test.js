/**
 * 历史记录模型单元测试
 * 测试历史记录添加、查询、过滤、容量限制、清理等功能
 */

const HistoryModel = require('../../models/history-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.mockWx = mockWx;
global.wx = mockWx;

describe('HistoryModel - 历史记录模型单元测试', () => {
  let historyModel;
  const testOpenId = 'test-openid-123';
  
  beforeEach(() => {
    // 重置历史记录模型实例
    historyModel = new HistoryModel();
    
    // 清理本地存储
    mockWx.clearStorageSync();
    
    // 重置存储Mock
    mockWx.setStorageSync.mockClear();
    mockWx.getStorageSync.mockClear();
    mockWx.removeStorageSync.mockClear();
    
    // 确保全局mockWx也被重置
    global.mockWx.setStorageSync.mockClear();
    global.mockWx.getStorageSync.mockClear();
    global.mockWx.removeStorageSync.mockClear();
  });

  describe('历史记录添加测试', () => {
    test('应该能够添加有效的历史记录', async () => {
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000, deductions: 2000 },
        result: { tax: 800, afterTax: 9200 },
        timestamp: Date.now()
      };

      await historyModel.addRecord(testOpenId, record);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(1);
      expect(history[0]).toEqual(record);
    });

    test('应该能够添加多条历史记录并按时间倒序排列', async () => {
      const now = Date.now();
      const record1 = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: now - 1000
      };
      const record2 = {
        calculatorId: 'loan-calculator',
        inputs: { amount: 500000 },
        result: { monthly: 3000 },
        timestamp: now
      };

      await historyModel.addRecord(testOpenId, record1);
      await historyModel.addRecord(testOpenId, record2);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(2);
      expect(history[0].timestamp).toBeGreaterThan(history[1].timestamp);
      expect(history[0]).toEqual(record2);
      expect(history[1]).toEqual(record1);
    });

    test('应该拒绝无效的历史记录格式', async () => {
      const invalidRecord = {
        calculatorId: '', // 空的计算器ID
        inputs: null, // 无效的输入
        result: { tax: 800 },
        timestamp: Date.now()
      };

      await expect(historyModel.addRecord(testOpenId, invalidRecord))
        .rejects.toThrow('Invalid history record');
    });

    test('应该拒绝缺少必需字段的历史记录', async () => {
      const incompleteRecord = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        // 缺少result和timestamp
      };

      await expect(historyModel.addRecord(testOpenId, incompleteRecord))
        .rejects.toThrow('Invalid history record');
    });

    test('应该拒绝无效的时间戳', async () => {
      const invalidTimestampRecord = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: 'invalid-timestamp'
      };

      await expect(historyModel.addRecord(testOpenId, invalidTimestampRecord))
        .rejects.toThrow('Invalid history record');
    });
  });

  describe('历史记录查询和过滤测试', () => {
    beforeEach(async () => {
      // 准备测试数据
      const now = Date.now();
      const records = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000 },
          result: { tax: 800 },
          timestamp: now - 3000
        },
        {
          calculatorId: 'loan-calculator',
          inputs: { amount: 500000 },
          result: { monthly: 3000 },
          timestamp: now - 2000
        },
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 15000 },
          result: { tax: 1200 },
          timestamp: now - 1000
        },
        {
          calculatorId: 'investment-calculator',
          inputs: { principal: 100000 },
          result: { return: 8000 },
          timestamp: now
        }
      ];

      for (const record of records) {
        await historyModel.addRecord(testOpenId, record);
      }
    });

    test('应该能够获取所有历史记录', async () => {
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(4);
    });

    test('应该能够按计算器类型过滤历史记录', async () => {
      const taxHistory = await historyModel.getHistoryByCalculator(testOpenId, 'tax-calculator');
      expect(taxHistory).toHaveLength(2);
      expect(taxHistory.every(record => record.calculatorId === 'tax-calculator')).toBe(true);
    });

    test('应该能够按时间范围过滤历史记录', async () => {
      const now = Date.now();
      const startTime = now - 2500;
      const endTime = now - 500;
      
      const filteredHistory = await historyModel.getHistoryByTimeRange(testOpenId, startTime, endTime);
      expect(filteredHistory).toHaveLength(2);
      expect(filteredHistory.every(record => 
        record.timestamp >= startTime && record.timestamp <= endTime
      )).toBe(true);
    });

    test('应该能够分页获取历史记录', async () => {
      const page1 = await historyModel.getHistoryPaginated(testOpenId, 1, 2);
      expect(page1.records).toHaveLength(2);
      expect(page1.total).toBe(4);
      expect(page1.page).toBe(1);
      expect(page1.pageSize).toBe(2);
      expect(page1.totalPages).toBe(2);

      const page2 = await historyModel.getHistoryPaginated(testOpenId, 2, 2);
      expect(page2.records).toHaveLength(2);
      expect(page2.page).toBe(2);
    });

    test('应该能够搜索历史记录', async () => {
      const searchResults = await historyModel.searchHistory(testOpenId, 'tax');
      expect(searchResults.length).toBeGreaterThan(0);
      expect(searchResults.every(record => 
        record.calculatorId.includes('tax') || 
        JSON.stringify(record.inputs).includes('tax') ||
        JSON.stringify(record.result).includes('tax')
      )).toBe(true);
    });

    test('应该能够获取历史记录统计信息', async () => {
      const stats = await historyModel.getHistoryStats(testOpenId);
      expect(stats.total).toBe(4);
      expect(stats.byCalculator['tax-calculator']).toBe(2);
      expect(stats.byCalculator['loan-calculator']).toBe(1);
      expect(stats.byCalculator['investment-calculator']).toBe(1);
    });
  });

  describe('历史记录容量限制测试', () => {
    test('应该能够设置历史记录容量限制', () => {
      historyModel.setHistoryLimit(100);
      expect(historyModel.getHistoryLimit()).toBe(100);
    });

    test('应该在达到容量限制时自动清理旧记录', async () => {
      // 设置较小的容量限制
      historyModel.setHistoryLimit(3);
      
      const now = Date.now();
      const records = [];
      for (let i = 0; i < 5; i++) {
        records.push({
          calculatorId: `calculator-${i}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: now + i * 1000
        });
      }

      // 添加超过限制的记录
      for (const record of records) {
        await historyModel.addRecord(testOpenId, record);
      }
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(3);
      
      // 应该保留最新的3条记录
      expect(history[0].calculatorId).toBe('calculator-4');
      expect(history[1].calculatorId).toBe('calculator-3');
      expect(history[2].calculatorId).toBe('calculator-2');
    });

    test('应该能够手动按限制清理历史记录', async () => {
      // 添加5条记录
      const now = Date.now();
      for (let i = 0; i < 5; i++) {
        await historyModel.addRecord(testOpenId, {
          calculatorId: `calculator-${i}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: now + i * 1000
        });
      }
      
      const cleanedCount = await historyModel.cleanHistoryByLimit(testOpenId, 2);
      expect(cleanedCount).toBe(3);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(2);
    });

    test('应该在容量限制内时不清理记录', async () => {
      historyModel.setHistoryLimit(10);
      
      // 添加3条记录
      for (let i = 0; i < 3; i++) {
        await historyModel.addRecord(testOpenId, {
          calculatorId: `calculator-${i}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: Date.now() + i * 1000
        });
      }
      
      const cleanedCount = await historyModel.cleanHistoryByLimit(testOpenId, 10);
      expect(cleanedCount).toBe(0);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(3);
    });
  });

  describe('历史记录清理测试', () => {
    beforeEach(async () => {
      // 准备测试数据
      const now = Date.now();
      const records = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000 },
          result: { tax: 800 },
          timestamp: now - 86400000 * 7 // 7天前
        },
        {
          calculatorId: 'loan-calculator',
          inputs: { amount: 500000 },
          result: { monthly: 3000 },
          timestamp: now - 86400000 * 3 // 3天前
        },
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 15000 },
          result: { tax: 1200 },
          timestamp: now - 86400000 // 1天前
        }
      ];

      for (const record of records) {
        await historyModel.addRecord(testOpenId, record);
      }
    });

    test('应该能够清理指定计算器的历史记录', async () => {
      const cleanedCount = await historyModel.clearHistoryByCalculator(testOpenId, 'tax-calculator');
      expect(cleanedCount).toBe(2);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(1);
      expect(history[0].calculatorId).toBe('loan-calculator');
    });

    test('应该能够清理指定时间范围的历史记录', async () => {
      const now = Date.now();
      const startTime = now - 86400000 * 8; // 8天前
      const endTime = now - 86400000 * 2; // 2天前
      
      const cleanedCount = await historyModel.clearHistoryByTimeRange(testOpenId, startTime, endTime);
      expect(cleanedCount).toBe(2);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(1);
      expect(history[0].timestamp).toBeGreaterThan(now - 86400000 * 2);
    });

    test('应该能够清理过期的历史记录', async () => {
      const expireDays = 5;
      const cleanedCount = await historyModel.clearExpiredHistory(testOpenId, expireDays);
      expect(cleanedCount).toBe(1); // 只有7天前的记录会被清理
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(2);
    });

    test('应该能够清理所有历史记录', async () => {
      const cleanedCount = await historyModel.clearAllHistory(testOpenId);
      expect(cleanedCount).toBe(3);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(0);
    });

    test('应该能够批量清理多个用户的历史记录', async () => {
      const otherOpenId = 'other-openid';
      await historyModel.addRecord(otherOpenId, {
        calculatorId: 'test-calculator',
        inputs: { value: 100 },
        result: { output: 200 },
        timestamp: Date.now()
      });
      
      const cleanedCounts = await historyModel.batchClearHistory([testOpenId, otherOpenId]);
      expect(cleanedCounts[testOpenId]).toBe(3);
      expect(cleanedCounts[otherOpenId]).toBe(1);
      
      const history1 = await historyModel.getHistory(testOpenId);
      const history2 = await historyModel.getHistory(otherOpenId);
      expect(history1).toHaveLength(0);
      expect(history2).toHaveLength(0);
    });

    test('应该能够定期自动清理过期记录', async () => {
      // 启用自动清理
      historyModel.setAutoCleanupEnabled(true);
      historyModel.setAutoCleanupDays(5);
      
      const cleanedCount = await historyModel.performAutoCleanup(testOpenId);
      expect(cleanedCount).toBe(1); // 7天前的记录被清理
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(2);
    });
  });

  describe('历史记录存储和序列化测试', () => {
    test('应该能够序列化和反序列化历史记录', () => {
      const records = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000 },
          result: { tax: 800 },
          timestamp: Date.now()
        }
      ];

      const serialized = historyModel.serializeHistory(records);
      expect(typeof serialized).toBe('string');
      
      const deserialized = historyModel.deserializeHistory(serialized);
      expect(deserialized).toEqual(records);
    });

    test('应该能够处理序列化错误', () => {
      const circularObj = {};
      circularObj.self = circularObj;
      
      expect(() => historyModel.serializeHistory([circularObj]))
        .toThrow('Failed to serialize history data');
    });

    test('应该能够处理反序列化错误', () => {
      const invalidJson = 'invalid-json-string';
      
      expect(() => historyModel.deserializeHistory(invalidJson))
        .toThrow('Failed to deserialize history data');
    });

    test('应该能够保存和加载历史记录到存储', async () => {
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      };

      await historyModel.addRecord(testOpenId, record);
      
      // 验证存储调用
      expect(global.mockWx.setStorageSync).toHaveBeenCalled();
      
      // 清理内存缓存，强制从存储加载
      historyModel.clearCache(testOpenId);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(1);
      expect(history[0]).toEqual(record);
    });
  });

  describe('历史记录错误处理测试', () => {
    test('应该处理用户不存在的情况', async () => {
      const nonExistentUser = 'non-existent-user';
      const history = await historyModel.getHistory(nonExistentUser);
      expect(history).toEqual([]);
    });

    test('应该处理存储错误', async () => {
      // Mock存储错误
      global.mockWx.setStorageSync.mockImplementation(() => {
        throw new Error('Storage error');
      });

      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      };

      await expect(historyModel.addRecord(testOpenId, record))
        .rejects.toThrow('Failed to save history data');
    });

    test('应该处理无效的OpenID', async () => {
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      };

      await expect(historyModel.addRecord('', record))
        .rejects.toThrow('Invalid openId');
      
      await expect(historyModel.addRecord(null, record))
        .rejects.toThrow('Invalid openId');
    });
  });

  describe('历史记录性能测试', () => {
    test('应该能够处理大量历史记录', async () => {
      const recordCount = 1000;
      const records = [];
      
      for (let i = 0; i < recordCount; i++) {
        records.push({
          calculatorId: `calculator-${i % 10}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: Date.now() + i
        });
      }

      const startTime = Date.now();
      
      for (const record of records) {
        await historyModel.addRecord(testOpenId, record);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能要求：1000条记录添加时间不超过5秒
      expect(duration).toBeLessThan(5000);
      
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(recordCount);
    });

    test('应该能够快速查询历史记录', async () => {
      // 添加100条记录
      for (let i = 0; i < 100; i++) {
        await historyModel.addRecord(testOpenId, {
          calculatorId: `calculator-${i % 5}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: Date.now() + i * 1000
        });
      }

      const startTime = Date.now();
      const history = await historyModel.getHistory(testOpenId);
      const endTime = Date.now();
      
      // 查询时间不超过100ms
      expect(endTime - startTime).toBeLessThan(100);
      expect(history).toHaveLength(100);
    });
  });
});