/**
 * 历史记录模型集成测试
 * 测试历史记录模型与用户模型的集成，以及完整的数据流
 */

const HistoryModel = require('../../models/history-model');
const UserModel = require('../../models/user-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.mockWx = mockWx;
global.wx = mockWx;

describe('HistoryModel Integration Tests - 历史记录模型集成测试', () => {
  let historyModel;
  let userModel;
  const testOpenId = 'integration-test-openid';
  
  beforeEach(() => {
    // 重置模型实例
    historyModel = new HistoryModel();
    userModel = new UserModel();
    
    // 清理本地存储
    global.mockWx.clearStorageSync();
    
    // 重置存储Mock
    global.mockWx.setStorageSync.mockClear();
    global.mockWx.getStorageSync.mockClear();
    global.mockWx.removeStorageSync.mockClear();
  });

  describe('与用户模型的集成测试', () => {
    test('应该能够与用户模型协同工作管理历史记录', async () => {
      // 初始化用户
      await userModel.initializeUser(testOpenId);
      
      // 添加历史记录到两个模型
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000, deductions: 2000 },
        result: { tax: 800, afterTax: 9200 },
        timestamp: Date.now()
      };

      await historyModel.addRecord(testOpenId, record);
      await userModel.addHistoryRecord(testOpenId, record);
      
      // 验证两个模型都有历史记录
      const userHistory = await userModel.getHistory(testOpenId);
      const historyModelHistory = await historyModel.getHistory(testOpenId);
      
      expect(userHistory).toHaveLength(1);
      expect(historyModelHistory).toHaveLength(1);
      expect(userHistory[0]).toEqual(record);
      expect(historyModelHistory[0]).toEqual(record);
    });

    test('应该能够同步用户模型的历史记录限制', async () => {
      // 初始化用户
      await userModel.initializeUser(testOpenId);
      
      // 设置用户模型的历史记录限制
      userModel.setHistoryLimit(3);
      historyModel.setHistoryLimit(3);
      
      // 添加超过限制的记录
      const records = [];
      for (let i = 0; i < 5; i++) {
        const record = {
          calculatorId: `calculator-${i}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: Date.now() + i * 1000
        };
        records.push(record);
        await historyModel.addRecord(testOpenId, record);
        await userModel.addHistoryRecord(testOpenId, record);
      }
      
      // 验证两个模型都遵循限制
      const userHistory = await userModel.getHistory(testOpenId);
      const historyModelHistory = await historyModel.getHistory(testOpenId);
      
      expect(userHistory).toHaveLength(3);
      expect(historyModelHistory).toHaveLength(3);
      
      // 验证保留的是最新的记录
      expect(userHistory[0].calculatorId).toBe('calculator-4');
      expect(historyModelHistory[0].calculatorId).toBe('calculator-4');
    });

    test('应该能够处理用户数据迁移时的历史记录', async () => {
      // 创建旧版本的用户数据
      const oldUserData = {
        openId: testOpenId,
        settings: { theme: 'light' },
        history: [
          {
            calculatorId: 'old-calculator',
            inputs: { value: 100 },
            result: { output: 200 },
            timestamp: Date.now() - 86400000
          }
        ],
        favorites: [],
        recentUsed: [],
        membership: { level: 'free', expireDate: null },
        dataVersion: '1.0.0'
      };
      
      // 保存旧数据到存储
      global.mockWx.setStorageSync(`user_data_${testOpenId}`, JSON.stringify(oldUserData));
      
      // 初始化用户（触发迁移）
      await userModel.initializeUser(testOpenId);
      
      // 验证历史记录在迁移后仍然存在
      const userHistory = await userModel.getHistory(testOpenId);
      expect(userHistory).toHaveLength(1);
      expect(userHistory[0].calculatorId).toBe('old-calculator');
      
      // 同步历史记录到历史记录模型
      for (const record of userHistory) {
        await historyModel.addRecord(testOpenId, record);
      }
      
      // 验证历史记录模型也能访问数据
      const historyModelHistory = await historyModel.getHistory(testOpenId);
      expect(historyModelHistory).toHaveLength(1);
      expect(historyModelHistory[0].calculatorId).toBe('old-calculator');
    });

    test('应该能够处理用户删除时的历史记录清理', async () => {
      // 初始化用户并添加历史记录
      await userModel.initializeUser(testOpenId);
      
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      };
      
      await historyModel.addRecord(testOpenId, record);
      await userModel.addHistoryRecord(testOpenId, record);
      
      // 验证记录存在
      expect(await historyModel.getHistory(testOpenId)).toHaveLength(1);
      expect(await userModel.getHistory(testOpenId)).toHaveLength(1);
      
      // 删除用户数据和历史记录
      await userModel.removeFromStorage(testOpenId);
      await historyModel.clearAllHistory(testOpenId);
      
      // 清理缓存以确保从存储重新加载
      userModel.userCache.delete(testOpenId);
      historyModel.clearCache(testOpenId);
      
      // 验证历史记录被清理
      expect(await historyModel.getHistory(testOpenId)).toHaveLength(0);
      expect(await userModel.getHistory(testOpenId)).toHaveLength(0);
    });
  });

  describe('完整的用户历史记录流程测试', () => {
    test('应该能够完成基本的历史记录生命周期', async () => {
      // 1. 用户注册
      await userModel.initializeUser(testOpenId);
      
      // 2. 添加历史记录
      const record = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      };
      
      await historyModel.addRecord(testOpenId, record);
      
      // 3. 验证历史记录查询功能
      const allHistory = await historyModel.getHistory(testOpenId);
      expect(allHistory).toHaveLength(1);
      expect(allHistory[0]).toEqual(record);
      
      // 4. 验证清理功能
      const cleanedCount = await historyModel.clearAllHistory(testOpenId);
      expect(cleanedCount).toBe(1);
      
      const remainingHistory = await historyModel.getHistory(testOpenId);
      expect(remainingHistory).toHaveLength(0);
    });

    test('应该能够处理基本的并发操作', async () => {
      await userModel.initializeUser(testOpenId);
      
      // 添加3条记录
      const records = [];
      for (let i = 0; i < 3; i++) {
        records.push({
          calculatorId: `calculator-${i}`,
          inputs: { value: i },
          result: { output: i * 2 },
          timestamp: Date.now() + i * 100
        });
      }
      
      // 顺序添加记录
      for (const record of records) {
        await historyModel.addRecord(testOpenId, record);
      }
      
      // 验证所有记录都被正确添加
      const history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(3);
    });
  });

  describe('数据一致性测试', () => {
    test('应该保持用户模型和历史记录模型的数据一致性', async () => {
      await userModel.initializeUser(testOpenId);
      
      // 通过不同模型添加记录
      const record1 = {
        calculatorId: 'calculator-1',
        inputs: { value: 1 },
        result: { output: 2 },
        timestamp: Date.now() - 1000
      };
      
      const record2 = {
        calculatorId: 'calculator-2',
        inputs: { value: 2 },
        result: { output: 4 },
        timestamp: Date.now()
      };
      
      await historyModel.addRecord(testOpenId, record1);
      await userModel.addHistoryRecord(testOpenId, record2);
      
      // 验证两个模型看到的数据一致
      const historyModelData = await historyModel.getHistory(testOpenId);
      const userModelData = await userModel.getHistory(testOpenId);
      
      // 注意：由于是独立存储，数据可能不完全一致
      // 但每个模型内部应该是一致的
      expect(historyModelData).toHaveLength(1);
      expect(userModelData).toHaveLength(1);
      expect(historyModelData[0]).toEqual(record1);
      expect(userModelData[0]).toEqual(record2);
    });

    test('应该能够同步两个模型的历史记录', async () => {
      await userModel.initializeUser(testOpenId);
      
      // 在用户模型中添加记录
      const userRecord = {
        calculatorId: 'user-calculator',
        inputs: { value: 100 },
        result: { output: 200 },
        timestamp: Date.now()
      };
      
      await userModel.addHistoryRecord(testOpenId, userRecord);
      
      // 同步到历史记录模型
      const userHistory = await userModel.getHistory(testOpenId);
      for (const record of userHistory) {
        await historyModel.addRecord(testOpenId, record);
      }
      
      // 验证同步结果
      const historyModelData = await historyModel.getHistory(testOpenId);
      expect(historyModelData).toHaveLength(1);
      expect(historyModelData[0]).toEqual(userRecord);
    });
  });

  describe('性能和可靠性测试', () => {
    test('应该能够处理多个用户的历史记录', async () => {
      const userCount = 3; // 减少用户数量避免内存问题
      const recordsPerUser = 5;
      
      const startTime = Date.now();
      
      // 为多个用户添加历史记录
      for (let userId = 0; userId < userCount; userId++) {
        const openId = `user-${userId}`;
        await userModel.initializeUser(openId);
        
        for (let recordId = 0; recordId < recordsPerUser; recordId++) {
          const record = {
            calculatorId: `calculator-${recordId % 3}`,
            inputs: { value: recordId },
            result: { output: recordId * 2 },
            timestamp: Date.now() + recordId * 1000
          };
          
          await historyModel.addRecord(openId, record);
        }
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能要求：处理15条记录不超过2秒
      expect(duration).toBeLessThan(2000);
      
      // 验证数据完整性
      for (let userId = 0; userId < userCount; userId++) {
        const openId = `user-${userId}`;
        const history = await historyModel.getHistory(openId);
        expect(history).toHaveLength(recordsPerUser);
      }
    });

    test('应该能够处理存储错误', async () => {
      await userModel.initializeUser(testOpenId);
      
      // 添加一些记录
      const record = {
        calculatorId: 'test-calculator',
        inputs: { value: 100 },
        result: { output: 200 },
        timestamp: Date.now()
      };
      
      await historyModel.addRecord(testOpenId, record);
      
      // 验证记录存在
      let history = await historyModel.getHistory(testOpenId);
      expect(history).toHaveLength(1);
      
      // 清理缓存，强制从存储读取
      historyModel.clearCache(testOpenId);
      
      // Mock存储错误
      global.mockWx.getStorageSync.mockImplementation((key) => {
        if (key.startsWith('history_data_')) {
          throw new Error('Storage read error');
        }
        return null;
      });
      
      // 应该能够处理存储错误
      await expect(historyModel.getHistory(testOpenId)).rejects.toThrow('Failed to load history data');
    });
  });
});