/**
 * 时间计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('时间计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('time-calculator', {
        refactorStatus: 'in-progress',
        notes: '时间计算器页面已创建'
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
        id: "time-calculator",
        name: "时间计算器",
        description: "时区转换、时间间隔、时间加减等时间相关计算",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "timezone", label: "时区转换" },
              { value: "interval", label: "时间间隔" },
              { value: "add_subtract", label: "时间加减" },
              { value: "format", label: "时间格式转换" },
              { value: "timestamp", label: "时间戳转换" }
            ]
          },
          {
            name: "sourceTime",
            label: "源时间",
            type: "datetime-local",
            required: true,
            placeholder: "请选择源时间",
            help: "要转换或计算的时间"
          },
          {
            name: "sourceTimezone",
            label: "源时区",
            type: "select",
            required: false,
            placeholder: "请选择源时区",
            options: [
              { value: "UTC+8", label: "北京时间 (UTC+8)" },
              { value: "UTC+0", label: "格林威治时间 (UTC+0)" },
              { value: "UTC-5", label: "纽约时间 (UTC-5)" },
              { value: "UTC-8", label: "洛杉矶时间 (UTC-8)" },
              { value: "UTC+9", label: "东京时间 (UTC+9)" },
              { value: "UTC+1", label: "伦敦时间 (UTC+1)" },
              { value: "UTC+3", label: "莫斯科时间 (UTC+3)" }
            ],
            default: "UTC+8"
          },
          {
            name: "targetTimezone",
            label: "目标时区",
            type: "select",
            required: false,
            placeholder: "请选择目标时区",
            options: [
              { value: "UTC+8", label: "北京时间 (UTC+8)" },
              { value: "UTC+0", label: "格林威治时间 (UTC+0)" },
              { value: "UTC-5", label: "纽约时间 (UTC-5)" },
              { value: "UTC-8", label: "洛杉矶时间 (UTC-8)" },
              { value: "UTC+9", label: "东京时间 (UTC+9)" },
              { value: "UTC+1", label: "伦敦时间 (UTC+1)" },
              { value: "UTC+3", label: "莫斯科时间 (UTC+3)" }
            ],
            default: "UTC+0"
          },
          {
            name: "endTime",
            label: "结束时间",
            type: "datetime-local",
            required: false,
            placeholder: "请选择结束时间",
            help: "时间间隔计算时的结束时间"
          },
          {
            name: "timeAmount",
            label: "时间数量",
            type: "number",
            required: false,
            placeholder: "请输入时间数量",
            min: -999999,
            max: 999999,
            help: "要增加或减少的时间数量"
          },
          {
            name: "timeUnit",
            label: "时间单位",
            type: "select",
            required: false,
            placeholder: "请选择时间单位",
            options: [
              { value: "seconds", label: "秒" },
              { value: "minutes", label: "分钟" },
              { value: "hours", label: "小时" },
              { value: "days", label: "天" },
              { value: "weeks", label: "周" },
              { value: "months", label: "月" },
              { value: "years", label: "年" }
            ],
            default: "hours"
          }
        ],
        defaultValues: {
          calculationType: "timezone",
          sourceTime: "",
          sourceTimezone: "UTC+8",
          targetTimezone: "UTC+0",
          endTime: "",
          timeAmount: "",
          timeUnit: "hours"
        },
        help: "本计算器支持时区转换、时间间隔计算、时间加减等功能"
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
      console.log('开始计算时间:', formData);
      const result = await this.calculateTime(formData);
      refactorTracker.updateCalculatorStatus('time-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '时间计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('time-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateTime(formData) {
    const { calculationType, sourceTime, sourceTimezone, targetTimezone, endTime, timeAmount, timeUnit } = formData;

    if (!sourceTime) {
      throw new Error('请选择源时间');
    }

    const sourceDate = new Date(sourceTime);

    switch (calculationType) {
      case 'timezone':
        return this.calculateTimezone(sourceDate, sourceTimezone, targetTimezone);
      case 'interval':
        if (!endTime) throw new Error('请选择结束时间');
        return this.calculateInterval(sourceDate, new Date(endTime));
      case 'add_subtract':
        if (!timeAmount && timeAmount !== 0) throw new Error('请输入时间数量');
        return this.calculateAddSubtract(sourceDate, parseInt(timeAmount), timeUnit);
      case 'format':
        return this.calculateFormat(sourceDate);
      case 'timestamp':
        return this.calculateTimestamp(sourceDate);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateTimezone(sourceDate, sourceTimezone, targetTimezone) {
    const sourceOffset = this.getTimezoneOffset(sourceTimezone);
    const targetOffset = this.getTimezoneOffset(targetTimezone);
    
    // 转换为UTC时间
    const utcTime = new Date(sourceDate.getTime() - sourceOffset * 60 * 60 * 1000);
    
    // 转换为目标时区时间
    const targetTime = new Date(utcTime.getTime() + targetOffset * 60 * 60 * 1000);

    return {
      main: { label: "目标时间", value: this.formatDateTime(targetTime), unit: "" },
      details: [
        { label: "源时间", value: this.formatDateTime(sourceDate) },
        { label: "源时区", value: sourceTimezone },
        { label: "目标时间", value: this.formatDateTime(targetTime) },
        { label: "目标时区", value: targetTimezone },
        { label: "时差", value: (targetOffset - sourceOffset).toString(), unit: "小时" },
        { label: "UTC时间", value: this.formatDateTime(utcTime) }
      ],
      explanation: `${sourceTimezone} ${this.formatDateTime(sourceDate)} 转换为 ${targetTimezone} 是 ${this.formatDateTime(targetTime)}。`,
      tips: [
        "时区转换基于UTC标准时间",
        "夏令时可能影响实际时差",
        "跨日期线时注意日期变化",
        `时差为${Math.abs(targetOffset - sourceOffset)}小时`
      ]
    };
  },

  calculateInterval(startDate, endDate) {
    const timeDiff = Math.abs(endDate.getTime() - startDate.getTime());
    
    const seconds = Math.floor(timeDiff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);

    const remainingHours = hours % 24;
    const remainingMinutes = minutes % 60;
    const remainingSeconds = seconds % 60;

    return {
      main: { label: "时间间隔", value: days.toString(), unit: "天" },
      details: [
        { label: "开始时间", value: this.formatDateTime(startDate) },
        { label: "结束时间", value: this.formatDateTime(endDate) },
        { label: "总秒数", value: seconds.toString(), unit: "秒" },
        { label: "总分钟数", value: minutes.toString(), unit: "分钟" },
        { label: "总小时数", value: hours.toString(), unit: "小时" },
        { label: "总天数", value: days.toString(), unit: "天" },
        { label: "总周数", value: weeks.toString(), unit: "周" },
        { label: "详细间隔", value: `${days}天${remainingHours}小时${remainingMinutes}分钟${remainingSeconds}秒` }
      ],
      explanation: `从 ${this.formatDateTime(startDate)} 到 ${this.formatDateTime(endDate)}，间隔 ${days} 天。`,
      tips: [
        "时间间隔计算精确到秒",
        "自动处理跨月跨年情况",
        "可用于计算工期、年龄等",
        days > 365 ? `超过一年，约${Math.floor(days/365)}年` : "不足一年"
      ]
    };
  },

  calculateAddSubtract(sourceDate, amount, unit) {
    const resultDate = new Date(sourceDate);
    
    switch (unit) {
      case 'seconds':
        resultDate.setSeconds(resultDate.getSeconds() + amount);
        break;
      case 'minutes':
        resultDate.setMinutes(resultDate.getMinutes() + amount);
        break;
      case 'hours':
        resultDate.setHours(resultDate.getHours() + amount);
        break;
      case 'days':
        resultDate.setDate(resultDate.getDate() + amount);
        break;
      case 'weeks':
        resultDate.setDate(resultDate.getDate() + amount * 7);
        break;
      case 'months':
        resultDate.setMonth(resultDate.getMonth() + amount);
        break;
      case 'years':
        resultDate.setFullYear(resultDate.getFullYear() + amount);
        break;
    }

    return {
      main: { label: "计算结果", value: this.formatDateTime(resultDate), unit: "" },
      details: [
        { label: "原始时间", value: this.formatDateTime(sourceDate) },
        { label: "操作", value: `${amount >= 0 ? '增加' : '减少'} ${Math.abs(amount)} ${this.getUnitName(unit)}` },
        { label: "结果时间", value: this.formatDateTime(resultDate) },
        { label: "星期", value: this.getWeekday(resultDate) },
        { label: "时间差", value: Math.abs(amount).toString(), unit: this.getUnitName(unit) }
      ],
      explanation: `${this.formatDateTime(sourceDate)} ${amount >= 0 ? '加上' : '减去'} ${Math.abs(amount)} ${this.getUnitName(unit)} = ${this.formatDateTime(resultDate)}`,
      tips: [
        "自动处理月末日期调整",
        "考虑闰年和大小月差异",
        "跨时区时注意夏令时影响",
        `结果是${this.getWeekday(resultDate)}`
      ]
    };
  },

  calculateFormat(sourceDate) {
    const formats = {
      'ISO': sourceDate.toISOString(),
      'UTC': sourceDate.toUTCString(),
      'Local': sourceDate.toLocaleString('zh-CN'),
      'Date': sourceDate.toLocaleDateString('zh-CN'),
      'Time': sourceDate.toLocaleTimeString('zh-CN'),
      'Timestamp': sourceDate.getTime().toString()
    };

    return {
      main: { label: "本地格式", value: formats.Local, unit: "" },
      details: Object.entries(formats).map(([format, value]) => ({
        label: format,
        value: value
      })),
      explanation: `时间的多种格式表示。`,
      tips: [
        "ISO格式是国际标准格式",
        "时间戳是毫秒级Unix时间",
        "本地格式根据系统设置显示",
        "UTC格式是世界标准时间"
      ]
    };
  },

  calculateTimestamp(sourceDate) {
    const timestamp = sourceDate.getTime();
    const timestampSeconds = Math.floor(timestamp / 1000);
    const utcDate = new Date(timestamp);

    return {
      main: { label: "时间戳", value: timestamp.toString(), unit: "毫秒" },
      details: [
        { label: "原始时间", value: this.formatDateTime(sourceDate) },
        { label: "毫秒时间戳", value: timestamp.toString() },
        { label: "秒时间戳", value: timestampSeconds.toString() },
        { label: "UTC时间", value: utcDate.toUTCString() },
        { label: "ISO格式", value: utcDate.toISOString() }
      ],
      explanation: `时间戳是从1970年1月1日00:00:00 UTC开始的毫秒数。`,
      tips: [
        "时间戳是绝对时间，不受时区影响",
        "毫秒时间戳用于JavaScript",
        "秒时间戳用于Unix系统",
        "时间戳便于时间计算和存储"
      ]
    };
  },

  getTimezoneOffset(timezone) {
    const offsets = {
      'UTC-12': -12, 'UTC-11': -11, 'UTC-10': -10, 'UTC-9': -9, 'UTC-8': -8,
      'UTC-7': -7, 'UTC-6': -6, 'UTC-5': -5, 'UTC-4': -4, 'UTC-3': -3,
      'UTC-2': -2, 'UTC-1': -1, 'UTC+0': 0, 'UTC+1': 1, 'UTC+2': 2,
      'UTC+3': 3, 'UTC+4': 4, 'UTC+5': 5, 'UTC+6': 6, 'UTC+7': 7,
      'UTC+8': 8, 'UTC+9': 9, 'UTC+10': 10, 'UTC+11': 11, 'UTC+12': 12
    };
    return offsets[timezone] || 0;
  },

  formatDateTime(date) {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  },

  getWeekday(date) {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return weekdays[date.getDay()];
  },

  getUnitName(unit) {
    const names = {
      seconds: '秒', minutes: '分钟', hours: '小时',
      days: '天', weeks: '周', months: '月', years: '年'
    };
    return names[unit] || unit;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('时间计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/time-calculator/index`,
      imageUrl: '/images/share/time-calculator.png'
    };
  }
});
