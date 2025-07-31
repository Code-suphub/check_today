/**
 * 计算器结果展示组件单元测试
 * 测试结果渲染、格式化、交互和导出功能
 */

describe('计算器结果展示组件', () => {
  let component;
  let mockSetData;
  let mockTriggerEvent;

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

  describe('结果渲染测试', () => {
    test('应该渲染成功的计算结果', () => {
      const successResult = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56',
        formula: 'a + b',
        variables: { a: 1000, b: 234.56 },
        steps: ['a = 1000', 'b = 234.56', 'a + b = 1234.56']
      };

      component.properties.result = successResult;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: successResult,
        loading: false
      });
    });

    test('应该渲染失败的计算结果', () => {
      const errorResult = {
        success: false,
        error: 'Division by zero',
        formula: 'a / b',
        variables: { a: 10, b: 0 }
      };

      component.properties.result = errorResult;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: errorResult,
        loading: false
      });
    });

    test('应该处理空结果', () => {
      component.properties.result = null;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: null,
        loading: false
      });
    });

    test('应该渲染复杂结果对象', () => {
      const complexResult = {
        success: true,
        result: 2500.75,
        formatted: '¥2,500.75',
        formula: 'personalIncomeTax(monthlyIncome, deductions)',
        variables: {
          monthlyIncome: 10000,
          basicDeduction: 5000,
          socialInsurance: 2000,
          additionalDeductions: 500
        },
        steps: [
          '月收入: 10000',
          '基本减除费用: 5000',
          '社保公积金: 2000',
          '专项附加扣除: 500',
          '应税收入: 10000 - 5000 - 2000 - 500 = 2500',
          '个人所得税: 75'
        ],
        breakdown: {
          taxableIncome: 2500,
          taxBrackets: [
            { range: '0 - 3000', rate: '3%', tax: 75 }
          ],
          totalTax: 75,
          afterTaxIncome: 9925
        }
      };

      component.properties.result = complexResult;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: complexResult,
        loading: false
      });
    });

    test('应该处理加载状态', () => {
      component.setLoading(true);

      expect(mockSetData).toHaveBeenCalledWith({
        loading: true
      });
    });
  });

  describe('结果格式化测试', () => {
    test('应该格式化数字结果', () => {
      const result = component.formatValue(1234.5678, 'number', 2);
      expect(result).toBe('1,234.57');
    });

    test('应该格式化货币结果', () => {
      const result = component.formatValue(1234.56, 'currency', 2);
      expect(result).toBe('¥1,234.56');
    });

    test('应该格式化百分比结果', () => {
      const result = component.formatValue(0.1234, 'percentage', 2);
      expect(result).toBe('12.34%');
    });

    test('应该处理无效数值', () => {
      const result = component.formatValue('invalid', 'number', 2);
      expect(result).toBe('invalid');
    });

    test('应该使用自定义精度', () => {
      component.properties.precision = 4;
      const result = component.formatValue(1234.56789, 'number', component.properties.precision);
      expect(result).toBe('1,234.5679');
    });

    test('应该格式化科学计数法', () => {
      const result = component.formatValue(1234567890, 'scientific', 2);
      expect(result).toBe('1.23e+9');
    });

    test('应该处理零值', () => {
      const result = component.formatValue(0, 'currency', 2);
      expect(result).toBe('¥0.00');
    });

    test('应该处理负值', () => {
      const result = component.formatValue(-1234.56, 'currency', 2);
      expect(result).toBe('-¥1,234.56');
    });

    test('应该处理极大数值', () => {
      const result = component.formatValue(999999999999, 'number', 2);
      expect(result).toBe('999,999,999,999.00');
    });

    test('应该处理极小数值', () => {
      const result = component.formatValue(0.000001, 'number', 6);
      expect(result).toBe('0.000001');
    });
  });

  describe('计算过程展示测试', () => {
    test('应该显示计算步骤', () => {
      const steps = [
        'a = 1000',
        'b = 234.56',
        'a + b = 1234.56'
      ];

      component.data.result = {
        success: true,
        steps: steps
      };

      component.toggleSteps();

      expect(mockSetData).toHaveBeenCalledWith({
        showSteps: true
      });
    });

    test('应该隐藏计算步骤', () => {
      component.data.showSteps = true;
      component.toggleSteps();

      expect(mockSetData).toHaveBeenCalledWith({
        showSteps: false
      });
    });

    test('应该显示结果分解', () => {
      const breakdown = {
        taxableIncome: 2500,
        totalTax: 75,
        afterTaxIncome: 9925
      };

      component.data.result = {
        success: true,
        breakdown: breakdown
      };

      component.toggleBreakdown();

      expect(mockSetData).toHaveBeenCalledWith({
        showBreakdown: true
      });
    });

    test('应该隐藏结果分解', () => {
      component.data.showBreakdown = true;
      component.toggleBreakdown();

      expect(mockSetData).toHaveBeenCalledWith({
        showBreakdown: false
      });
    });

    test('应该格式化计算步骤', () => {
      const steps = [
        'monthlyIncome = 10000',
        'basicDeduction = 5000',
        'taxableIncome = 10000 - 5000 = 5000'
      ];

      const formattedSteps = component.formatSteps(steps);

      expect(formattedSteps).toEqual([
        { step: 1, description: 'monthlyIncome = 10000' },
        { step: 2, description: 'basicDeduction = 5000' },
        { step: 3, description: 'taxableIncome = 10000 - 5000 = 5000' }
      ]);
    });

    test('应该处理空步骤数组', () => {
      const formattedSteps = component.formatSteps([]);
      expect(formattedSteps).toEqual([]);
    });

    test('应该处理undefined步骤', () => {
      const formattedSteps = component.formatSteps(undefined);
      expect(formattedSteps).toEqual([]);
    });
  });

  describe('结果导出测试', () => {
    test('应该导出文本格式结果', () => {
      const result = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56',
        formula: 'a + b',
        variables: { a: 1000, b: 234.56 },
        steps: ['a = 1000', 'b = 234.56', 'a + b = 1234.56']
      };

      component.data.result = result;
      const exported = component.exportResult('text');

      expect(exported).toContain('计算结果: ¥1,234.56');
      expect(exported).toContain('计算公式: a + b');
      expect(exported).toContain('计算步骤:');
      expect(exported).toContain('a = 1000');
    });

    test('应该导出JSON格式结果', () => {
      const result = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56',
        formula: 'a + b'
      };

      component.data.result = result;
      const exported = component.exportResult('json');

      expect(() => JSON.parse(exported)).not.toThrow();
      const parsed = JSON.parse(exported);
      expect(parsed.result).toBe(1234.56);
      expect(parsed.formatted).toBe('¥1,234.56');
    });

    test('应该导出CSV格式结果', () => {
      const result = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56',
        formula: 'a + b',
        variables: { a: 1000, b: 234.56 }
      };

      component.data.result = result;
      const exported = component.exportResult('csv');

      expect(exported).toContain('字段,值');
      expect(exported).toContain('计算结果,1234.56');
      expect(exported).toContain('格式化结果,¥1,234.56');
    });

    test('应该处理导出错误结果', () => {
      const result = {
        success: false,
        error: 'Division by zero',
        formula: 'a / b'
      };

      component.data.result = result;
      const exported = component.exportResult('text');

      expect(exported).toContain('计算失败');
      expect(exported).toContain('错误信息: Division by zero');
    });

    test('应该处理不支持的导出格式', () => {
      const result = {
        success: true,
        result: 1234.56
      };

      component.data.result = result;
      const exported = component.exportResult('unsupported');

      expect(exported).toBe('');
    });

    test('应该处理空结果导出', () => {
      component.data.result = null;
      const exported = component.exportResult('text');

      expect(exported).toBe('');
    });

    test('应该导出包含分解信息的结果', () => {
      const result = {
        success: true,
        result: 75,
        formatted: '¥75.00',
        breakdown: {
          taxableIncome: 2500,
          totalTax: 75,
          afterTaxIncome: 9925
        }
      };

      component.data.result = result;
      const exported = component.exportResult('text');

      expect(exported).toContain('结果分解:');
      expect(exported).toContain('taxableIncome: 2500');
      expect(exported).toContain('totalTax: 75');
    });
  });

  describe('交互事件测试', () => {
    test('应该处理复制结果事件', () => {
      const result = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56'
      };

      component.data.result = result;
      component.onCopyResult();

      expect(mockTriggerEvent).toHaveBeenCalledWith('copy', {
        value: '¥1,234.56',
        success: true
      });
    });

    test('应该处理分享结果事件', () => {
      const result = {
        success: true,
        result: 1234.56,
        formatted: '¥1,234.56',
        formula: 'a + b'
      };

      component.data.result = result;
      component.onShareResult();

      expect(mockTriggerEvent).toHaveBeenCalledWith('share', {
        result: result,
        text: expect.stringContaining('¥1,234.56')
      });
    });

    test('应该处理导出按钮点击', () => {
      const result = {
        success: true,
        result: 1234.56
      };

      component.data.result = result;
      component.data.exportFormat = 'json';
      component.onExport();

      expect(mockTriggerEvent).toHaveBeenCalledWith('export', {
        format: 'json',
        data: expect.any(String)
      });
    });

    test('应该处理导出格式切换', () => {
      const event = {
        detail: { value: 'csv' }
      };

      component.onExportFormatChange(event);

      expect(mockSetData).toHaveBeenCalledWith({
        exportFormat: 'csv'
      });
    });

    test('应该处理重新计算事件', () => {
      component.onRecalculate();

      expect(mockTriggerEvent).toHaveBeenCalledWith('recalculate');
    });

    test('应该处理结果点击事件', () => {
      const result = {
        success: true,
        result: 1234.56
      };

      component.data.result = result;
      component.onResultClick();

      expect(mockTriggerEvent).toHaveBeenCalledWith('resultClick', {
        result: result
      });
    });
  });

  describe('组件生命周期测试', () => {
    test('应该在attached时初始化组件', () => {
      const initialResult = {
        success: true,
        result: 100
      };

      component.properties.result = initialResult;
      component.attached();

      expect(mockSetData).toHaveBeenCalledWith({
        result: initialResult,
        showSteps: component.properties.showSteps,
        showBreakdown: component.properties.showBreakdown,
        loading: false
      });
    });

    test('应该在结果属性变化时更新组件', () => {
      const newResult = {
        success: true,
        result: 200
      };
      const oldResult = {
        success: true,
        result: 100
      };

      // Bind the observer function to the component context
      const boundObserver = component.observers['result'].bind(component);
      boundObserver(newResult, oldResult);

      expect(mockSetData).toHaveBeenCalledWith({
        result: newResult,
        loading: false
      });
    });

    test('应该在结果相同时不更新组件', () => {
      const sameResult = {
        success: true,
        result: 100
      };

      // Reset mock to clear previous calls
      mockSetData.mockClear();

      // Bind the observer function to the component context
      const boundObserver = component.observers['result'].bind(component);
      boundObserver(sameResult, sameResult);

      // Should not call setData when results are the same
      expect(mockSetData).not.toHaveBeenCalled();
    });

    test('应该在detached时清理资源', () => {
      component.detached();

      // 验证清理逻辑（如果有的话）
      expect(component.data.result).toBeDefined();
    });
  });

  describe('组件渲染测试', () => {
    test('应该根据主题显示不同样式', () => {
      component.properties.theme = 'dark';
      const className = component.getResultClass();
      expect(className).toContain('dark');

      component.properties.theme = 'light';
      const lightClassName = component.getResultClass();
      expect(lightClassName).toContain('light');
    });

    test('应该根据结果状态显示不同样式', () => {
      // 成功状态
      component.data.result = { success: true };
      const successClass = component.getResultClass();
      expect(successClass).toContain('success');

      // 错误状态
      component.data.result = { success: false };
      const errorClass = component.getResultClass();
      expect(errorClass).toContain('error');

      // 加载状态
      component.data.loading = true;
      const loadingClass = component.getResultClass();
      expect(loadingClass).toContain('loading');
    });

    test('应该显示或隐藏导出按钮', () => {
      // 设置成功的结果数据
      component.data.result = { success: true, result: 100 };
      
      component.properties.allowExport = true;
      expect(component.shouldShowExport()).toBe(true);

      component.properties.allowExport = false;
      expect(component.shouldShowExport()).toBe(false);
      
      // 测试失败结果不显示导出按钮
      component.properties.allowExport = true;
      component.data.result = { success: false, error: 'test error' };
      expect(component.shouldShowExport()).toBe(false);
      
      // 测试无结果不显示导出按钮
      component.data.result = null;
      expect(component.shouldShowExport()).toBe(false);
    });

    test('应该显示或隐藏步骤按钮', () => {
      component.properties.showSteps = true;
      component.data.result = { success: true, steps: ['step1'] };
      expect(component.shouldShowStepsButton()).toBe(true);

      component.properties.showSteps = false;
      expect(component.shouldShowStepsButton()).toBe(false);

      component.properties.showSteps = true;
      component.data.result = { success: true };
      expect(component.shouldShowStepsButton()).toBe(false);
    });

    test('应该显示或隐藏分解按钮', () => {
      component.properties.showBreakdown = true;
      component.data.result = { success: true, breakdown: { key: 'value' } };
      expect(component.shouldShowBreakdownButton()).toBe(true);

      component.properties.showBreakdown = false;
      expect(component.shouldShowBreakdownButton()).toBe(false);

      component.properties.showBreakdown = true;
      component.data.result = { success: true };
      expect(component.shouldShowBreakdownButton()).toBe(false);
    });
  });

  describe('边界情况测试', () => {
    test('应该处理undefined结果', () => {
      component.properties.result = undefined;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: undefined,
        loading: false
      });
    });

    test('应该处理空字符串结果', () => {
      const result = {
        success: true,
        result: '',
        formatted: ''
      };

      component.properties.result = result;
      component.renderResult();

      expect(mockSetData).toHaveBeenCalledWith({
        result: result,
        loading: false
      });
    });

    test('应该处理NaN结果', () => {
      const result = component.formatValue(NaN, 'number', 2);
      expect(result).toBe('NaN');
    });

    test('应该处理Infinity结果', () => {
      const result = component.formatValue(Infinity, 'number', 2);
      expect(result).toBe('Infinity');
    });

    test('应该处理极长的步骤数组', () => {
      const longSteps = Array.from({ length: 1000 }, (_, i) => `step ${i + 1}`);
      const formattedSteps = component.formatSteps(longSteps);
      expect(formattedSteps).toHaveLength(1000);
    });

    test('应该处理复杂的嵌套对象', () => {
      const complexResult = {
        success: true,
        result: 100,
        nested: {
          deep: {
            value: 'test'
          }
        }
      };

      component.data.result = complexResult;
      const exported = component.exportResult('json');
      expect(() => JSON.parse(exported)).not.toThrow();
    });
  });

  describe('模块导出测试', () => {
    test('应该正确导出组件配置', () => {
      const calculatorResultConfig = require('../../components/calculator-result/calculator-result.js');
      expect(calculatorResultConfig).toBeDefined();
      expect(calculatorResultConfig.properties).toBeDefined();
      expect(calculatorResultConfig.methods).toBeDefined();
      expect(calculatorResultConfig.lifetimes).toBeDefined();
    });

    test('应该处理Component未定义的情况', () => {
      const originalComponent = global.Component;
      delete global.Component;

      delete require.cache[require.resolve('../../components/calculator-result/calculator-result.js')];

      expect(() => {
        require('../../components/calculator-result/calculator-result.js');
      }).not.toThrow();

      global.Component = originalComponent;
    });

    test('应该处理module未定义的情况', () => {
      const originalModule = global.module;
      delete global.module;

      delete require.cache[require.resolve('../../components/calculator-result/calculator-result.js')];

      expect(() => {
        require('../../components/calculator-result/calculator-result.js');
      }).not.toThrow();

      global.module = originalModule;
    });
  });
});