/**
 * 停车费计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('停车费计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('parking-calculator', {
        refactorStatus: 'in-progress',
        notes: '停车费计算器页面已创建'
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
        id: "parking-calculator",
        name: "停车费计算器",
        description: "计算各种停车场的停车费用，支持多种计费模式",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "hourly", label: "按小时计费" },
              { value: "daily", label: "按天计费" },
              { value: "monthly", label: "包月计费" },
              { value: "tiered", label: "阶梯计费" },
              { value: "free_period", label: "免费时段计费" }
            ]
          },
          {
            name: "parkingType",
            label: "停车场类型",
            type: "select",
            required: true,
            placeholder: "请选择停车场类型",
            options: [
              { value: "mall", label: "商场停车场" },
              { value: "office", label: "写字楼停车场" },
              { value: "hospital", label: "医院停车场" },
              { value: "airport", label: "机场停车场" },
              { value: "street", label: "路边停车位" },
              { value: "residential", label: "住宅停车场" },
              { value: "scenic", label: "景区停车场" }
            ]
          },
          {
            name: "startTime",
            label: "开始时间",
            type: "datetime",
            required: true,
            placeholder: "请选择开始停车时间",
            help: "停车开始的时间"
          },
          {
            name: "endTime",
            label: "结束时间",
            type: "datetime",
            required: true,
            placeholder: "请选择结束停车时间",
            help: "停车结束的时间"
          },
          {
            name: "hourlyRate",
            label: "小时费率",
            type: "number",
            required: false,
            placeholder: "请输入每小时费用",
            min: 0,
            max: 100,
            step: 0.5,
            unit: "元/小时",
            help: "每小时的停车费用"
          },
          {
            name: "dailyRate",
            label: "日费率",
            type: "number",
            required: false,
            placeholder: "请输入每天费用",
            min: 0,
            max: 500,
            step: 1,
            unit: "元/天",
            help: "每天的停车费用"
          },
          {
            name: "monthlyRate",
            label: "月费率",
            type: "number",
            required: false,
            placeholder: "请输入每月费用",
            min: 0,
            max: 2000,
            step: 10,
            unit: "元/月",
            help: "包月停车费用"
          },
          {
            name: "freeMinutes",
            label: "免费时长",
            type: "number",
            required: false,
            placeholder: "请输入免费停车时长",
            min: 0,
            max: 480,
            step: 15,
            unit: "分钟",
            default: 30,
            help: "免费停车的时长"
          },
          {
            name: "maxDailyFee",
            label: "日封顶费用",
            type: "number",
            required: false,
            placeholder: "请输入日最高费用",
            min: 0,
            max: 200,
            step: 5,
            unit: "元",
            help: "单日最高停车费用"
          },
          {
            name: "nightRate",
            label: "夜间费率",
            type: "number",
            required: false,
            placeholder: "请输入夜间费率",
            min: 0,
            max: 50,
            step: 0.5,
            unit: "元/小时",
            help: "夜间时段的费率"
          },
          {
            name: "weekendMultiplier",
            label: "周末倍率",
            type: "number",
            required: false,
            placeholder: "请输入周末倍率",
            min: 0.5,
            max: 3,
            step: 0.1,
            default: 1,
            help: "周末费率倍数"
          },
          {
            name: "vehicleType",
            label: "车辆类型",
            type: "select",
            required: false,
            placeholder: "请选择车辆类型",
            options: [
              { value: "car", label: "小型车" },
              { value: "suv", label: "SUV/MPV" },
              { value: "truck", label: "货车" },
              { value: "motorcycle", label: "摩托车" },
              { value: "electric", label: "电动车" }
            ],
            default: "car"
          },
          {
            name: "memberDiscount",
            label: "会员折扣",
            type: "number",
            required: false,
            placeholder: "请输入会员折扣",
            min: 0.1,
            max: 1,
            step: 0.05,
            default: 1,
            help: "会员折扣比例（1为无折扣）"
          }
        ],
        defaultValues: {
          calculationType: "hourly",
          parkingType: "mall",
          startTime: "",
          endTime: "",
          hourlyRate: "",
          dailyRate: "",
          monthlyRate: "",
          freeMinutes: "30",
          maxDailyFee: "",
          nightRate: "",
          weekendMultiplier: "1",
          vehicleType: "car",
          memberDiscount: "1"
        },
        help: "本工具可以计算各种停车场的费用，支持多种计费模式"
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
      console.log('开始计算停车费:', formData);
      const result = await this.calculateParkingFee(formData);
      refactorTracker.updateCalculatorStatus('parking-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '停车费计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('parking-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateParkingFee(formData) {
    const { startTime, endTime } = formData;
    
    if (!startTime || !endTime) {
      throw new Error('请选择开始和结束时间');
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    
    if (end <= start) {
      throw new Error('结束时间必须晚于开始时间');
    }

    const duration = this.calculateDuration(start, end);
    const parkingDetails = this.analyzeParkingPeriod(start, end);
    
    const { calculationType } = formData;
    let feeCalculation;

    switch (calculationType) {
      case 'hourly':
        feeCalculation = this.calculateHourlyFee(formData, duration, parkingDetails);
        break;
      case 'daily':
        feeCalculation = this.calculateDailyFee(formData, duration, parkingDetails);
        break;
      case 'monthly':
        feeCalculation = this.calculateMonthlyFee(formData, duration);
        break;
      case 'tiered':
        feeCalculation = this.calculateTieredFee(formData, duration, parkingDetails);
        break;
      case 'free_period':
        feeCalculation = this.calculateFreePeriodFee(formData, duration, parkingDetails);
        break;
      default:
        throw new Error('不支持的计费类型');
    }

    return {
      main: { label: "停车费用", value: feeCalculation.totalFee.toFixed(2), unit: "元" },
      details: [
        { label: "停车时长", value: duration.display },
        { label: "计费类型", value: this.getCalculationTypeName(calculationType) },
        { label: "停车场类型", value: this.getParkingTypeName(formData.parkingType) },
        { label: "基础费用", value: feeCalculation.baseFee.toFixed(2), unit: "元" },
        { label: "附加费用", value: feeCalculation.additionalFee.toFixed(2), unit: "元" },
        { label: "折扣金额", value: feeCalculation.discount.toFixed(2), unit: "元" },
        { label: "最终费用", value: feeCalculation.totalFee.toFixed(2), unit: "元" },
        { label: "平均时费", value: (feeCalculation.totalFee / duration.hours).toFixed(2), unit: "元/小时" }
      ],
      explanation: `停车${duration.display}，总费用${feeCalculation.totalFee.toFixed(2)}元。`,
      tips: [
        feeCalculation.tips,
        "提前了解停车场收费标准",
        "合理规划停车时间",
        "考虑包月或会员优惠"
      ],
      breakdown: feeCalculation.breakdown
    };
  },

  calculateDuration(start, end) {
    const diffMs = end.getTime() - start.getTime();
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;

    let display = '';
    if (days > 0) {
      display += `${days}天`;
    }
    if (remainingHours > 0) {
      display += `${remainingHours}小时`;
    }
    if (minutes > 0) {
      display += `${minutes}分钟`;
    }
    if (display === '') {
      display = '不足1分钟';
    }

    return {
      totalMinutes,
      hours: Math.ceil(totalMinutes / 60), // 向上取整小时
      days,
      display
    };
  },

  analyzeParkingPeriod(start, end) {
    const analysis = {
      hasWeekend: false,
      hasNight: false,
      weekdayHours: 0,
      weekendHours: 0,
      dayHours: 0,
      nightHours: 0
    };

    let current = new Date(start);
    while (current < end) {
      const nextHour = new Date(current.getTime() + 60 * 60 * 1000);
      const endTime = nextHour > end ? end : nextHour;
      const hourDuration = (endTime - current) / (1000 * 60 * 60);

      const isWeekend = current.getDay() === 0 || current.getDay() === 6;
      const hour = current.getHours();
      const isNight = hour < 6 || hour >= 22;

      if (isWeekend) {
        analysis.hasWeekend = true;
        analysis.weekendHours += hourDuration;
      } else {
        analysis.weekdayHours += hourDuration;
      }

      if (isNight) {
        analysis.hasNight = true;
        analysis.nightHours += hourDuration;
      } else {
        analysis.dayHours += hourDuration;
      }

      current = nextHour;
    }

    return analysis;
  },

  calculateHourlyFee(formData, duration, parkingDetails) {
    const { hourlyRate, freeMinutes, maxDailyFee, weekendMultiplier, memberDiscount, vehicleType } = formData;
    
    if (!hourlyRate) {
      throw new Error('请输入小时费率');
    }

    const rate = parseFloat(hourlyRate);
    const freeTime = parseInt(freeMinutes) || 0;
    const maxDaily = maxDailyFee ? parseFloat(maxDailyFee) : null;
    const weekendRate = parseFloat(weekendMultiplier);
    const discount = parseFloat(memberDiscount);

    // 扣除免费时间
    const chargeableMinutes = Math.max(0, duration.totalMinutes - freeTime);
    const chargeableHours = Math.ceil(chargeableMinutes / 60);

    let baseFee = 0;
    let breakdown = [];

    if (chargeableHours > 0) {
      // 工作日费用
      if (parkingDetails.weekdayHours > 0) {
        const weekdayFee = Math.ceil(parkingDetails.weekdayHours) * rate;
        baseFee += weekdayFee;
        breakdown.push(`工作日: ${Math.ceil(parkingDetails.weekdayHours)}小时 × ${rate}元 = ${weekdayFee.toFixed(2)}元`);
      }

      // 周末费用
      if (parkingDetails.weekendHours > 0) {
        const weekendFee = Math.ceil(parkingDetails.weekendHours) * rate * weekendRate;
        baseFee += weekendFee;
        breakdown.push(`周末: ${Math.ceil(parkingDetails.weekendHours)}小时 × ${rate}元 × ${weekendRate} = ${weekendFee.toFixed(2)}元`);
      }
    }

    // 应用日封顶
    if (maxDaily && duration.days > 0) {
      const dailyCap = maxDaily * Math.ceil(duration.hours / 24);
      if (baseFee > dailyCap) {
        baseFee = dailyCap;
        breakdown.push(`日封顶: ${dailyCap.toFixed(2)}元`);
      }
    }

    // 车型调整
    const vehicleMultiplier = this.getVehicleMultiplier(vehicleType);
    const vehicleAdjustment = baseFee * (vehicleMultiplier - 1);

    // 会员折扣
    const discountAmount = baseFee * (1 - discount);
    const totalFee = (baseFee + vehicleAdjustment) * discount;

    return {
      baseFee,
      additionalFee: vehicleAdjustment,
      discount: discountAmount,
      totalFee,
      breakdown,
      tips: freeTime > 0 ? `已扣除${freeTime}分钟免费时间` : '按小时计费'
    };
  },

  calculateDailyFee(formData, duration) {
    const { dailyRate, memberDiscount, vehicleType } = formData;
    
    if (!dailyRate) {
      throw new Error('请输入日费率');
    }

    const rate = parseFloat(dailyRate);
    const discount = parseFloat(memberDiscount);
    const days = Math.ceil(duration.hours / 24);

    const baseFee = days * rate;
    const vehicleMultiplier = this.getVehicleMultiplier(vehicleType);
    const vehicleAdjustment = baseFee * (vehicleMultiplier - 1);
    const discountAmount = baseFee * (1 - discount);
    const totalFee = (baseFee + vehicleAdjustment) * discount;

    const breakdown = [
      `停车天数: ${days}天`,
      `日费率: ${rate}元/天`,
      `基础费用: ${days} × ${rate} = ${baseFee.toFixed(2)}元`
    ];

    return {
      baseFee,
      additionalFee: vehicleAdjustment,
      discount: discountAmount,
      totalFee,
      breakdown,
      tips: '按天计费，不足一天按一天计算'
    };
  },

  calculateMonthlyFee(formData, duration) {
    const { monthlyRate, memberDiscount } = formData;
    
    if (!monthlyRate) {
      throw new Error('请输入月费率');
    }

    const rate = parseFloat(monthlyRate);
    const discount = parseFloat(memberDiscount);
    const days = Math.ceil(duration.hours / 24);
    const dailyRate = rate / 30; // 按30天计算日均费用

    const baseFee = days * dailyRate;
    const discountAmount = baseFee * (1 - discount);
    const totalFee = baseFee * discount;

    const breakdown = [
      `包月费率: ${rate}元/月`,
      `日均费率: ${dailyRate.toFixed(2)}元/天`,
      `停车天数: ${days}天`,
      `费用: ${days} × ${dailyRate.toFixed(2)} = ${baseFee.toFixed(2)}元`
    ];

    return {
      baseFee,
      additionalFee: 0,
      discount: discountAmount,
      totalFee,
      breakdown,
      tips: '包月计费更优惠，适合长期停车'
    };
  },

  calculateTieredFee(formData, duration, parkingDetails) {
    const { vehicleType, memberDiscount } = formData;
    
    // 阶梯计费标准（示例）
    const tiers = [
      { hours: 2, rate: 5 },    // 前2小时每小时5元
      { hours: 4, rate: 8 },    // 3-6小时每小时8元
      { hours: 12, rate: 10 },  // 7-18小时每小时10元
      { hours: Infinity, rate: 12 } // 18小时以上每小时12元
    ];

    let baseFee = 0;
    let remainingHours = duration.hours;
    let breakdown = [];
    let currentHour = 0;

    for (let tier of tiers) {
      if (remainingHours <= 0) break;
      
      const tierHours = Math.min(remainingHours, tier.hours - currentHour);
      const tierFee = tierHours * tier.rate;
      baseFee += tierFee;
      
      breakdown.push(`第${currentHour + 1}-${currentHour + tierHours}小时: ${tierHours}小时 × ${tier.rate}元 = ${tierFee.toFixed(2)}元`);
      
      remainingHours -= tierHours;
      currentHour += tierHours;
    }

    const vehicleMultiplier = this.getVehicleMultiplier(vehicleType);
    const vehicleAdjustment = baseFee * (vehicleMultiplier - 1);
    const discount = parseFloat(memberDiscount);
    const discountAmount = baseFee * (1 - discount);
    const totalFee = (baseFee + vehicleAdjustment) * discount;

    return {
      baseFee,
      additionalFee: vehicleAdjustment,
      discount: discountAmount,
      totalFee,
      breakdown,
      tips: '阶梯计费，停车时间越长单价越高'
    };
  },

  calculateFreePeriodFee(formData, duration, parkingDetails) {
    const { hourlyRate, freeMinutes, memberDiscount, vehicleType } = formData;
    
    if (!hourlyRate) {
      throw new Error('请输入小时费率');
    }

    const rate = parseFloat(hourlyRate);
    const freeTime = parseInt(freeMinutes) || 0;
    const discount = parseFloat(memberDiscount);

    // 如果在免费时段内
    if (duration.totalMinutes <= freeTime) {
      return {
        baseFee: 0,
        additionalFee: 0,
        discount: 0,
        totalFee: 0,
        breakdown: [`停车时长${duration.display}，在${freeTime}分钟免费时段内`],
        tips: '恭喜！您的停车在免费时段内'
      };
    }

    // 超出免费时段
    const chargeableMinutes = duration.totalMinutes - freeTime;
    const chargeableHours = Math.ceil(chargeableMinutes / 60);
    
    const baseFee = chargeableHours * rate;
    const vehicleMultiplier = this.getVehicleMultiplier(vehicleType);
    const vehicleAdjustment = baseFee * (vehicleMultiplier - 1);
    const discountAmount = baseFee * (1 - discount);
    const totalFee = (baseFee + vehicleAdjustment) * discount;

    const breakdown = [
      `免费时长: ${freeTime}分钟`,
      `超出时长: ${chargeableMinutes}分钟`,
      `计费时长: ${chargeableHours}小时`,
      `费用: ${chargeableHours} × ${rate}元 = ${baseFee.toFixed(2)}元`
    ];

    return {
      baseFee,
      additionalFee: vehicleAdjustment,
      discount: discountAmount,
      totalFee,
      breakdown,
      tips: `已享受${freeTime}分钟免费停车`
    };
  },

  // 辅助方法
  getCalculationTypeName(type) {
    const names = {
      hourly: '按小时计费',
      daily: '按天计费',
      monthly: '包月计费',
      tiered: '阶梯计费',
      free_period: '免费时段计费'
    };
    return names[type] || type;
  },

  getParkingTypeName(type) {
    const names = {
      mall: '商场停车场',
      office: '写字楼停车场',
      hospital: '医院停车场',
      airport: '机场停车场',
      street: '路边停车位',
      residential: '住宅停车场',
      scenic: '景区停车场'
    };
    return names[type] || type;
  },

  getVehicleMultiplier(type) {
    const multipliers = {
      car: 1.0,
      suv: 1.2,
      truck: 1.5,
      motorcycle: 0.5,
      electric: 0.8
    };
    return multipliers[type] || 1.0;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('停车费计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/parking-calculator/index`,
      imageUrl: '/images/share/parking-calculator.png'
    };
  }
});
