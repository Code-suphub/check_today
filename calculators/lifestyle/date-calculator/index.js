/**
 * 日期计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('日期计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('date-calculator', {
        refactorStatus: 'in-progress',
        notes: '日期计算器页面已创建'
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
        id: "date-calculator",
        name: "日期计算器",
        description: "计算日期间隔、工作日、节假日等日期相关计算",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "interval", label: "日期间隔计算" },
              { value: "add_days", label: "日期加减计算" },
              { value: "workdays", label: "工作日计算" },
              { value: "age", label: "年龄计算" },
              { value: "zodiac", label: "生肖星座查询" }
            ]
          },
          {
            name: "startDate",
            label: "开始日期",
            type: "date",
            required: true,
            placeholder: "请选择开始日期",
            help: "计算的起始日期"
          },
          {
            name: "endDate",
            label: "结束日期",
            type: "date",
            required: false,
            placeholder: "请选择结束日期",
            help: "计算的结束日期（日期间隔、工作日计算时需要）"
          },
          {
            name: "daysToAdd",
            label: "增减天数",
            type: "number",
            required: false,
            placeholder: "请输入天数",
            min: -36500,
            max: 36500,
            help: "要增加或减少的天数（正数为增加，负数为减少）"
          },
          {
            name: "includeWeekends",
            label: "包含周末",
            type: "switch",
            required: false,
            default: false,
            help: "工作日计算时是否包含周末"
          },
          {
            name: "includeHolidays",
            label: "包含节假日",
            type: "switch",
            required: false,
            default: false,
            help: "工作日计算时是否包含法定节假日"
          },
          {
            name: "timeFormat",
            label: "时间格式",
            type: "select",
            required: false,
            placeholder: "请选择时间格式",
            options: [
              { value: "days", label: "仅显示天数" },
              { value: "detailed", label: "年月日详细" },
              { value: "weeks", label: "周和天" },
              { value: "all", label: "全部格式" }
            ],
            default: "detailed"
          }
        ],
        defaultValues: {
          calculationType: "interval",
          startDate: "",
          endDate: "",
          daysToAdd: "",
          includeWeekends: false,
          includeHolidays: false,
          timeFormat: "detailed"
        },
        help: "本计算器支持多种日期计算，包括日期间隔、工作日计算、年龄计算等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算日期
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算日期:', formData);
      
      const result = await this.calculateDate(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('date-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '日期计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('date-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 日期计算逻辑
   */
  async calculateDate(formData) {
    const {
      calculationType,
      startDate,
      endDate,
      daysToAdd,
      includeWeekends = false,
      includeHolidays = false,
      timeFormat = 'detailed'
    } = formData;

    // 输入验证
    if (!startDate) {
      throw new Error('请选择开始日期');
    }

    const start = new Date(startDate);
    
    if (isNaN(start.getTime())) {
      throw new Error('开始日期格式不正确');
    }

    let result;

    switch (calculationType) {
      case 'interval':
        if (!endDate) {
          throw new Error('请选择结束日期');
        }
        result = this.calculateInterval(start, new Date(endDate), timeFormat);
        break;
      case 'add_days':
        if (!daysToAdd && daysToAdd !== 0) {
          throw new Error('请输入要增减的天数');
        }
        result = this.calculateAddDays(start, parseInt(daysToAdd));
        break;
      case 'workdays':
        if (!endDate) {
          throw new Error('请选择结束日期');
        }
        result = this.calculateWorkdays(start, new Date(endDate), includeWeekends, includeHolidays);
        break;
      case 'age':
        result = this.calculateAge(start);
        break;
      case 'zodiac':
        result = this.calculateZodiac(start);
        break;
      default:
        throw new Error('不支持的计算类型');
    }

    return result;
  },

  /**
   * 计算日期间隔
   */
  calculateInterval(startDate, endDate, format) {
    const timeDiff = Math.abs(endDate.getTime() - startDate.getTime());
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    const years = Math.floor(daysDiff / 365);
    const months = Math.floor((daysDiff % 365) / 30);
    const days = daysDiff % 30;
    const weeks = Math.floor(daysDiff / 7);
    const remainingDays = daysDiff % 7;

    let mainValue, mainUnit;
    const details = [];

    switch (format) {
      case 'days':
        mainValue = daysDiff.toString();
        mainUnit = '天';
        break;
      case 'weeks':
        mainValue = `${weeks}周${remainingDays}天`;
        mainUnit = '';
        break;
      case 'detailed':
        mainValue = `${years}年${months}月${days}天`;
        mainUnit = '';
        break;
      default:
        mainValue = daysDiff.toString();
        mainUnit = '天';
    }

    details.push(
      { label: '开始日期', value: this.formatDate(startDate) },
      { label: '结束日期', value: this.formatDate(endDate) },
      { label: '总天数', value: daysDiff.toString(), unit: '天' },
      { label: '总周数', value: weeks.toString(), unit: '周' },
      { label: '年月日', value: `${years}年${months}月${days}天` },
      { label: '总小时', value: Math.floor(timeDiff / (1000 * 3600)).toString(), unit: '小时' }
    );

    return {
      main: {
        label: '日期间隔',
        value: mainValue,
        unit: mainUnit
      },
      details,
      explanation: `从${this.formatDate(startDate)}到${this.formatDate(endDate)}，共${daysDiff}天。`,
      tips: [
        '日期间隔计算包含起始日期',
        '闰年会影响年份计算的准确性',
        '月份按30天计算，实际可能有差异',
        daysDiff > 365 ? '超过一年的间隔建议关注闰年影响' : '短期间隔计算较为精确'
      ]
    };
  },

  /**
   * 计算日期加减
   */
  calculateAddDays(startDate, days) {
    const resultDate = new Date(startDate);
    resultDate.setDate(resultDate.getDate() + days);

    const details = [
      { label: '原始日期', value: this.formatDate(startDate) },
      { label: '增减天数', value: days.toString(), unit: '天' },
      { label: '结果日期', value: this.formatDate(resultDate) },
      { label: '星期', value: this.getWeekday(resultDate) },
      { label: '操作类型', value: days >= 0 ? '增加' : '减少' }
    ];

    return {
      main: {
        label: '计算结果',
        value: this.formatDate(resultDate),
        unit: ''
      },
      details,
      explanation: `${this.formatDate(startDate)} ${days >= 0 ? '加上' : '减去'} ${Math.abs(days)}天 = ${this.formatDate(resultDate)}`,
      tips: [
        '日期加减会自动处理月份和年份的进位',
        '结果日期会显示对应的星期',
        '支持负数天数进行日期减法',
        '计算结果考虑了闰年和大小月的差异'
      ]
    };
  },

  /**
   * 计算工作日
   */
  calculateWorkdays(startDate, endDate, includeWeekends, includeHolidays) {
    let current = new Date(startDate);
    const end = new Date(endDate);
    let workdays = 0;
    let totalDays = 0;
    let weekends = 0;
    let holidays = 0;

    while (current <= end) {
      totalDays++;
      const dayOfWeek = current.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isHoliday = this.isHoliday(current);

      if (isWeekend) {
        weekends++;
        if (includeWeekends) {
          workdays++;
        }
      } else if (isHoliday) {
        holidays++;
        if (includeHolidays) {
          workdays++;
        }
      } else {
        workdays++;
      }

      current.setDate(current.getDate() + 1);
    }

    const details = [
      { label: '开始日期', value: this.formatDate(startDate) },
      { label: '结束日期', value: this.formatDate(endDate) },
      { label: '总天数', value: totalDays.toString(), unit: '天' },
      { label: '工作日', value: workdays.toString(), unit: '天' },
      { label: '周末天数', value: weekends.toString(), unit: '天' },
      { label: '节假日', value: holidays.toString(), unit: '天' },
      { label: '包含周末', value: includeWeekends ? '是' : '否' },
      { label: '包含节假日', value: includeHolidays ? '是' : '否' }
    ];

    return {
      main: {
        label: '工作日天数',
        value: workdays.toString(),
        unit: '天'
      },
      details,
      explanation: `从${this.formatDate(startDate)}到${this.formatDate(endDate)}，共${workdays}个工作日。`,
      tips: [
        '工作日计算默认排除周末和节假日',
        '可选择是否包含周末和节假日',
        '节假日数据基于常见法定节假日',
        '实际工作日可能因调休而有所不同'
      ]
    };
  },

  /**
   * 计算年龄
   */
  calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    const nextBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday < today) {
      nextBirthday.setFullYear(today.getFullYear() + 1);
    }

    const daysToNextBirthday = Math.ceil((nextBirthday.getTime() - today.getTime()) / (1000 * 3600 * 24));
    const totalDays = Math.floor((today.getTime() - birth.getTime()) / (1000 * 3600 * 24));

    const details = [
      { label: '出生日期', value: this.formatDate(birth) },
      { label: '当前日期', value: this.formatDate(today) },
      { label: '周岁年龄', value: age.toString(), unit: '岁' },
      { label: '总天数', value: totalDays.toString(), unit: '天' },
      { label: '距下次生日', value: daysToNextBirthday.toString(), unit: '天' },
      { label: '下次生日', value: this.formatDate(nextBirthday) }
    ];

    return {
      main: {
        label: '当前年龄',
        value: age.toString(),
        unit: '岁'
      },
      details,
      explanation: `出生于${this.formatDate(birth)}，当前年龄${age}岁，已生活${totalDays}天。`,
      tips: [
        '年龄按周岁计算',
        '总天数包含出生当天',
        '下次生日倒计时每天更新',
        age >= 18 ? '已成年' : `还有${18 - age}年成年`
      ]
    };
  },

  /**
   * 计算生肖星座
   */
  calculateZodiac(birthDate) {
    const birth = new Date(birthDate);
    const year = birth.getFullYear();
    const month = birth.getMonth() + 1;
    const day = birth.getDate();

    // 生肖计算
    const zodiacAnimals = ['猴', '鸡', '狗', '猪', '鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊'];
    const zodiac = zodiacAnimals[year % 12];

    // 星座计算
    const constellation = this.getConstellation(month, day);

    const details = [
      { label: '出生日期', value: this.formatDate(birth) },
      { label: '出生年份', value: year.toString(), unit: '年' },
      { label: '生肖', value: zodiac },
      { label: '星座', value: constellation.name },
      { label: '星座日期', value: constellation.dateRange },
      { label: '星座特点', value: constellation.trait }
    ];

    return {
      main: {
        label: '生肖',
        value: zodiac,
        unit: ''
      },
      details,
      explanation: `${year}年出生，生肖${zodiac}，星座${constellation.name}。`,
      tips: [
        '生肖按农历年份计算，此处按公历简化',
        '星座按出生日期的太阳星座计算',
        '实际生肖应以农历春节为界',
        `${constellation.name}的性格特点：${constellation.trait}`
      ]
    };
  },

  /**
   * 获取星座信息
   */
  getConstellation(month, day) {
    const constellations = [
      { name: '水瓶座', start: [1, 20], end: [2, 18], trait: '独立创新' },
      { name: '双鱼座', start: [2, 19], end: [3, 20], trait: '浪漫感性' },
      { name: '白羊座', start: [3, 21], end: [4, 19], trait: '热情冲动' },
      { name: '金牛座', start: [4, 20], end: [5, 20], trait: '稳重务实' },
      { name: '双子座', start: [5, 21], end: [6, 21], trait: '机智多变' },
      { name: '巨蟹座', start: [6, 22], end: [7, 22], trait: '温柔体贴' },
      { name: '狮子座', start: [7, 23], end: [8, 22], trait: '自信大方' },
      { name: '处女座', start: [8, 23], end: [9, 22], trait: '完美主义' },
      { name: '天秤座', start: [9, 23], end: [10, 23], trait: '优雅平衡' },
      { name: '天蝎座', start: [10, 24], end: [11, 22], trait: '神秘深沉' },
      { name: '射手座', start: [11, 23], end: [12, 21], trait: '自由乐观' },
      { name: '摩羯座', start: [12, 22], end: [1, 19], trait: '踏实进取' }
    ];

    for (const constellation of constellations) {
      const [startMonth, startDay] = constellation.start;
      const [endMonth, endDay] = constellation.end;
      
      if ((month === startMonth && day >= startDay) || 
          (month === endMonth && day <= endDay) ||
          (startMonth > endMonth && (month === startMonth || month === endMonth))) {
        return {
          ...constellation,
          dateRange: `${startMonth}/${startDay} - ${endMonth}/${endDay}`
        };
      }
    }

    return { name: '未知', dateRange: '', trait: '' };
  },

  /**
   * 判断是否为节假日（简化版）
   */
  isHoliday(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // 简化的节假日判断（实际应该使用完整的节假日数据）
    const holidays = [
      [1, 1],   // 元旦
      [5, 1],   // 劳动节
      [10, 1],  // 国庆节
      [10, 2],  // 国庆节
      [10, 3]   // 国庆节
    ];

    return holidays.some(([m, d]) => month === m && day === d);
  },

  /**
   * 格式化日期
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * 获取星期
   */
  getWeekday(date) {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return weekdays[date.getDay()];
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('日期计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value}${result.main.unit}`,
      path: `/calculators/lifestyle/date-calculator/index`,
      imageUrl: '/images/share/date-calculator.png'
    };
  }
});
