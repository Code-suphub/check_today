/**
 * 节假日计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('节假日计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('holiday-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '节假日计算器页面已创建，从主计算器文件拆分'
      // });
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
        id: "holiday-calculator",
        name: "节假日计算器",
        description: "查询中国法定节假日、调休安排和假期天数计算",
        fields: [
          {
            name: "year",
            label: "查询年份",
            type: "number",
            required: true,
            placeholder: "请输入年份",
            min: 2020,
            max: 2030,
            default: new Date().getFullYear()
          },
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "all_holidays", label: "全年节假日" },
              { value: "specific_holiday", label: "特定节假日" },
              { value: "working_days", label: "工作日计算" },
              { value: "vacation_planning", label: "假期规划" }
            ]
          },
          {
            name: "holidayType",
            label: "节假日类型",
            type: "select",
            required: false,
            placeholder: "请选择节假日",
            options: [
              { value: "spring_festival", label: "春节" },
              { value: "qingming", label: "清明节" },
              { value: "labor_day", label: "劳动节" },
              { value: "dragon_boat", label: "端午节" },
              { value: "mid_autumn", label: "中秋节" },
              { value: "national_day", label: "国庆节" },
              { value: "new_year", label: "元旦" }
            ]
          },
          {
            name: "startDate",
            label: "开始日期",
            type: "date",
            required: false,
            placeholder: "请选择开始日期",
            help: "工作日计算的开始日期"
          },
          {
            name: "endDate",
            label: "结束日期",
            type: "date",
            required: false,
            placeholder: "请选择结束日期",
            help: "工作日计算的结束日期"
          },
          {
            name: "includeWeekends",
            label: "包含周末",
            type: "switch",
            required: false,
            default: false,
            help: "计算时是否包含周末"
          },
          {
            name: "includeAdjustments",
            label: "包含调休",
            type: "switch",
            required: false,
            default: true,
            help: "是否显示调休安排"
          }
        ],
        defaultValues: {
          year: new Date().getFullYear().toString(),
          calculationType: "all_holidays",
          holidayType: "spring_festival",
          startDate: "",
          endDate: "",
          includeWeekends: false,
          includeAdjustments: true
        },
        help: "本工具可以查询中国法定节假日安排，计算工作日和假期天数"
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
      console.log('开始计算节假日:', formData);
      const result = await this.calculateHolidays(formData);
      //       // refactorTracker.updateCalculatorStatus('holiday-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '节假日计算功能已完成，从主计算器文件拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('holiday-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateHolidays(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'all_holidays':
        return this.calculateAllHolidays(formData);
      case 'specific_holiday':
        return this.calculateSpecificHoliday(formData);
      case 'working_days':
        return this.calculateWorkingDays(formData);
      case 'vacation_planning':
        return this.calculateVacationPlanning(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateAllHolidays(formData) {
    const { year, includeAdjustments } = formData;
    const yearNum = parseInt(year);
    
    // 获取该年的所有法定节假日
    const holidays = this.getHolidaysForYear(yearNum);
    
    // 计算总假期天数
    const totalHolidayDays = holidays.reduce((total, holiday) => total + holiday.days, 0);
    
    // 计算工作日
    const totalDaysInYear = this.isLeapYear(yearNum) ? 366 : 365;
    const weekends = this.countWeekendsInYear(yearNum);
    const workingDays = totalDaysInYear - weekends - totalHolidayDays;

    return {
      main: { label: "全年假期天数", value: totalHolidayDays.toString(), unit: "天" },
      details: [
        { label: "查询年份", value: yearNum.toString(), unit: "年" },
        { label: "法定节假日", value: holidays.length.toString(), unit: "个" },
        { label: "假期总天数", value: totalHolidayDays.toString(), unit: "天" },
        { label: "工作日天数", value: workingDays.toString(), unit: "天" },
        { label: "周末天数", value: weekends.toString(), unit: "天" },
        { label: "全年总天数", value: totalDaysInYear.toString(), unit: "天" }
      ],
      explanation: `${yearNum}年共有${holidays.length}个法定节假日，总计${totalHolidayDays}天假期。`,
      tips: [
        "法定节假日安排以国务院公布为准",
        "调休安排可能会有变化",
        "提前规划假期出行",
        "关注官方最新通知"
      ],
      holidays: holidays,
      yearSummary: {
        totalDays: totalDaysInYear,
        workingDays,
        weekends,
        holidayDays: totalHolidayDays
      }
    };
  },

  calculateSpecificHoliday(formData) {
    const { year, holidayType } = formData;
    const yearNum = parseInt(year);
    
    if (!holidayType) {
      throw new Error('请选择要查询的节假日');
    }
    
    const holiday = this.getSpecificHoliday(yearNum, holidayType);
    
    if (!holiday) {
      throw new Error('未找到指定的节假日信息');
    }

    // 计算距离该节假日的天数
    const today = new Date();
    const holidayDate = new Date(holiday.startDate);
    const daysUntil = Math.ceil((holidayDate - today) / (1000 * 60 * 60 * 24));

    return {
      main: { label: holiday.name, value: holiday.startDate, unit: "" },
      details: [
        { label: "节假日名称", value: holiday.name },
        { label: "开始日期", value: holiday.startDate },
        { label: "结束日期", value: holiday.endDate },
        { label: "假期天数", value: holiday.days.toString(), unit: "天" },
        { label: "距离天数", value: daysUntil > 0 ? daysUntil.toString() : "已过", unit: daysUntil > 0 ? "天" : "" },
        { label: "节假日类型", value: holiday.type },
        { label: "是否调休", value: holiday.hasAdjustment ? "是" : "否" }
      ],
      explanation: `${holiday.name}从${holiday.startDate}到${holiday.endDate}，共${holiday.days}天假期。`,
      tips: [
        holiday.tips,
        "提前安排出行计划",
        "注意交通拥堵",
        "关注天气变化"
      ],
      holidayInfo: holiday
    };
  },

  calculateWorkingDays(formData) {
    const { startDate, endDate, includeWeekends } = formData;
    
    if (!startDate || !endDate) {
      throw new Error('请选择开始和结束日期');
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (end <= start) {
      throw new Error('结束日期必须晚于开始日期');
    }

    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const weekends = includeWeekends ? 0 : this.countWeekendsBetween(start, end);
    const holidays = this.countHolidaysBetween(start, end);
    const workingDays = totalDays - weekends - holidays;

    return {
      main: { label: "工作日天数", value: workingDays.toString(), unit: "天" },
      details: [
        { label: "开始日期", value: startDate },
        { label: "结束日期", value: endDate },
        { label: "总天数", value: totalDays.toString(), unit: "天" },
        { label: "工作日", value: workingDays.toString(), unit: "天" },
        { label: "周末天数", value: weekends.toString(), unit: "天" },
        { label: "节假日", value: holidays.toString(), unit: "天" },
        { label: "包含周末", value: includeWeekends ? "是" : "否" }
      ],
      explanation: `从${startDate}到${endDate}，共${totalDays}天，其中工作日${workingDays}天。`,
      tips: [
        "工作日计算已排除法定节假日",
        "可用于项目工期计算",
        "注意调休安排的影响",
        "建议预留缓冲时间"
      ]
    };
  },

  calculateVacationPlanning(formData) {
    const { year } = formData;
    const yearNum = parseInt(year);
    
    const holidays = this.getHolidaysForYear(yearNum);
    const vacationTips = this.generateVacationTips(holidays);
    
    // 找出最佳拼假方案
    const bestVacationPlans = this.findBestVacationPlans(holidays);

    return {
      main: { label: "最长连假", value: bestVacationPlans[0]?.totalDays.toString() || "0", unit: "天" },
      details: [
        { label: "查询年份", value: yearNum.toString(), unit: "年" },
        { label: "可拼假期数", value: bestVacationPlans.length.toString(), unit: "个" },
        { label: "最长连假", value: bestVacationPlans[0]?.totalDays.toString() || "0", unit: "天" },
        { label: "最少请假", value: bestVacationPlans[0]?.leaveDays.toString() || "0", unit: "天" }
      ],
      explanation: `${yearNum}年有${bestVacationPlans.length}个拼假机会，最长可连休${bestVacationPlans[0]?.totalDays || 0}天。`,
      tips: vacationTips,
      vacationPlans: bestVacationPlans,
      holidays: holidays
    };
  },

  // 辅助方法
  getHolidaysForYear(year) {
    // 简化的节假日数据，实际应从配置文件或API获取
    const holidays = [
      {
        name: "元旦",
        type: "法定节假日",
        startDate: `${year}-01-01`,
        endDate: `${year}-01-01`,
        days: 1,
        hasAdjustment: false,
        tips: "新年第一天，适合短途出行"
      },
      {
        name: "春节",
        type: "法定节假日",
        startDate: `${year}-02-10`,
        endDate: `${year}-02-16`,
        days: 7,
        hasAdjustment: true,
        tips: "传统佳节，家庭团聚时光"
      },
      {
        name: "清明节",
        type: "法定节假日",
        startDate: `${year}-04-05`,
        endDate: `${year}-04-05`,
        days: 1,
        hasAdjustment: false,
        tips: "踏青祭祖的传统节日"
      },
      {
        name: "劳动节",
        type: "法定节假日",
        startDate: `${year}-05-01`,
        endDate: `${year}-05-03`,
        days: 3,
        hasAdjustment: true,
        tips: "春季出游的好时机"
      },
      {
        name: "端午节",
        type: "法定节假日",
        startDate: `${year}-06-22`,
        endDate: `${year}-06-22`,
        days: 1,
        hasAdjustment: false,
        tips: "传统节日，注意天气变化"
      },
      {
        name: "中秋节",
        type: "法定节假日",
        startDate: `${year}-09-29`,
        endDate: `${year}-09-29`,
        days: 1,
        hasAdjustment: false,
        tips: "赏月团圆的美好时光"
      },
      {
        name: "国庆节",
        type: "法定节假日",
        startDate: `${year}-10-01`,
        endDate: `${year}-10-07`,
        days: 7,
        hasAdjustment: true,
        tips: "黄金周，出行需提前规划"
      }
    ];

    return holidays;
  },

  getSpecificHoliday(year, holidayType) {
    const holidays = this.getHolidaysForYear(year);
    const holidayMap = {
      new_year: "元旦",
      spring_festival: "春节",
      qingming: "清明节",
      labor_day: "劳动节",
      dragon_boat: "端午节",
      mid_autumn: "中秋节",
      national_day: "国庆节"
    };
    
    const holidayName = holidayMap[holidayType];
    return holidays.find(h => h.name === holidayName);
  },

  isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  },

  countWeekendsInYear(year) {
    let weekends = 0;
    const date = new Date(year, 0, 1);
    
    while (date.getFullYear() === year) {
      if (date.getDay() === 0 || date.getDay() === 6) {
        weekends++;
      }
      date.setDate(date.getDate() + 1);
    }
    
    return weekends;
  },

  countWeekendsBetween(start, end) {
    let weekends = 0;
    const date = new Date(start);
    
    while (date <= end) {
      if (date.getDay() === 0 || date.getDay() === 6) {
        weekends++;
      }
      date.setDate(date.getDate() + 1);
    }
    
    return weekends;
  },

  countHolidaysBetween(start, end) {
    const year = start.getFullYear();
    const holidays = this.getHolidaysForYear(year);
    let holidayDays = 0;
    
    holidays.forEach(holiday => {
      const holidayStart = new Date(holiday.startDate);
      const holidayEnd = new Date(holiday.endDate);
      
      // 计算重叠的天数
      const overlapStart = new Date(Math.max(start, holidayStart));
      const overlapEnd = new Date(Math.min(end, holidayEnd));
      
      if (overlapStart <= overlapEnd) {
        holidayDays += Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24)) + 1;
      }
    });
    
    return holidayDays;
  },

  generateVacationTips(holidays) {
    return [
      "合理安排年假，避开出行高峰",
      "提前预订机票酒店享受优惠",
      "关注天气预报，准备合适衣物",
      "错峰出行，享受更好的旅游体验"
    ];
  },

  findBestVacationPlans(holidays) {
    // 简化的拼假方案计算
    const plans = [];
    
    holidays.forEach(holiday => {
      if (holiday.days >= 3) {
        plans.push({
          holiday: holiday.name,
          originalDays: holiday.days,
          leaveDays: 2,
          totalDays: holiday.days + 2,
          suggestion: `在${holiday.name}前后请假2天，可连休${holiday.days + 2}天`
        });
      }
    });
    
    return plans.sort((a, b) => b.totalDays - a.totalDays);
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('节假日计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/holiday-calculator/index`,
      imageUrl: '/images/share/holiday-calculator.png'
    };
  }
});
