/**
 * 计算器结果展示组件集成测试
 * 测试组件与计算引擎的集成
 */

describe('计算器结果展示组件集成测试', () => {
  let component;
  let mockSetData;
  let mockTriggerEvent;
  let calculatorService;

  beforeEach(() => {
    // Mock组件的setData和triggerEvent方法
    mockSetData = jest.fn();
    mockTriggerEvent = jest.fn();
    
    // Mock Component function
    global.Component = jest.fn((config) => {
      return config;
    });
    
    // 导入组件逻辑
    const calculatorResultConfig = require('../../components/calculator-result/calculator-result.js');
    
    // 导入计算器服务
    calculatorService = require('../../services/calculator.js');
    
    // 模拟组件实例
    component = {
      data: {
        result: null,
        showSteps: false,
        showBreakdown: false,
        exportFormat: 'text',
        loading: false
      },
      properties: {
        result: null,
        showSteps: true,
        showBreakdown: true,
        allowExport: true,
        theme: 'default',
        precision: 2
      },
      setData: mockSetData,
      triggerEvent: mockTriggerEvent,
      observers: calculatorResultConfig.observers || {},
      lifetimes: calculatorResultConfig.lifetimes || {}
    };

    // 绑定组件方法到模拟实例
    if (calculatorResultConfig.methods) {
      Object.assign(component, calculatorResultConfig.methods);
    }
    
    // 绑定生命周期方法
    if (calculatorResultConfig.lifetimes) {
      Object.assign(component, calculatorResultConfig.lifetimes);
    }
  });

  describe('与计算引擎集成测试', () => {
    test('应该正确显示基础数学计算结果', () => {
      // 创建计算器实例
      const calculator = new calculatorService();
      
      // 执行计算
      const calculationResult = calculator.calculate('2 + 3 * 4', {}, { format: 'number', precision: 2 });
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证结果内容
      expect(calculationResult.success).toBe(true);
      expect(calculationResult.result).toBe(14);
      expect(calculationResult.formatted).toBe('14.00');
    });

    test('应该正确显示复利计算结果', () => {
      const calculator = new calculatorService();
      
      // 复利计算参数
      const params = {
        principal: 10000,
        rate: 0.05,
        compoundFrequency: 12,
        time: 5
      };
      
      const calculationResult = calculator.compoundInterest(params);
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证结果结构
      expect(calculationResult.success).toBe(true);
      expect(calculationResult.result).toBeGreaterThan(10000);
      expect(calculationResult.breakdown).toBeDefined();
      expect(calculationResult.breakdown.principal).toBe(10000);
      expect(calculationResult.breakdown.interest).toBeGreaterThan(0);
    });

    test('应该正确显示月供计算结果', () => {
      const calculator = new calculatorService();
      
      // 月供计算参数
      const params = {
        principal: 1000000,
        annualRate: 0.049,
        years: 30
      };
      
      const calculationResult = calculator.monthlyPayment(params);
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证结果结构
      expect(calculationResult.success).toBe(true);
      expect(calculationResult.result).toBeGreaterThan(0);
      expect(calculationResult.breakdown).toBeDefined();
      expect(calculationResult.breakdown.monthlyPayment).toBeDefined();
      expect(calculationResult.breakdown.totalPayment).toBeDefined();
      expect(calculationResult.breakdown.totalInterest).toBeDefined();
    });

    test('应该正确显示个人所得税计算结果', () => {
      const calculator = new calculatorService();
      
      // 个人所得税计算参数
      const params = {
        monthlyIncome: 15000,
        basicDeduction: 5000,
        socialInsurance: 2000,
        additionalDeductions: 1000
      };
      
      const calculationResult = calculator.personalIncomeTax(params);
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证结果结构
      expect(calculationResult.success).toBe(true);
      expect(calculationResult.result).toBeGreaterThanOrEqual(0);
      expect(calculationResult.breakdown).toBeDefined();
      expect(calculationResult.breakdown.taxableIncome).toBeDefined();
      expect(calculationResult.breakdown.totalTax).toBeDefined();
      expect(calculationResult.breakdown.afterTaxIncome).toBeDefined();
      expect(calculationResult.steps).toBeDefined();
      expect(calculationResult.steps.length).toBeGreaterThan(0);
    });

    test('应该正确处理计算错误', () => {
      const calculator = new calculatorService();
      
      // 执行会产生错误的计算
      const calculationResult = calculator.calculate('1 / 0');
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证错误结果
      expect(calculationResult.success).toBe(false);
      expect(calculationResult.error).toBeDefined();
    });

    test('应该正确处理参数验证错误', () => {
      const calculator = new calculatorService();
      
      // 使用无效参数进行复利计算
      const params = {
        principal: -1000, // 负数本金
        rate: 1.5, // 超过100%的利率
        time: -5 // 负数时间
      };
      
      const calculationResult = calculator.compoundInterest(params);
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      // 验证错误结果
      expect(calculationResult.success).toBe(false);
      expect(calculationResult.errors).toBeDefined();
    });
  });

  describe('结果格式化集成测试', () => {
    test('应该正确格式化不同类型的计算结果', () => {
      const testCases = [
        {
          value: 1234.5678,
          type: 'currency',
          precision: 2,
          expected: '¥1,234.57'
        },
        {
          value: 0.1234,
          type: 'percentage',
          precision: 2,
          expected: '12.34%'
        },
        {
          value: 1234567890,
          type: 'scientific',
          precision: 2,
          expected: '1.23e+9'
        },
        {
          value: 1234.5678,
          type: 'number',
          precision: 4,
          expected: '1,234.5678'
        }
      ];

      testCases.forEach(({ value, type, precision, expected }) => {
        const formatted = component.formatValue(value, type, precision);
        expect(formatted).toBe(expected);
      });
    });

    test('应该正确处理计算器返回的格式化结果', () => {
      const calculator = new calculatorService();
      
      // 执行带格式化选项的计算
      const calculationResult = calculator.calculate('1000 + 234.56', {}, {
        format: 'currency',
        currency: 'CNY',
        precision: 2
      });
      
      // 设置结果到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      // 验证格式化结果
      expect(calculationResult.formatted).toBeDefined();
      expect(calculationResult.formatted).toContain('¥');
    });
  });

  describe('步骤展示集成测试', () => {
    test('应该正确展示复杂计算的步骤', () => {
      const calculator = new calculatorService();
      
      // 执行个人所得税计算
      const params = {
        monthlyIncome: 10000,
        basicDeduction: 5000,
        socialInsurance: 1500,
        additionalDeductions: 500
      };
      
      const calculationResult = calculator.personalIncomeTax(params);
      
      // 设置结果到组件并显示步骤
      component.properties.result = calculationResult;
      component.data.result = calculationResult;
      component.renderResult();
      component.toggleSteps();
      
      expect(mockSetData).toHaveBeenCalledWith({
        showSteps: true
      });
      
      // 验证步骤内容
      expect(calculationResult.steps).toBeDefined();
      expect(calculationResult.steps.length).toBeGreaterThan(0);
      
      // 格式化步骤
      const formattedSteps = component.formatSteps(calculationResult.steps);
      expect(formattedSteps.length).toBe(calculationResult.steps.length);
      expect(formattedSteps[0].step).toBe(1);
      expect(formattedSteps[0].description).toBeDefined();
    });

    test('应该正确展示月供计算的分解信息', () => {
      const calculator = new calculatorService();
      
      // 执行月供计算
      const params = {
        principal: 500000,
        annualRate: 0.045,
        years: 20
      };
      
      const calculationResult = calculator.monthlyPayment(params);
      
      // 设置结果到组件并显示分解
      component.properties.result = calculationResult;
      component.data.result = calculationResult;
      component.renderResult();
      component.toggleBreakdown();
      
      expect(mockSetData).toHaveBeenCalledWith({
        showBreakdown: true
      });
      
      // 验证分解信息
      expect(calculationResult.breakdown).toBeDefined();
      expect(calculationResult.breakdown.monthlyPayment).toBeDefined();
      expect(calculationResult.breakdown.totalPayment).toBeDefined();
      expect(calculationResult.breakdown.totalInterest).toBeDefined();
    });
  });

  describe('导出功能集成测试', () => {
    test('应该正确导出计算器结果', () => {
      const calculator = new calculatorService();
      
      // 执行复利计算
      const params = {
        principal: 10000,
        rate: 0.05,
        time: 5
      };
      
      const calculationResult = calculator.compoundInterest(params);
      
      // 设置结果到组件
      component.data.result = calculationResult;
      
      // 导出为文本格式
      const textExport = component.exportResult('text');
      expect(textExport).toContain('计算结果:');
      expect(textExport).toContain('计算公式:');
      expect(textExport).toContain('结果分解:');
      
      // 导出为JSON格式
      const jsonExport = component.exportResult('json');
      expect(() => JSON.parse(jsonExport)).not.toThrow();
      const parsed = JSON.parse(jsonExport);
      expect(parsed.success).toBe(true);
      expect(parsed.result).toBeDefined();
      expect(parsed.breakdown).toBeDefined();
      
      // 导出为CSV格式
      const csvExport = component.exportResult('csv');
      expect(csvExport).toContain('字段,值');
      expect(csvExport).toContain('计算结果,');
    });

    test('应该正确导出包含错误的计算结果', () => {
      const calculator = new calculatorService();
      
      // 执行会产生错误的计算
      const calculationResult = calculator.calculate('invalid formula');
      
      // 设置结果到组件
      component.data.result = calculationResult;
      
      // 导出错误结果
      const textExport = component.exportResult('text');
      expect(textExport).toContain('计算失败');
      expect(textExport).toContain('错误信息:');
    });
  });

  describe('事件处理集成测试', () => {
    test('应该正确处理复制计算结果', () => {
      const calculator = new calculatorService();
      
      // 执行计算
      const calculationResult = calculator.calculate('100 * 1.05', {}, {
        format: 'currency',
        precision: 2
      });
      
      // 设置结果到组件
      component.data.result = calculationResult;
      
      // 触发复制事件
      component.onCopyResult();
      
      expect(mockTriggerEvent).toHaveBeenCalledWith('copy', {
        value: calculationResult.formatted,
        success: true
      });
    });

    test('应该正确处理分享计算结果', () => {
      const calculator = new calculatorService();
      
      // 执行个人所得税计算
      const params = {
        monthlyIncome: 8000,
        basicDeduction: 5000,
        socialInsurance: 1000
      };
      
      const calculationResult = calculator.personalIncomeTax(params);
      
      // 设置结果到组件
      component.data.result = calculationResult;
      
      // 触发分享事件
      component.onShareResult();
      
      expect(mockTriggerEvent).toHaveBeenCalledWith('share', {
        result: calculationResult,
        text: expect.stringContaining('计算结果')
      });
    });

    test('应该正确处理导出事件', () => {
      const calculator = new calculatorService();
      
      // 执行复利计算
      const params = {
        principal: 5000,
        rate: 0.04,
        time: 3
      };
      
      const calculationResult = calculator.compoundInterest(params);
      
      // 设置结果到组件
      component.data.result = calculationResult;
      component.data.exportFormat = 'json';
      
      // 触发导出事件
      component.onExport();
      
      expect(mockTriggerEvent).toHaveBeenCalledWith('export', {
        format: 'json',
        data: expect.any(String)
      });
    });
  });

  describe('性能集成测试', () => {
    test('应该高效处理大量计算结果', () => {
      const calculator = new calculatorService();
      const startTime = Date.now();
      
      // 执行100次计算并渲染结果
      for (let i = 0; i < 100; i++) {
        const calculationResult = calculator.calculate(`${i} + ${i * 2}`);
        component.properties.result = calculationResult;
        component.renderResult();
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 验证性能：100次渲染应该在200ms内完成
      expect(duration).toBeLessThan(200);
    });

    test('应该高效处理复杂结果的格式化', () => {
      const calculator = new calculatorService();
      const startTime = Date.now();
      
      // 创建复杂的计算结果
      const params = {
        monthlyIncome: 20000,
        basicDeduction: 5000,
        socialInsurance: 3000,
        additionalDeductions: 2000
      };
      
      // 执行50次复杂计算并格式化
      for (let i = 0; i < 50; i++) {
        const calculationResult = calculator.personalIncomeTax(params);
        component.data.result = calculationResult;
        
        // 格式化各种类型的值
        component.formatValue(calculationResult.result, 'currency', 2);
        component.formatSteps(calculationResult.steps);
        component.exportResult('text');
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 验证性能：50次复杂格式化应该在300ms内完成
      expect(duration).toBeLessThan(300);
    });
  });

  describe('边界情况集成测试', () => {
    test('应该正确处理极端计算结果', () => {
      const calculator = new calculatorService();
      
      // 测试极大数值
      const largeResult = calculator.calculate('999999999 * 999999999');
      component.properties.result = largeResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: largeResult,
        loading: false
      });
      
      // 测试极小数值
      const smallResult = calculator.calculate('0.000001 / 1000000');
      component.properties.result = smallResult;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: smallResult,
        loading: false
      });
    });

    test('应该正确处理包含特殊值的计算结果', () => {
      const calculator = new calculatorService();
      
      // 测试除零错误
      const divisionByZeroResult = calculator.calculate('1 / 0');
      component.properties.result = divisionByZeroResult;
      component.renderResult();
      
      expect(divisionByZeroResult.success).toBe(false);
      
      // 测试无效表达式
      const invalidResult = calculator.calculate('invalid + expression');
      component.properties.result = invalidResult;
      component.renderResult();
      
      expect(invalidResult.success).toBe(false);
    });

    test('应该正确处理空或无效的计算器结果', () => {
      // 测试null结果
      component.properties.result = null;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: null,
        loading: false
      });
      
      // 测试undefined结果
      component.properties.result = undefined;
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: undefined,
        loading: false
      });
      
      // 测试空对象结果
      component.properties.result = {};
      component.renderResult();
      
      expect(mockSetData).toHaveBeenCalledWith({
        result: {},
        loading: false
      });
    });
  });

  describe('数据流集成测试', () => {
    test('应该正确处理计算器结果的完整数据流', () => {
      const calculator = new calculatorService();
      
      // 1. 执行计算
      const params = {
        principal: 100000,
        annualRate: 0.05,
        years: 10
      };
      
      const calculationResult = calculator.monthlyPayment(params);
      
      // 2. 设置到组件
      component.properties.result = calculationResult;
      component.renderResult();
      
      // 3. 显示步骤
      component.toggleSteps();
      
      // 4. 显示分解
      component.toggleBreakdown();
      
      // 5. 导出结果
      component.data.result = calculationResult;
      const exported = component.exportResult('json');
      
      // 6. 复制结果
      component.onCopyResult();
      
      // 验证整个数据流
      expect(mockSetData).toHaveBeenCalledWith({
        result: calculationResult,
        loading: false
      });
      
      expect(mockSetData).toHaveBeenCalledWith({
        showSteps: true
      });
      
      expect(mockSetData).toHaveBeenCalledWith({
        showBreakdown: true
      });
      
      expect(exported).toBeDefined();
      expect(exported.length).toBeGreaterThan(0);
      
      expect(mockTriggerEvent).toHaveBeenCalledWith('copy', {
        value: calculationResult.formatted,
        success: true
      });
    });
  });
});