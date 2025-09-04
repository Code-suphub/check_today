/**
 * 超级全面预测测试 - 10000个场景
 * 覆盖所有可能的经期组合、周期长度、时间跨度等情况
 * 验证unknown兜底策略修改后的系统稳定性
 */

console.log('🚀 启动超级全面预测测试 (10000个场景)...\n');

// 模拟微信小程序环境
global.wx = {
  getStorageSync: () => null,
  setStorageSync: () => {},
  removeStorageSync: () => {},
  showToast: () => {},
  showModal: () => {}
};

const PeriodDataService = require('./services/period-data-service.js');

class MegaTestGenerator {
  constructor() {
    this.testCount = 0;
    this.successCount = 0;
    this.failureCount = 0;
    this.errorCount = 0;
    this.failedTests = [];
  }

  /**
   * 生成随机日期
   */
  generateRandomDate(startYear = 2024, endYear = 2026) {
    const start = new Date(startYear, 0, 1);
    const end = new Date(endYear, 11, 31);
    const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
    return new Date(randomTime);
  }

  /**
   * 格式化日期为YYYY-MM-DD
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * 添加天数到日期
   */
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  /**
   * 生成规律周期测试场景
   */
  generateRegularCycleTests() {
    const tests = [];
    const cycleLengths = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40];
    const periodDurations = [3, 4, 5, 6, 7, 8, 9, 10];
    const recordCounts = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];

    for (const cycleLength of cycleLengths) {
      for (const periodDuration of periodDurations) {
        for (const recordCount of recordCounts) {
          // 生成多个起始日期
          for (let startOffset = 0; startOffset < 50; startOffset += 7) {
            const startDate = new Date(2025, 0, 1 + startOffset);
            const periods = [];
            
            let currentStart = startDate;
            for (let i = 0; i < recordCount; i++) {
              const endDate = this.addDays(currentStart, periodDuration - 1);
              periods.push({
                start: this.formatDate(currentStart),
                end: this.formatDate(endDate)
              });
              currentStart = this.addDays(currentStart, cycleLength);
            }

            tests.push({
              name: `规律周期-${cycleLength}天-经期${periodDuration}天-${recordCount}记录-起始${startOffset}`,
              type: 'regular',
              periods: periods,
              expectedCycleLength: cycleLength,
              expectedPeriodDuration: periodDuration
            });
          }
        }
      }
    }

    return tests;
  }

  /**
   * 生成不规律周期测试场景
   */
  generateIrregularCycleTests() {
    const tests = [];
    const basePatterns = [
      [25, 30, 28, 32, 26], // 轻微不规律
      [21, 35, 28, 40, 25], // 中度不规律
      [20, 45, 22, 38, 30], // 高度不规律
      [28, 28, 35, 28, 28], // 偶尔不规律
      [30, 25, 30, 25, 30], // 交替模式
    ];

    const periodPatterns = [
      [5, 5, 5, 5, 5], // 固定经期
      [4, 6, 5, 7, 4], // 变化经期
      [3, 8, 5, 6, 4], // 大幅变化
    ];

    for (let patternIndex = 0; patternIndex < basePatterns.length; patternIndex++) {
      const cyclePattern = basePatterns[patternIndex];
      
      for (let periodPatternIndex = 0; periodPatternIndex < periodPatterns.length; periodPatternIndex++) {
        const periodPattern = periodPatterns[periodPatternIndex];
        
        // 生成多个变体
        for (let variant = 0; variant < 20; variant++) {
          const startDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
          const periods = [];
          
          let currentStart = startDate;
          for (let i = 0; i < Math.min(cyclePattern.length, periodPattern.length); i++) {
            const duration = periodPattern[i] + Math.floor(Math.random() * 3) - 1; // ±1天随机
            const endDate = this.addDays(currentStart, Math.max(1, duration) - 1);
            
            periods.push({
              start: this.formatDate(currentStart),
              end: this.formatDate(endDate)
            });
            
            const cycleLength = cyclePattern[i] + Math.floor(Math.random() * 5) - 2; // ±2天随机
            currentStart = this.addDays(currentStart, Math.max(15, cycleLength));
          }

          tests.push({
            name: `不规律周期-模式${patternIndex}-经期模式${periodPatternIndex}-变体${variant}`,
            type: 'irregular',
            periods: periods
          });
        }
      }
    }

    return tests;
  }

  /**
   * 生成边界情况测试场景
   */
  generateBoundaryTests() {
    const tests = [];
    
    // 月份边界测试
    const monthBoundaries = [
      { month: 1, day: 31 }, { month: 2, day: 28 }, { month: 2, day: 29 }, // 1-2月
      { month: 3, day: 31 }, { month: 4, day: 30 }, // 3-4月
      { month: 5, day: 31 }, { month: 6, day: 30 }, // 5-6月
      { month: 7, day: 31 }, { month: 8, day: 31 }, // 7-8月
      { month: 9, day: 30 }, { month: 10, day: 31 }, // 9-10月
      { month: 11, day: 30 }, { month: 12, day: 31 } // 11-12月
    ];

    for (const boundary of monthBoundaries) {
      for (let year = 2024; year <= 2026; year++) {
        // 跨月经期
        const startDate = new Date(year, boundary.month - 1, boundary.day - 2);
        const endDate = new Date(year, boundary.month, 3);
        
        tests.push({
          name: `跨月边界-${year}-${boundary.month}月-${boundary.day}日`,
          type: 'boundary',
          periods: [
            {
              start: this.formatDate(startDate),
              end: this.formatDate(endDate)
            }
          ]
        });

        // 月初经期
        tests.push({
          name: `月初经期-${year}-${boundary.month}月`,
          type: 'boundary',
          periods: [
            {
              start: `${year}-${String(boundary.month).padStart(2, '0')}-01`,
              end: `${year}-${String(boundary.month).padStart(2, '0')}-05`
            }
          ]
        });

        // 月末经期
        tests.push({
          name: `月末经期-${year}-${boundary.month}月`,
          type: 'boundary',
          periods: [
            {
              start: `${year}-${String(boundary.month).padStart(2, '0')}-${String(boundary.day - 4).padStart(2, '0')}`,
              end: `${year}-${String(boundary.month).padStart(2, '0')}-${String(boundary.day).padStart(2, '0')}`
            }
          ]
        });
      }
    }

    return tests;
  }

  /**
   * 生成进行中经期测试场景
   */
  generateOngoingPeriodTests() {
    const tests = [];
    
    for (let i = 0; i < 200; i++) {
      const startDate = this.generateRandomDate(2025, 2025);
      const completedPeriods = [];
      
      // 添加1-3个已完成的经期
      const completedCount = Math.floor(Math.random() * 3) + 1;
      let currentDate = new Date(startDate);
      
      for (let j = 0; j < completedCount; j++) {
        const duration = Math.floor(Math.random() * 5) + 3; // 3-7天
        const endDate = this.addDays(currentDate, duration - 1);
        
        completedPeriods.push({
          start: this.formatDate(currentDate),
          end: this.formatDate(endDate)
        });
        
        const cycleLength = Math.floor(Math.random() * 20) + 21; // 21-40天
        currentDate = this.addDays(currentDate, cycleLength);
      }
      
      // 添加进行中的经期
      const ongoingStart = this.addDays(currentDate, Math.floor(Math.random() * 35) + 21);
      completedPeriods.push({
        start: this.formatDate(ongoingStart),
        end: null // 进行中
      });

      tests.push({
        name: `进行中经期-场景${i}`,
        type: 'ongoing',
        periods: completedPeriods
      });
    }

    return tests;
  }

  /**
   * 生成极端情况测试场景
   */
  generateExtremeTests() {
    const tests = [];

    // 超短周期
    for (let i = 0; i < 50; i++) {
      const startDate = this.generateRandomDate();
      const periods = [];
      let currentStart = startDate;
      
      for (let j = 0; j < 5; j++) {
        const endDate = this.addDays(currentStart, 1); // 2天经期
        periods.push({
          start: this.formatDate(currentStart),
          end: this.formatDate(endDate)
        });
        currentStart = this.addDays(currentStart, 15); // 15天周期
      }

      tests.push({
        name: `超短周期-场景${i}`,
        type: 'extreme',
        periods: periods
      });
    }

    // 超长周期
    for (let i = 0; i < 50; i++) {
      const startDate = this.generateRandomDate();
      const periods = [];
      let currentStart = startDate;
      
      for (let j = 0; j < 3; j++) {
        const endDate = this.addDays(currentStart, 9); // 10天经期
        periods.push({
          start: this.formatDate(currentStart),
          end: this.formatDate(endDate)
        });
        currentStart = this.addDays(currentStart, 60); // 60天周期
      }

      tests.push({
        name: `超长周期-场景${i}`,
        type: 'extreme',
        periods: periods
      });
    }

    // 单个经期
    for (let i = 0; i < 100; i++) {
      const startDate = this.generateRandomDate();
      const duration = Math.floor(Math.random() * 10) + 1;
      const endDate = this.addDays(startDate, duration - 1);

      tests.push({
        name: `单个经期-场景${i}`,
        type: 'single',
        periods: [
          {
            start: this.formatDate(startDate),
            end: this.formatDate(endDate)
          }
        ]
      });
    }

    return tests;
  }

  /**
   * 生成复杂组合测试场景
   */
  generateComplexCombinationTests() {
    const tests = [];

    for (let i = 0; i < 500; i++) {
      const periods = [];
      const startDate = this.generateRandomDate(2024, 2025);
      let currentStart = startDate;
      
      // 随机生成5-15个经期记录
      const recordCount = Math.floor(Math.random() * 11) + 5;
      
      for (let j = 0; j < recordCount; j++) {
        // 随机经期长度 2-12天
        const duration = Math.floor(Math.random() * 11) + 2;
        const endDate = this.addDays(currentStart, duration - 1);
        
        // 随机决定是否是进行中的经期（最后一个有20%概率）
        const isOngoing = j === recordCount - 1 && Math.random() < 0.2;
        
        periods.push({
          start: this.formatDate(currentStart),
          end: isOngoing ? null : this.formatDate(endDate)
        });
        
        if (j < recordCount - 1) {
          // 随机周期长度 18-50天
          const cycleLength = Math.floor(Math.random() * 33) + 18;
          currentStart = this.addDays(currentStart, cycleLength);
        }
      }

      tests.push({
        name: `复杂组合-场景${i}`,
        type: 'complex',
        periods: periods
      });
    }

    return tests;
  }

  /**
   * 生成跨年测试场景
   */
  generateCrossYearTests() {
    const tests = [];

    for (let year = 2024; year <= 2025; year++) {
      for (let i = 0; i < 50; i++) {
        const periods = [];
        
        // 年末经期
        const dec15 = new Date(year, 11, 15 + i % 15);
        const dec20 = this.addDays(dec15, 5);
        periods.push({
          start: this.formatDate(dec15),
          end: this.formatDate(dec20)
        });
        
        // 跨年经期
        const dec30 = new Date(year, 11, 30);
        const jan5 = new Date(year + 1, 0, 5);
        periods.push({
          start: this.formatDate(dec30),
          end: this.formatDate(jan5)
        });
        
        // 年初经期
        const jan15 = new Date(year + 1, 0, 15 + i % 10);
        const jan20 = this.addDays(jan15, 4);
        periods.push({
          start: this.formatDate(jan15),
          end: this.formatDate(jan20)
        });

        tests.push({
          name: `跨年测试-${year}-场景${i}`,
          type: 'cross-year',
          periods: periods
        });
      }
    }

    return tests;
  }

  /**
   * 生成密集经期测试场景
   */
  generateDensePeriodTests() {
    const tests = [];

    for (let i = 0; i < 200; i++) {
      const periods = [];
      const startDate = this.generateRandomDate();
      let currentStart = startDate;
      
      // 生成密集的经期记录（间隔很小）
      for (let j = 0; j < 8; j++) {
        const duration = Math.floor(Math.random() * 3) + 3; // 3-5天
        const endDate = this.addDays(currentStart, duration - 1);
        
        periods.push({
          start: this.formatDate(currentStart),
          end: this.formatDate(endDate)
        });
        
        // 很短的间隔 15-25天
        const interval = Math.floor(Math.random() * 11) + 15;
        currentStart = this.addDays(currentStart, interval);
      }

      tests.push({
        name: `密集经期-场景${i}`,
        type: 'dense',
        periods: periods
      });
    }

    return tests;
  }

  /**
   * 生成稀疏经期测试场景
   */
  generateSparsePeriodTests() {
    const tests = [];

    for (let i = 0; i < 200; i++) {
      const periods = [];
      const startDate = this.generateRandomDate();
      let currentStart = startDate;
      
      // 生成稀疏的经期记录（间隔很大）
      for (let j = 0; j < 4; j++) {
        const duration = Math.floor(Math.random() * 6) + 4; // 4-9天
        const endDate = this.addDays(currentStart, duration - 1);
        
        periods.push({
          start: this.formatDate(currentStart),
          end: this.formatDate(endDate)
        });
        
        // 很长的间隔 45-80天
        const interval = Math.floor(Math.random() * 36) + 45;
        currentStart = this.addDays(currentStart, interval);
      }

      tests.push({
        name: `稀疏经期-场景${i}`,
        type: 'sparse',
        periods: periods
      });
    }

    return tests;
  }

  /**
   * 生成所有测试场景
   */
  generateAllTests() {
    console.log('📋 生成测试场景...');
    
    const allTests = [
      ...this.generateRegularCycleTests(),
      ...this.generateIrregularCycleTests(),
      ...this.generateBoundaryTests(),
      ...this.generateOngoingPeriodTests(),
      ...this.generateExtremeTests(),
      ...this.generateComplexCombinationTests(),
      ...this.generateCrossYearTests(),
      ...this.generateDensePeriodTests(),
      ...this.generateSparsePeriodTests()
    ];

    // 如果还没到10000个，用随机组合补充
    while (allTests.length < 10000) {
      const randomTest = this.generateRandomTest(allTests.length);
      allTests.push(randomTest);
    }

    return allTests.slice(0, 10000); // 确保正好10000个
  }

  /**
   * 生成随机测试场景
   */
  generateRandomTest(index) {
    const periods = [];
    const recordCount = Math.floor(Math.random() * 15) + 1;
    const startDate = this.generateRandomDate();
    let currentStart = startDate;
    
    for (let i = 0; i < recordCount; i++) {
      const duration = Math.floor(Math.random() * 10) + 2;
      const isOngoing = i === recordCount - 1 && Math.random() < 0.1;
      const endDate = isOngoing ? null : this.addDays(currentStart, duration - 1);
      
      periods.push({
        start: this.formatDate(currentStart),
        end: endDate ? this.formatDate(endDate) : null
      });
      
      if (i < recordCount - 1) {
        const cycleLength = Math.floor(Math.random() * 40) + 15;
        currentStart = this.addDays(currentStart, cycleLength);
      }
    }

    return {
      name: `随机场景-${index}`,
      type: 'random',
      periods: periods
    };
  }

  /**
   * 执行单个测试
   */
  async runSingleTest(test) {
    try {
      const dataService = new PeriodDataService();
      
      // 创建经期记录 - 修复：使用正确的记录格式
      for (let i = 0; i < test.periods.length; i++) {
        const period = test.periods[i];
        
        // 计算持续时间
        let duration = null;
        if (period.end) {
          const startDate = new Date(period.start);
          const endDate = new Date(period.end);
          duration = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        const record = {
          id: `test_${this.testCount}_${i}`,
          startDate: period.start,
          endDate: period.end,
          duration: duration,
          isManualInput: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        await dataService.createPeriodRecord(record);
      }
      
      // 测试多个月份的预测数据生成
      const testMonths = [
        '2024-12', '2025-01', '2025-02', '2025-03', '2025-04', '2025-05',
        '2025-06', '2025-07', '2025-08', '2025-09', '2025-10', '2025-11',
        '2025-12', '2026-01', '2026-02', '2026-03'
      ];
      
      let totalGaps = 0;
      let totalDays = 0;
      
      for (const monthStr of testMonths) {
        // 修复：使用正确的YYYY-MM格式调用getMonthPredictionData
        const predictionData = await dataService.getMonthPredictionData(monthStr);
        
        // 检查该月的覆盖情况
        const [year, month] = monthStr.split('-');
        const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
        let monthGaps = 0;
        
        for (let day = 1; day <= daysInMonth; day++) {
          const dateKey = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const actualInfo = dataService.dateIndex.getDateInfo(dateKey);
          const predictedInfo = predictionData.phaseData.get(dateKey);
          
          if (!actualInfo && !predictedInfo) {
            monthGaps++;
            totalGaps++;
          }
          totalDays++;
        }
      }
      
      if (totalGaps > 0) {
        throw new Error(`发现 ${totalGaps}/${totalDays} 个空白日期`);
      }
      
      this.successCount++;
      
      // 每1000个测试显示一次进度
      if (this.testCount % 1000 === 0) {
        console.log(`✅ 进度: ${this.testCount}/10000 (${(this.testCount/100).toFixed(1)}%) - 成功: ${this.successCount}, 失败: ${this.failureCount}, 错误: ${this.errorCount}`);
      }
      
    } catch (error) {
      if (error.message.includes('空白日期')) {
        this.failureCount++;
        this.failedTests.push({
          name: test.name,
          type: test.type,
          error: error.message,
          periods: test.periods
        });
      } else {
        this.errorCount++;
        if (this.errorCount <= 10) {
          console.error(`❌ 测试 ${test.name} 发生错误:`, error.message);
        }
      }
    }
  }

  /**
   * 运行所有测试
   */
  async runAllTests() {
    const allTests = this.generateAllTests();
    console.log(`📊 生成了 ${allTests.length} 个测试场景\n`);
    
    console.log('🧪 开始执行测试...\n');
    const startTime = Date.now();
    
    for (const test of allTests) {
      this.testCount++;
      await this.runSingleTest(test);
    }
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    this.printResults(duration);
  }

  /**
   * 打印测试结果
   */
  printResults(duration) {
    console.log('\n' + '='.repeat(80));
    console.log('📊 超级全面测试结果统计 (10000个场景) - unknown兜底策略验证');
    console.log('='.repeat(80));
    console.log(`✅ 成功: ${this.successCount}/10000 (${(this.successCount/100).toFixed(1)}%)`);
    console.log(`❌ 失败: ${this.failureCount}/10000 (${(this.failureCount/100).toFixed(1)}%)`);
    console.log(`💥 错误: ${this.errorCount}/10000 (${(this.errorCount/100).toFixed(1)}%)`);
    console.log(`⏱️ 用时: ${duration.toFixed(1)}秒`);
    console.log(`⚡ 平均: ${(duration/10000*1000).toFixed(1)}ms/测试`);
    
    if (this.failedTests.length > 0) {
      console.log('\n❌ 失败的测试场景:');
      this.failedTests.slice(0, 10).forEach((test, index) => {
        console.log(`${index + 1}. ${test.name} (${test.type}): ${test.error}`);
        console.log(`   经期记录: ${test.periods.length}个`);
      });
      
      if (this.failedTests.length > 10) {
        console.log(`   ... 还有 ${this.failedTests.length - 10} 个失败场景`);
      }
    }
    
    console.log('\n' + '='.repeat(80));
    
    if (this.failureCount === 0 && this.errorCount === 0) {
      console.log('🎉 所有10000个测试场景都通过！unknown兜底策略修改成功！预测系统完美运行！');
    } else if (this.failureCount === 0) {
      console.log('🎯 所有测试都没有预测空白！unknown兜底策略工作正常！只有一些系统错误需要处理。');
    } else {
      console.log(`⚠️ 发现 ${this.failureCount} 个预测空白问题，unknown兜底策略需要进一步优化。`);
    }
    
    console.log('='.repeat(80));
  }
}

// 运行测试
async function runMegaTest() {
  const tester = new MegaTestGenerator();
  await tester.runAllTests();
}

runMegaTest().catch(console.error);