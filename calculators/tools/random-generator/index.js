/**
 * 随机数生成器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('随机数生成器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('random-generator', {
        refactorStatus: 'in-progress',
        notes: '随机数生成器页面已创建'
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
        id: "random-generator",
        name: "随机数生成器",
        description: "生成随机数、随机字符串、抽奖、密码等随机内容",
        fields: [
          {
            name: "generatorType",
            label: "生成类型",
            type: "select",
            required: true,
            placeholder: "请选择生成类型",
            options: [
              { value: "number", label: "随机数字" },
              { value: "string", label: "随机字符串" },
              { value: "password", label: "随机密码" },
              { value: "lottery", label: "抽奖工具" },
              { value: "uuid", label: "UUID生成" },
              { value: "color", label: "随机颜色" }
            ]
          },
          {
            name: "minValue",
            label: "最小值",
            type: "number",
            required: false,
            placeholder: "请输入最小值",
            min: -999999999,
            max: 999999999,
            help: "随机数的最小值"
          },
          {
            name: "maxValue",
            label: "最大值",
            type: "number",
            required: false,
            placeholder: "请输入最大值",
            min: -999999999,
            max: 999999999,
            help: "随机数的最大值"
          },
          {
            name: "count",
            label: "生成数量",
            type: "number",
            required: false,
            placeholder: "请输入生成数量",
            min: 1,
            max: 1000,
            default: 1,
            help: "要生成的随机内容数量"
          },
          {
            name: "length",
            label: "字符串长度",
            type: "number",
            required: false,
            placeholder: "请输入字符串长度",
            min: 1,
            max: 100,
            default: 8,
            help: "随机字符串或密码的长度"
          },
          {
            name: "charset",
            label: "字符集",
            type: "select",
            required: false,
            placeholder: "请选择字符集",
            options: [
              { value: "numbers", label: "数字 (0-9)" },
              { value: "lowercase", label: "小写字母 (a-z)" },
              { value: "uppercase", label: "大写字母 (A-Z)" },
              { value: "letters", label: "字母 (a-z, A-Z)" },
              { value: "alphanumeric", label: "字母数字 (a-z, A-Z, 0-9)" },
              { value: "symbols", label: "包含符号" },
              { value: "chinese", label: "中文字符" }
            ],
            default: "alphanumeric"
          },
          {
            name: "allowDuplicates",
            label: "允许重复",
            type: "switch",
            required: false,
            default: true,
            help: "是否允许生成重复的内容"
          },
          {
            name: "lotteryItems",
            label: "抽奖项目",
            type: "textarea",
            required: false,
            placeholder: "请输入抽奖项目，每行一个",
            help: "抽奖项目列表，每行一个项目"
          }
        ],
        defaultValues: {
          generatorType: "number",
          minValue: "1",
          maxValue: "100",
          count: "1",
          length: "8",
          charset: "alphanumeric",
          allowDuplicates: true,
          lotteryItems: ""
        },
        help: "本工具可以生成各种随机内容，包括数字、字符串、密码、抽奖等"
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
      console.log('开始生成随机内容:', formData);
      const result = await this.generateRandom(formData);
      refactorTracker.updateCalculatorStatus('random-generator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '随机生成功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('生成失败:', error);
      refactorTracker.addIssue('random-generator', `生成失败: ${error.message}`);
      reject(error);
    }
  },

  async generateRandom(formData) {
    const { generatorType, minValue, maxValue, count = 1, length = 8, charset = 'alphanumeric', allowDuplicates = true, lotteryItems } = formData;

    switch (generatorType) {
      case 'number':
        return this.generateRandomNumbers(parseInt(minValue) || 1, parseInt(maxValue) || 100, parseInt(count), allowDuplicates);
      case 'string':
        return this.generateRandomStrings(parseInt(length), charset, parseInt(count));
      case 'password':
        return this.generateRandomPasswords(parseInt(length), parseInt(count));
      case 'lottery':
        return this.generateLottery(lotteryItems, parseInt(count));
      case 'uuid':
        return this.generateUUIDs(parseInt(count));
      case 'color':
        return this.generateRandomColors(parseInt(count));
      default:
        throw new Error('不支持的生成类型');
    }
  },

  generateRandomNumbers(min, max, count, allowDuplicates) {
    if (min >= max) {
      throw new Error('最小值必须小于最大值');
    }

    const numbers = [];
    const used = new Set();

    for (let i = 0; i < count; i++) {
      let num;
      let attempts = 0;
      
      do {
        num = Math.floor(Math.random() * (max - min + 1)) + min;
        attempts++;
        
        if (attempts > 1000) {
          throw new Error('无法生成足够的不重复数字');
        }
      } while (!allowDuplicates && used.has(num));
      
      if (!allowDuplicates) {
        used.add(num);
      }
      numbers.push(num);
    }

    return {
      main: { label: "随机数", value: numbers.length === 1 ? numbers[0].toString() : `${numbers.length}个数字`, unit: "" },
      details: [
        { label: "范围", value: `${min} - ${max}` },
        { label: "数量", value: count.toString() },
        { label: "允许重复", value: allowDuplicates ? "是" : "否" },
        { label: "生成结果", value: numbers.join(", ") },
        { label: "最小值", value: Math.min(...numbers).toString() },
        { label: "最大值", value: Math.max(...numbers).toString() }
      ],
      explanation: `生成了${count}个${min}到${max}之间的随机数。`,
      tips: [
        "随机数基于伪随机算法生成",
        "不重复模式下范围要足够大",
        "可用于抽奖、游戏、测试等场景",
        `平均值约为 ${((min + max) / 2).toFixed(1)}`
      ]
    };
  },

  generateRandomStrings(length, charset, count) {
    const charsets = {
      numbers: '0123456789',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      letters: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
      alphanumeric: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
      symbols: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?',
      chinese: '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严龙飞'
    };

    const chars = charsets[charset] || charsets.alphanumeric;
    const strings = [];

    for (let i = 0; i < count; i++) {
      let result = '';
      for (let j = 0; j < length; j++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      strings.push(result);
    }

    return {
      main: { label: "随机字符串", value: strings.length === 1 ? strings[0] : `${strings.length}个字符串`, unit: "" },
      details: [
        { label: "长度", value: length.toString() },
        { label: "字符集", value: this.getCharsetName(charset) },
        { label: "数量", value: count.toString() },
        { label: "字符集大小", value: chars.length.toString() },
        { label: "生成结果", value: strings.join(", ") }
      ],
      explanation: `生成了${count}个长度为${length}的随机字符串。`,
      tips: [
        "字符串完全随机生成",
        "可用于生成验证码、测试数据等",
        "字符集越大，重复概率越低",
        `理论组合数: ${Math.pow(chars.length, length).toExponential(2)}`
      ]
    };
  },

  generateRandomPasswords(length, count) {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const passwords = [];

    for (let i = 0; i < count; i++) {
      let password = '';
      
      // 确保包含各种字符类型
      password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
      password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
      password += numbers.charAt(Math.floor(Math.random() * numbers.length));
      password += symbols.charAt(Math.floor(Math.random() * symbols.length));
      
      // 填充剩余长度
      const allChars = lowercase + uppercase + numbers + symbols;
      for (let j = 4; j < length; j++) {
        password += allChars.charAt(Math.floor(Math.random() * allChars.length));
      }
      
      // 打乱密码字符顺序
      password = password.split('').sort(() => Math.random() - 0.5).join('');
      passwords.push(password);
    }

    const strength = this.calculatePasswordStrength(passwords[0]);

    return {
      main: { label: "随机密码", value: passwords.length === 1 ? passwords[0] : `${passwords.length}个密码`, unit: "" },
      details: [
        { label: "长度", value: length.toString() },
        { label: "数量", value: count.toString() },
        { label: "包含小写", value: "是" },
        { label: "包含大写", value: "是" },
        { label: "包含数字", value: "是" },
        { label: "包含符号", value: "是" },
        { label: "密码强度", value: strength },
        { label: "生成结果", value: passwords.join(", ") }
      ],
      explanation: `生成了${count}个长度为${length}的强密码。`,
      tips: [
        "密码包含大小写字母、数字和符号",
        "建议定期更换密码",
        "不要在多个账户使用相同密码",
        "密码长度越长安全性越高"
      ]
    };
  },

  generateLottery(itemsText, count) {
    if (!itemsText || !itemsText.trim()) {
      throw new Error('请输入抽奖项目');
    }

    const items = itemsText.trim().split('\n').filter(item => item.trim());
    
    if (items.length === 0) {
      throw new Error('抽奖项目不能为空');
    }

    if (count > items.length) {
      throw new Error('抽奖数量不能超过项目总数');
    }

    const winners = [];
    const availableItems = [...items];

    for (let i = 0; i < count; i++) {
      const randomIndex = Math.floor(Math.random() * availableItems.length);
      winners.push(availableItems.splice(randomIndex, 1)[0]);
    }

    return {
      main: { label: "抽奖结果", value: winners.length === 1 ? winners[0] : `${winners.length}个中奖项`, unit: "" },
      details: [
        { label: "总项目数", value: items.length.toString() },
        { label: "抽奖数量", value: count.toString() },
        { label: "中奖项目", value: winners.join(", ") },
        { label: "中奖概率", value: `${((count / items.length) * 100).toFixed(2)}%` },
        { label: "剩余项目", value: (items.length - count).toString() }
      ],
      explanation: `从${items.length}个项目中抽取了${count}个中奖项目。`,
      tips: [
        "抽奖结果完全随机",
        "每个项目中奖概率相等",
        "可用于活动抽奖、分组等",
        "建议保存抽奖记录"
      ]
    };
  },

  generateUUIDs(count) {
    const uuids = [];

    for (let i = 0; i < count; i++) {
      const uuid = this.generateUUID();
      uuids.push(uuid);
    }

    return {
      main: { label: "UUID", value: uuids.length === 1 ? uuids[0] : `${uuids.length}个UUID`, unit: "" },
      details: [
        { label: "数量", value: count.toString() },
        { label: "版本", value: "UUID v4" },
        { label: "格式", value: "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx" },
        { label: "生成结果", value: uuids.join(", ") }
      ],
      explanation: `生成了${count}个UUID v4标识符。`,
      tips: [
        "UUID全球唯一标识符",
        "v4版本基于随机数生成",
        "重复概率极低",
        "常用于数据库主键、文件名等"
      ]
    };
  },

  generateRandomColors(count) {
    const colors = [];

    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * 256);
      const g = Math.floor(Math.random() * 256);
      const b = Math.floor(Math.random() * 256);
      
      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      const rgb = `rgb(${r}, ${g}, ${b})`;
      const hsl = this.rgbToHsl(r, g, b);
      
      colors.push({ hex, rgb, hsl, r, g, b });
    }

    return {
      main: { label: "随机颜色", value: colors.length === 1 ? colors[0].hex : `${colors.length}个颜色`, unit: "" },
      details: [
        { label: "数量", value: count.toString() },
        ...colors.map((color, index) => ({
          label: `颜色${index + 1}`,
          value: `${color.hex} / ${color.rgb} / ${color.hsl}`
        }))
      ],
      explanation: `生成了${count}个随机颜色。`,
      tips: [
        "颜色值包含HEX、RGB、HSL格式",
        "可用于设计、测试等场景",
        "RGB值范围0-255",
        "HEX格式以#开头"
      ]
    };
  },

  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  },

  rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  },

  calculatePasswordStrength(password) {
    let score = 0;
    
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    if (score <= 2) return '弱';
    if (score <= 4) return '中';
    return '强';
  },

  getCharsetName(charset) {
    const names = {
      numbers: '数字',
      lowercase: '小写字母',
      uppercase: '大写字母',
      letters: '字母',
      alphanumeric: '字母数字',
      symbols: '包含符号',
      chinese: '中文字符'
    };
    return names[charset] || charset;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('随机生成完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/random-generator/index`,
      imageUrl: '/images/share/random-generator.png'
    };
  }
});
