/**
 * 单位换算计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('单位换算计算器页面加载');
    
    try {
      await this.loadConfig();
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
        id: "unit-converter",
        name: "单位换算计算器",
        description: "支持长度、重量、面积、体积、温度等多种单位的相互换算",
        fields: [
          {
            name: "unitCategory",
            label: "单位类别",
            type: "select",
            required: true,
            placeholder: "请选择单位类别",
            options: [
              { value: "length", label: "长度" },
              { value: "weight", label: "重量" },
              { value: "area", label: "面积" },
              { value: "volume", label: "体积" },
              { value: "temperature", label: "温度" },
              { value: "time", label: "时间" },
              { value: "speed", label: "速度" },
              { value: "pressure", label: "压力" },
              { value: "energy", label: "能量" },
              { value: "power", label: "功率" }
            ]
          },
          {
            name: "inputValue",
            label: "输入数值",
            type: "number",
            required: true,
            placeholder: "请输入要换算的数值",
            step: 0.000001
          },
          {
            name: "fromUnit",
            label: "源单位",
            type: "select",
            required: true,
            placeholder: "请选择源单位",
            options: []
          },
          {
            name: "toUnit",
            label: "目标单位",
            type: "select",
            required: true,
            placeholder: "请选择目标单位",
            options: []
          },
          {
            name: "precision",
            label: "精度",
            type: "select",
            required: false,
            placeholder: "请选择小数位数",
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
          unitCategory: "length",
          inputValue: "",
          fromUnit: "",
          toUnit: "",
          precision: "6"
        },
        help: "本工具支持多种单位的精确换算，适用于工程、科学计算等场景"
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
      console.log('开始单位换算:', formData);
      const result = await this.convertUnits(formData);
      resolve(result);
    } catch (error) {
      console.error('换算失败:', error);
      reject(error);
    }
  },

  async convertUnits(formData) {
    const { unitCategory, inputValue, fromUnit, toUnit, precision } = formData;
    
    if (!inputValue) {
      throw new Error('请输入要换算的数值');
    }
    
    if (!fromUnit || !toUnit) {
      throw new Error('请选择源单位和目标单位');
    }

    const value = parseFloat(inputValue);
    const precisionNum = parseInt(precision);
    
    // 获取换算系数
    const conversionData = this.getConversionData(unitCategory);
    const fromFactor = conversionData.units[fromUnit];
    const toFactor = conversionData.units[toUnit];
    
    if (!fromFactor || !toFactor) {
      throw new Error('不支持的单位类型');
    }

    let result;
    
    if (unitCategory === 'temperature') {
      // 温度换算需要特殊处理
      result = this.convertTemperature(value, fromUnit, toUnit);
    } else {
      // 其他单位换算
      // 先转换为基准单位，再转换为目标单位
      const baseValue = value * fromFactor.toBase;
      result = baseValue * toFactor.fromBase;
    }

    // 生成换算步骤
    const steps = this.generateConversionSteps(value, fromUnit, toUnit, result, unitCategory);
    
    // 生成相关换算
    const relatedConversions = this.generateRelatedConversions(value, fromUnit, unitCategory, precisionNum);

    return {
      main: { 
        label: "换算结果", 
        value: result.toFixed(precisionNum), 
        unit: this.getUnitSymbol(toUnit) 
      },
      details: [
        { label: "输入数值", value: value.toString(), unit: this.getUnitSymbol(fromUnit) },
        { label: "换算结果", value: result.toFixed(precisionNum), unit: this.getUnitSymbol(toUnit) },
        { label: "单位类别", value: conversionData.name },
        { label: "换算比例", value: this.getConversionRatio(fromFactor, toFactor, unitCategory) },
        { label: "精度", value: precisionNum.toString(), unit: "位小数" }
      ],
      explanation: `${value} ${this.getUnitName(fromUnit)} = ${result.toFixed(precisionNum)} ${this.getUnitName(toUnit)}`,
      tips: [
        "不同单位制之间的换算要注意精度",
        "温度换算涉及零点偏移",
        "科学计算建议使用国际单位制",
        "工程应用要考虑实际精度需求"
      ],
      steps: steps,
      relatedConversions: relatedConversions
    };
  },

  getConversionData(category) {
    const data = {
      length: {
        name: "长度",
        units: {
          mm: { toBase: 0.001, fromBase: 1000, name: "毫米", symbol: "mm" },
          cm: { toBase: 0.01, fromBase: 100, name: "厘米", symbol: "cm" },
          m: { toBase: 1, fromBase: 1, name: "米", symbol: "m" },
          km: { toBase: 1000, fromBase: 0.001, name: "千米", symbol: "km" },
          inch: { toBase: 0.0254, fromBase: 39.3701, name: "英寸", symbol: "in" },
          ft: { toBase: 0.3048, fromBase: 3.28084, name: "英尺", symbol: "ft" },
          yard: { toBase: 0.9144, fromBase: 1.09361, name: "码", symbol: "yd" },
          mile: { toBase: 1609.34, fromBase: 0.000621371, name: "英里", symbol: "mi" }
        }
      },
      weight: {
        name: "重量",
        units: {
          mg: { toBase: 0.000001, fromBase: 1000000, name: "毫克", symbol: "mg" },
          g: { toBase: 0.001, fromBase: 1000, name: "克", symbol: "g" },
          kg: { toBase: 1, fromBase: 1, name: "千克", symbol: "kg" },
          ton: { toBase: 1000, fromBase: 0.001, name: "吨", symbol: "t" },
          oz: { toBase: 0.0283495, fromBase: 35.274, name: "盎司", symbol: "oz" },
          lb: { toBase: 0.453592, fromBase: 2.20462, name: "磅", symbol: "lb" }
        }
      },
      area: {
        name: "面积",
        units: {
          mm2: { toBase: 0.000001, fromBase: 1000000, name: "平方毫米", symbol: "mm²" },
          cm2: { toBase: 0.0001, fromBase: 10000, name: "平方厘米", symbol: "cm²" },
          m2: { toBase: 1, fromBase: 1, name: "平方米", symbol: "m²" },
          km2: { toBase: 1000000, fromBase: 0.000001, name: "平方千米", symbol: "km²" },
          hectare: { toBase: 10000, fromBase: 0.0001, name: "公顷", symbol: "ha" },
          acre: { toBase: 4046.86, fromBase: 0.000247105, name: "英亩", symbol: "ac" }
        }
      },
      volume: {
        name: "体积",
        units: {
          ml: { toBase: 0.000001, fromBase: 1000000, name: "毫升", symbol: "ml" },
          l: { toBase: 0.001, fromBase: 1000, name: "升", symbol: "L" },
          m3: { toBase: 1, fromBase: 1, name: "立方米", symbol: "m³" },
          gallon: { toBase: 0.00378541, fromBase: 264.172, name: "加仑", symbol: "gal" },
          quart: { toBase: 0.000946353, fromBase: 1056.69, name: "夸脱", symbol: "qt" },
          pint: { toBase: 0.000473176, fromBase: 2113.38, name: "品脱", symbol: "pt" }
        }
      },
      temperature: {
        name: "温度",
        units: {
          celsius: { name: "摄氏度", symbol: "°C" },
          fahrenheit: { name: "华氏度", symbol: "°F" },
          kelvin: { name: "开尔文", symbol: "K" },
          rankine: { name: "兰氏度", symbol: "°R" }
        }
      }
    };
    
    return data[category] || data.length;
  },

  convertTemperature(value, fromUnit, toUnit) {
    // 先转换为摄氏度
    let celsius;
    switch (fromUnit) {
      case 'celsius':
        celsius = value;
        break;
      case 'fahrenheit':
        celsius = (value - 32) * 5 / 9;
        break;
      case 'kelvin':
        celsius = value - 273.15;
        break;
      case 'rankine':
        celsius = (value - 491.67) * 5 / 9;
        break;
      default:
        throw new Error('不支持的温度单位');
    }
    
    // 从摄氏度转换为目标单位
    switch (toUnit) {
      case 'celsius':
        return celsius;
      case 'fahrenheit':
        return celsius * 9 / 5 + 32;
      case 'kelvin':
        return celsius + 273.15;
      case 'rankine':
        return celsius * 9 / 5 + 491.67;
      default:
        throw new Error('不支持的温度单位');
    }
  },

  generateConversionSteps(inputValue, fromUnit, toUnit, result, category) {
    const steps = [];
    
    if (category === 'temperature') {
      steps.push(`输入: ${inputValue} ${this.getUnitSymbol(fromUnit)}`);
      steps.push(`换算: ${inputValue} ${this.getUnitSymbol(fromUnit)} → ${result.toFixed(6)} ${this.getUnitSymbol(toUnit)}`);
    } else {
      const conversionData = this.getConversionData(category);
      const fromFactor = conversionData.units[fromUnit];
      const toFactor = conversionData.units[toUnit];
      
      const baseValue = inputValue * fromFactor.toBase;
      
      steps.push(`输入: ${inputValue} ${this.getUnitSymbol(fromUnit)}`);
      steps.push(`转换为基准单位: ${inputValue} × ${fromFactor.toBase} = ${baseValue.toFixed(6)} ${this.getBaseUnit(category)}`);
      steps.push(`转换为目标单位: ${baseValue.toFixed(6)} × ${toFactor.fromBase} = ${result.toFixed(6)} ${this.getUnitSymbol(toUnit)}`);
    }
    
    return steps;
  },

  generateRelatedConversions(value, fromUnit, category, precision) {
    const conversionData = this.getConversionData(category);
    const related = [];
    
    // 生成常用单位的换算结果
    const commonUnits = this.getCommonUnits(category);
    
    commonUnits.forEach(unit => {
      if (unit !== fromUnit) {
        try {
          let result;
          if (category === 'temperature') {
            result = this.convertTemperature(value, fromUnit, unit);
          } else {
            const fromFactor = conversionData.units[fromUnit];
            const toFactor = conversionData.units[unit];
            const baseValue = value * fromFactor.toBase;
            result = baseValue * toFactor.fromBase;
          }
          
          related.push({
            unit: this.getUnitName(unit),
            symbol: this.getUnitSymbol(unit),
            value: result.toFixed(precision)
          });
        } catch (error) {
          // 忽略转换错误
        }
      }
    });
    
    return related;
  },

  getCommonUnits(category) {
    const common = {
      length: ['mm', 'cm', 'm', 'km', 'inch', 'ft'],
      weight: ['g', 'kg', 'ton', 'lb'],
      area: ['cm2', 'm2', 'km2', 'hectare'],
      volume: ['ml', 'l', 'm3', 'gallon'],
      temperature: ['celsius', 'fahrenheit', 'kelvin']
    };
    
    return common[category] || [];
  },

  getBaseUnit(category) {
    const baseUnits = {
      length: 'm',
      weight: 'kg',
      area: 'm²',
      volume: 'm³',
      temperature: '°C'
    };
    
    return baseUnits[category] || '';
  },

  getConversionRatio(fromFactor, toFactor, category) {
    if (category === 'temperature') {
      return '温度换算涉及零点偏移';
    }
    
    const ratio = fromFactor.toBase / toFactor.toBase;
    return `1:${ratio.toExponential(3)}`;
  },

  getUnitName(unit) {
    const allUnits = {
      ...this.getConversionData('length').units,
      ...this.getConversionData('weight').units,
      ...this.getConversionData('area').units,
      ...this.getConversionData('volume').units,
      ...this.getConversionData('temperature').units
    };
    
    return allUnits[unit]?.name || unit;
  },

  getUnitSymbol(unit) {
    const allUnits = {
      ...this.getConversionData('length').units,
      ...this.getConversionData('weight').units,
      ...this.getConversionData('area').units,
      ...this.getConversionData('volume').units,
      ...this.getConversionData('temperature').units
    };
    
    return allUnits[unit]?.symbol || unit;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('单位换算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/unit-converter/index`,
      imageUrl: '/images/share/unit-converter.png'
    };
  }
});
