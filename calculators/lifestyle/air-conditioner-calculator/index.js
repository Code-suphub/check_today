/**
 * 空调用电计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('空调用电计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('air-conditioner-calculator', {
        refactorStatus: 'in-progress',
        notes: '空调用电计算器页面已创建'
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
        id: "air-conditioner-calculator",
        name: "空调用电计算器",
        description: "计算空调用电量和电费，支持不同功率、使用时间和电价标准",
        fields: [
          {
            name: "acPower",
            label: "空调功率",
            type: "select",
            required: true,
            placeholder: "请选择空调功率",
            options: [
              { value: "1000", label: "1匹（约1000W）" },
              { value: "1500", label: "1.5匹（约1500W）" },
              { value: "2200", label: "2匹（约2200W）" },
              { value: "3200", label: "3匹（约3200W）" },
              { value: "custom", label: "自定义功率" }
            ]
          },
          {
            name: "customPower",
            label: "自定义功率",
            type: "number",
            required: false,
            placeholder: "请输入功率",
            min: 500,
            max: 10000,
            help: "空调的实际功率，单位：瓦特(W)"
          },
          {
            name: "usageHours",
            label: "每日使用时间",
            type: "number",
            required: true,
            placeholder: "请输入每日使用时间",
            min: 0.5,
            max: 24,
            step: 0.5,
            help: "每天使用空调的时间，单位：小时"
          },
          {
            name: "usageDays",
            label: "使用天数",
            type: "number",
            required: true,
            placeholder: "请输入使用天数",
            min: 1,
            max: 365,
            help: "计算期间内使用空调的天数"
          },
          {
            name: "electricityPrice",
            label: "电价",
            type: "select",
            required: true,
            placeholder: "请选择电价类型",
            options: [
              { value: "0.56", label: "居民电价（0.56元/度）" },
              { value: "0.65", label: "商业电价（0.65元/度）" },
              { value: "peak_valley", label: "峰谷电价" },
              { value: "custom", label: "自定义电价" }
            ]
          },
          {
            name: "customPrice",
            label: "自定义电价",
            type: "number",
            required: false,
            placeholder: "请输入电价",
            min: 0.1,
            max: 2,
            step: 0.01,
            help: "电价，单位：元/度"
          },
          {
            name: "efficiency",
            label: "能效等级",
            type: "select",
            required: false,
            placeholder: "请选择能效等级",
            options: [
              { value: "1", label: "1级能效（最节能）" },
              { value: "2", label: "2级能效" },
              { value: "3", label: "3级能效" },
              { value: "4", label: "4级能效" },
              { value: "5", label: "5级能效（最耗电）" }
            ],
            default: "3"
          },
          {
            name: "roomSize",
            label: "房间面积",
            type: "number",
            required: false,
            placeholder: "请输入房间面积",
            min: 10,
            max: 200,
            help: "房间面积，用于评估空调配置是否合理，单位：平方米"
          }
        ],
        defaultValues: {
          acPower: "1500",
          customPower: "",
          usageHours: "",
          usageDays: "",
          electricityPrice: "0.56",
          customPrice: "",
          efficiency: "3",
          roomSize: ""
        },
        help: "本计算器帮助您计算空调的用电量和电费，支持不同功率、使用时间和电价标准"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算空调用电
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算空调用电:', formData);
      
      const result = await this.calculateAirConditioner(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('air-conditioner-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '空调用电计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('air-conditioner-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 空调用电计算逻辑
   */
  async calculateAirConditioner(formData) {
    const {
      acPower,
      customPower,
      usageHours,
      usageDays,
      electricityPrice,
      customPrice,
      efficiency = '3',
      roomSize
    } = formData;

    // 输入验证
    if (!usageHours || usageHours <= 0) {
      throw new Error('请输入有效的使用时间');
    }

    if (!usageDays || usageDays <= 0) {
      throw new Error('请输入有效的使用天数');
    }

    // 计算实际功率
    let actualPower;
    if (acPower === 'custom') {
      if (!customPower || customPower <= 0) {
        throw new Error('请输入有效的自定义功率');
      }
      actualPower = parseFloat(customPower);
    } else {
      actualPower = parseFloat(acPower);
    }

    // 计算实际电价
    let actualPrice;
    if (electricityPrice === 'custom') {
      if (!customPrice || customPrice <= 0) {
        throw new Error('请输入有效的自定义电价');
      }
      actualPrice = parseFloat(customPrice);
    } else if (electricityPrice === 'peak_valley') {
      actualPrice = 0.61; // 峰谷电价平均值
    } else {
      actualPrice = parseFloat(electricityPrice);
    }

    const hours = parseFloat(usageHours);
    const days = parseInt(usageDays);

    // 能效系数
    const efficiencyFactors = {
      '1': 0.85,  // 1级最节能
      '2': 0.90,
      '3': 1.00,  // 3级基准
      '4': 1.10,
      '5': 1.20   // 5级最耗电
    };
    const efficiencyFactor = efficiencyFactors[efficiency] || 1.00;

    // 计算用电量（考虑能效）
    const dailyConsumption = (actualPower * hours * efficiencyFactor) / 1000; // 千瓦时
    const totalConsumption = dailyConsumption * days;

    // 计算电费
    const dailyCost = dailyConsumption * actualPrice;
    const totalCost = totalConsumption * actualPrice;

    // 月度和年度预估
    const monthlyCost = dailyCost * 30;
    const yearlyCost = dailyCost * 365;

    // 房间配置建议
    const roomAdvice = this.getRoomAdvice(actualPower, roomSize);

    return {
      main: {
        label: "总电费",
        value: totalCost.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "空调功率", value: actualPower.toFixed(0), unit: "W" },
        { label: "能效等级", value: `${efficiency}级`, unit: "" },
        { label: "每日使用", value: hours.toFixed(1), unit: "小时" },
        { label: "使用天数", value: days.toString(), unit: "天" },
        { label: "电价", value: actualPrice.toFixed(2), unit: "元/度" },
        { label: "日用电量", value: dailyConsumption.toFixed(2), unit: "度" },
        { label: "总用电量", value: totalConsumption.toFixed(2), unit: "度" },
        { label: "日电费", value: dailyCost.toFixed(2), unit: "元" },
        { label: "月电费预估", value: monthlyCost.toFixed(2), unit: "元" },
        { label: "年电费预估", value: yearlyCost.toFixed(2), unit: "元" }
      ],
      explanation: `${actualPower}W空调，${efficiency}级能效，每天使用${hours}小时，${days}天总计用电${totalConsumption.toFixed(2)}度。${roomAdvice}`,
      tips: [
        "选择高能效等级的空调可以显著节省电费",
        "合理设置温度（夏季26°C，冬季20°C）可节能20%",
        "定期清洁空调滤网可提高制冷效率",
        "使用定时功能避免长时间运行",
        roomAdvice
      ]
    };
  },

  /**
   * 获取房间配置建议
   */
  getRoomAdvice(power, roomSize) {
    if (!roomSize) {
      return "建议根据房间面积选择合适功率的空调";
    }

    const size = parseFloat(roomSize);
    const recommendedPower = size * 150; // 每平米150W的经验值

    if (power < recommendedPower * 0.8) {
      return `房间${size}㎡建议使用${Math.ceil(recommendedPower/1000)}匹空调，当前功率可能不足`;
    } else if (power > recommendedPower * 1.3) {
      return `房间${size}㎡当前空调功率偏大，可能造成能源浪费`;
    } else {
      return `房间${size}㎡空调功率配置合理`;
    }
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('空调用电计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 电费${result.main.value}元`,
      path: `/calculators/lifestyle/air-conditioner-calculator/index`,
      imageUrl: '/images/share/air-conditioner-calculator.png'
    };
  }
});
