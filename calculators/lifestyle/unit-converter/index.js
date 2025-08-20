/**
 * 单位换算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('单位换算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('unit-converter', {
        refactorStatus: 'in-progress',
        notes: '单位换算器页面已创建'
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

  /**
   * 加载计算器配置
   */
  async loadConfig() {
    try {
      const config = {
        id: "unit-converter",
        name: "单位换算器",
        description: "支持长度、重量、面积、体积、温度等多种单位换算",
        fields: [
          {
            name: "conversionType",
            label: "换算类型",
            type: "select",
            required: true,
            placeholder: "请选择换算类型",
            options: [
              { value: "length", label: "长度换算" },
              { value: "weight", label: "重量换算" },
              { value: "area", label: "面积换算" },
              { value: "volume", label: "体积换算" },
              { value: "temperature", label: "温度换算" },
              { value: "speed", label: "速度换算" },
              { value: "pressure", label: "压力换算" },
              { value: "energy", label: "能量换算" }
            ]
          },
          {
            name: "fromUnit",
            label: "原始单位",
            type: "select",
            required: true,
            placeholder: "请选择原始单位",
            options: [] // 动态生成
          },
          {
            name: "toUnit",
            label: "目标单位",
            type: "select",
            required: true,
            placeholder: "请选择目标单位",
            options: [] // 动态生成
          },
          {
            name: "value",
            label: "数值",
            type: "number",
            required: true,
            placeholder: "请输入要换算的数值",
            min: -1000000,
            max: 1000000,
            step: 0.000001,
            help: "需要换算的数值"
          },
          {
            name: "precision",
            label: "精度",
            type: "select",
            required: false,
            placeholder: "请选择精度",
            options: [
              { value: "2", label: "2位小数" },
              { value: "4", label: "4位小数" },
              { value: "6", label: "6位小数" },
              { value: "8", label: "8位小数" }
            ],
            default: "6"
          }
        ],
        defaultValues: {
          conversionType: "length",
          fromUnit: "",
          toUnit: "",
          value: "",
          precision: "6"
        },
        help: "本换算器支持多种单位换算，包括长度、重量、面积、体积、温度等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算单位换算
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算单位换算:', formData);
      
      const result = await this.calculateUnitConversion(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('unit-converter', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '单位换算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('unit-converter', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 单位换算计算逻辑
   */
  async calculateUnitConversion(formData) {
    const {
      conversionType,
      fromUnit,
      toUnit,
      value,
      precision = "6"
    } = formData;

    // 输入验证
    if (!value && value !== 0) {
      throw new Error('请输入要换算的数值');
    }

    if (fromUnit === toUnit) {
      throw new Error('原始单位和目标单位不能相同');
    }

    const inputValue = parseFloat(value);
    const precisionDigits = parseInt(precision);

    // 获取换算系数
    const conversionFactor = this.getConversionFactor(conversionType, fromUnit, toUnit);
    
    if (conversionFactor === null) {
      throw new Error('不支持的单位换算');
    }

    // 执行换算
    let result;
    if (conversionType === 'temperature') {
      result = this.convertTemperature(inputValue, fromUnit, toUnit);
    } else {
      result = inputValue * conversionFactor;
    }

    // 获取单位信息
    const fromUnitInfo = this.getUnitInfo(conversionType, fromUnit);
    const toUnitInfo = this.getUnitInfo(conversionType, toUnit);

    // 计算反向换算
    let reverseResult;
    if (conversionType === 'temperature') {
      reverseResult = this.convertTemperature(result, toUnit, fromUnit);
    } else {
      reverseResult = result / conversionFactor;
    }

    return {
      main: {
        label: "换算结果",
        value: result.toFixed(precisionDigits),
        unit: toUnitInfo.symbol || toUnit
      },
      details: [
        { label: "换算类型", value: this.getConversionTypeName(conversionType) },
        { label: "原始数值", value: inputValue.toString(), unit: fromUnitInfo.symbol || fromUnit },
        { label: "目标数值", value: result.toFixed(precisionDigits), unit: toUnitInfo.symbol || toUnit },
        { label: "换算比例", value: conversionType === 'temperature' ? '温度换算' : `1 ${fromUnit} = ${conversionFactor} ${toUnit}` },
        { label: "反向验证", value: `${result.toFixed(precisionDigits)} ${toUnit} = ${reverseResult.toFixed(precisionDigits)} ${fromUnit}` },
        { label: "精度", value: `${precisionDigits}位小数` }
      ],
      explanation: `${inputValue} ${fromUnitInfo.name || fromUnit} 等于 ${result.toFixed(precisionDigits)} ${toUnitInfo.name || toUnit}。`,
      tips: [
        "单位换算基于国际标准换算系数",
        "温度换算使用精确的转换公式",
        "建议根据实际需要选择合适的精度",
        this.getConversionTip(conversionType),
        `${fromUnitInfo.name || fromUnit}常用于${fromUnitInfo.usage || '日常测量'}`
      ]
    };
  },

  /**
   * 获取换算系数
   */
  getConversionFactor(type, fromUnit, toUnit) {
    const conversions = {
      length: {
        // 以米为基准
        mm: 0.001,
        cm: 0.01,
        m: 1,
        km: 1000,
        inch: 0.0254,
        ft: 0.3048,
        yard: 0.9144,
        mile: 1609.344
      },
      weight: {
        // 以克为基准
        mg: 0.001,
        g: 1,
        kg: 1000,
        ton: 1000000,
        oz: 28.3495,
        lb: 453.592,
        stone: 6350.29
      },
      area: {
        // 以平方米为基准
        'mm²': 0.000001,
        'cm²': 0.0001,
        'm²': 1,
        'km²': 1000000,
        hectare: 10000,
        acre: 4046.86,
        'ft²': 0.092903,
        'inch²': 0.00064516
      },
      volume: {
        // 以升为基准
        ml: 0.001,
        l: 1,
        'm³': 1000,
        gallon: 3.78541,
        quart: 0.946353,
        pint: 0.473176,
        cup: 0.236588,
        'fl oz': 0.0295735
      },
      speed: {
        // 以米/秒为基准
        'm/s': 1,
        'km/h': 0.277778,
        'mph': 0.44704,
        'ft/s': 0.3048,
        knot: 0.514444
      },
      pressure: {
        // 以帕斯卡为基准
        Pa: 1,
        kPa: 1000,
        MPa: 1000000,
        bar: 100000,
        atm: 101325,
        psi: 6894.76,
        mmHg: 133.322
      },
      energy: {
        // 以焦耳为基准
        J: 1,
        kJ: 1000,
        cal: 4.184,
        kcal: 4184,
        Wh: 3600,
        kWh: 3600000,
        BTU: 1055.06
      }
    };

    const typeConversions = conversions[type];
    if (!typeConversions) return null;

    const fromFactor = typeConversions[fromUnit];
    const toFactor = typeConversions[toUnit];

    if (fromFactor === undefined || toFactor === undefined) return null;

    return toFactor / fromFactor;
  },

  /**
   * 温度换算
   */
  convertTemperature(value, fromUnit, toUnit) {
    // 先转换为摄氏度
    let celsius;
    switch (fromUnit) {
      case 'C':
        celsius = value;
        break;
      case 'F':
        celsius = (value - 32) * 5 / 9;
        break;
      case 'K':
        celsius = value - 273.15;
        break;
      case 'R':
        celsius = (value - 491.67) * 5 / 9;
        break;
      default:
        throw new Error('不支持的温度单位');
    }

    // 从摄氏度转换为目标单位
    switch (toUnit) {
      case 'C':
        return celsius;
      case 'F':
        return celsius * 9 / 5 + 32;
      case 'K':
        return celsius + 273.15;
      case 'R':
        return celsius * 9 / 5 + 491.67;
      default:
        throw new Error('不支持的温度单位');
    }
  },

  /**
   * 获取单位信息
   */
  getUnitInfo(type, unit) {
    const unitInfo = {
      length: {
        mm: { name: '毫米', symbol: 'mm', usage: '精密测量' },
        cm: { name: '厘米', symbol: 'cm', usage: '日常测量' },
        m: { name: '米', symbol: 'm', usage: '标准长度' },
        km: { name: '千米', symbol: 'km', usage: '长距离测量' },
        inch: { name: '英寸', symbol: 'in', usage: '英制测量' },
        ft: { name: '英尺', symbol: 'ft', usage: '建筑测量' },
        yard: { name: '码', symbol: 'yd', usage: '体育场地' },
        mile: { name: '英里', symbol: 'mi', usage: '长距离' }
      },
      weight: {
        mg: { name: '毫克', symbol: 'mg', usage: '药物剂量' },
        g: { name: '克', symbol: 'g', usage: '日常称重' },
        kg: { name: '千克', symbol: 'kg', usage: '标准重量' },
        ton: { name: '吨', symbol: 't', usage: '大宗物品' },
        oz: { name: '盎司', symbol: 'oz', usage: '英制重量' },
        lb: { name: '磅', symbol: 'lb', usage: '体重测量' }
      },
      temperature: {
        C: { name: '摄氏度', symbol: '°C', usage: '日常温度' },
        F: { name: '华氏度', symbol: '°F', usage: '美式温度' },
        K: { name: '开尔文', symbol: 'K', usage: '科学计算' },
        R: { name: '兰氏度', symbol: '°R', usage: '工程应用' }
      }
    };

    return unitInfo[type]?.[unit] || { name: unit, symbol: unit, usage: '通用' };
  },

  /**
   * 获取换算类型名称
   */
  getConversionTypeName(type) {
    const names = {
      length: '长度换算',
      weight: '重量换算',
      area: '面积换算',
      volume: '体积换算',
      temperature: '温度换算',
      speed: '速度换算',
      pressure: '压力换算',
      energy: '能量换算'
    };
    return names[type] || type;
  },

  /**
   * 获取换算提示
   */
  getConversionTip(type) {
    const tips = {
      length: '长度换算常用于工程设计和日常测量',
      weight: '重量换算注意区分质量和重量的概念',
      area: '面积换算常用于房地产和土地测量',
      volume: '体积换算注意液体和固体的不同',
      temperature: '温度换算要注意绝对零度的概念',
      speed: '速度换算常用于交通和运动',
      pressure: '压力换算常用于工程和气象',
      energy: '能量换算常用于物理和工程计算'
    };
    return tips[type] || '注意选择正确的单位';
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('单位换算计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value} ${result.main.unit}`,
      path: `/calculators/lifestyle/unit-converter/index`,
      imageUrl: '/images/share/unit-converter.png'
    };
  }
});
