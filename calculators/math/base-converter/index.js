/**
 * 进制转换器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('进制转换器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('base-converter', {
        refactorStatus: 'in-progress',
        notes: '进制转换器页面已创建'
      });
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadConfig() {
    try {
      const config = {
        id: "base-converter",
        name: "进制转换器",
        description: "二进制、八进制、十进制、十六进制等数字进制之间的转换",
        fields: [
          {
            name: "inputBase",
            label: "输入进制",
            type: "select",
            required: true,
            placeholder: "请选择输入进制",
            options: [
              { value: "2", label: "二进制 (Binary)" },
              { value: "8", label: "八进制 (Octal)" },
              { value: "10", label: "十进制 (Decimal)" },
              { value: "16", label: "十六进制 (Hexadecimal)" },
              { value: "custom", label: "自定义进制" }
            ]
          },
          {
            name: "inputValue",
            label: "输入数值",
            type: "text",
            required: true,
            placeholder: "请输入要转换的数值",
            help: "根据选择的进制输入相应格式的数值"
          },
          {
            name: "customInputBase",
            label: "自定义输入进制",
            type: "number",
            required: false,
            placeholder: "请输入进制数",
            min: 2,
            max: 36,
            help: "自定义进制，范围2-36"
          },
          {
            name: "outputBases",
            label: "输出进制",
            type: "checkbox",
            required: false,
            options: [
              { value: "2", label: "二进制" },
              { value: "8", label: "八进制" },
              { value: "10", label: "十进制" },
              { value: "16", label: "十六进制" },
              { value: "3", label: "三进制" },
              { value: "5", label: "五进制" },
              { value: "7", label: "七进制" },
              { value: "12", label: "十二进制" },
              { value: "32", label: "三十二进制" }
            ],
            default: ["2", "8", "10", "16"],
            help: "选择要转换到的进制"
          },
          {
            name: "customOutputBase",
            label: "自定义输出进制",
            type: "number",
            required: false,
            placeholder: "请输入进制数",
            min: 2,
            max: 36,
            help: "自定义输出进制，范围2-36"
          },
          {
            name: "showSteps",
            label: "显示转换步骤",
            type: "switch",
            required: false,
            default: false,
            help: "是否显示详细的转换步骤"
          }
        ],
        defaultValues: {
          inputBase: "10",
          inputValue: "255",
          customInputBase: "",
          outputBases: ["2", "8", "10", "16"],
          customOutputBase: "",
          showSteps: false
        },
        help: "本工具支持2-36进制之间的数字转换"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始转换进制:', formData);
      const result = await this.convertBase(formData);
      refactorTracker.updateCalculatorStatus('base-converter', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '进制转换功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('转换失败:', error);
      refactorTracker.addIssue('base-converter', `转换失败: ${error.message}`);
      reject(error);
    }
  },

  async convertBase(formData) {
    const { inputBase, inputValue, customInputBase, outputBases = [], customOutputBase, showSteps } = formData;

    if (!inputValue || !inputValue.trim()) {
      throw new Error('请输入要转换的数值');
    }

    // 确定输入进制
    let fromBase = inputBase === 'custom' ? parseInt(customInputBase) : parseInt(inputBase);
    if (!fromBase || fromBase < 2 || fromBase > 36) {
      throw new Error('输入进制必须在2-36之间');
    }

    // 验证输入值格式
    if (!this.isValidNumber(inputValue.trim(), fromBase)) {
      throw new Error(`输入值不符合${fromBase}进制格式`);
    }

    // 转换为十进制
    const decimalValue = this.toDecimal(inputValue.trim(), fromBase);

    // 准备输出进制列表
    let targetBases = [...outputBases];
    if (customOutputBase && parseInt(customOutputBase) >= 2 && parseInt(customOutputBase) <= 36) {
      targetBases.push(customOutputBase);
    }

    // 去重并排序
    targetBases = [...new Set(targetBases)].map(b => parseInt(b)).sort((a, b) => a - b);

    if (targetBases.length === 0) {
      targetBases = [2, 8, 10, 16]; // 默认输出进制
    }

    // 转换到各个进制
    const conversions = targetBases.map(base => {
      const converted = this.fromDecimal(decimalValue, base);
      return {
        base: base,
        value: converted,
        name: this.getBaseName(base)
      };
    });

    // 构建详细信息
    const details = [
      { label: "输入值", value: inputValue.trim() },
      { label: "输入进制", value: `${fromBase}进制 (${this.getBaseName(fromBase)})` },
      { label: "十进制值", value: decimalValue.toString() },
      ...conversions.map(conv => ({
        label: `${conv.base}进制`,
        value: `${conv.value} (${conv.name})`
      }))
    ];

    if (showSteps) {
      details.push({ label: "转换步骤", value: this.getConversionSteps(inputValue.trim(), fromBase, decimalValue) });
    }

    return {
      main: { label: "十进制值", value: decimalValue.toString(), unit: "" },
      details,
      explanation: `${fromBase}进制数 ${inputValue.trim()} 转换为十进制是 ${decimalValue}。`,
      tips: [
        "进制转换通过十进制作为中介",
        "二进制常用于计算机",
        "十六进制常用于编程",
        `最大支持36进制（使用0-9和A-Z）`
      ]
    };
  },

  isValidNumber(value, base) {
    const validChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, base);
    return value.toUpperCase().split('').every(char => validChars.includes(char));
  },

  toDecimal(value, fromBase) {
    return parseInt(value, fromBase);
  },

  fromDecimal(decimal, toBase) {
    return decimal.toString(toBase).toUpperCase();
  },

  getBaseName(base) {
    const names = {
      2: 'Binary',
      3: 'Ternary',
      4: 'Quaternary',
      5: 'Quinary',
      6: 'Senary',
      7: 'Septenary',
      8: 'Octal',
      9: 'Nonary',
      10: 'Decimal',
      11: 'Undecimal',
      12: 'Duodecimal',
      16: 'Hexadecimal',
      32: 'Base32',
      36: 'Base36'
    };
    return names[base] || `Base${base}`;
  },

  getConversionSteps(value, fromBase, decimal) {
    if (fromBase === 10) {
      return `${value} 已经是十进制`;
    }

    const steps = [];
    const digits = value.split('').reverse();
    
    steps.push(`将 ${fromBase}进制数 ${value} 转换为十进制：`);
    
    let calculation = '';
    let total = 0;
    
    for (let i = 0; i < digits.length; i++) {
      const digit = digits[i];
      const digitValue = parseInt(digit, fromBase);
      const placeValue = Math.pow(fromBase, i);
      const contribution = digitValue * placeValue;
      
      if (i > 0) calculation += ' + ';
      calculation += `${digit}×${fromBase}^${i}`;
      
      total += contribution;
    }
    
    steps.push(`${calculation} = ${total}`);
    
    return steps.join('\n');
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('进制转换完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/base-converter/index`,
      imageUrl: '/images/share/base-converter.png'
    };
  }
});
