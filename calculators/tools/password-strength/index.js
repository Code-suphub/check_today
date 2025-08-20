/**
 * 密码强度检测器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('密码强度检测器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('password-strength', {
        refactorStatus: 'in-progress',
        notes: '密码强度检测器页面已创建'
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
        id: "password-strength",
        name: "密码强度检测器",
        description: "检测密码强度，提供安全建议和改进方案",
        fields: [
          {
            name: "password",
            label: "密码",
            type: "password",
            required: true,
            placeholder: "请输入要检测的密码",
            help: "输入密码进行强度检测"
          },
          {
            name: "checkType",
            label: "检测类型",
            type: "select",
            required: false,
            placeholder: "请选择检测类型",
            options: [
              { value: "basic", label: "基础检测" },
              { value: "advanced", label: "高级检测" },
              { value: "enterprise", label: "企业级检测" }
            ],
            default: "basic"
          },
          {
            name: "includeCommon",
            label: "检查常见密码",
            type: "switch",
            required: false,
            default: true,
            help: "检查是否为常见弱密码"
          },
          {
            name: "includePersonal",
            label: "检查个人信息",
            type: "switch",
            required: false,
            default: false,
            help: "检查是否包含个人信息"
          },
          {
            name: "userName",
            label: "用户名",
            type: "text",
            required: false,
            placeholder: "请输入用户名",
            help: "用于检查密码是否包含用户名"
          },
          {
            name: "birthDate",
            label: "生日",
            type: "date",
            required: false,
            placeholder: "请选择生日",
            help: "用于检查密码是否包含生日信息"
          },
          {
            name: "phoneNumber",
            label: "手机号",
            type: "text",
            required: false,
            placeholder: "请输入手机号",
            help: "用于检查密码是否包含手机号"
          }
        ],
        defaultValues: {
          password: "",
          checkType: "basic",
          includeCommon: true,
          includePersonal: false,
          userName: "",
          birthDate: "",
          phoneNumber: ""
        },
        help: "本工具可以检测密码强度并提供安全建议，不会保存您的密码信息"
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
      console.log('开始检测密码强度');
      const result = await this.checkPasswordStrength(formData);
      refactorTracker.updateCalculatorStatus('password-strength', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '密码强度检测功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('检测失败:', error);
      refactorTracker.addIssue('password-strength', `检测失败: ${error.message}`);
      reject(error);
    }
  },

  async checkPasswordStrength(formData) {
    const { password, checkType, includeCommon, includePersonal, userName, birthDate, phoneNumber } = formData;

    if (!password) {
      throw new Error('请输入密码');
    }

    // 基础强度检测
    const basicCheck = this.performBasicCheck(password);
    
    // 高级检测
    let advancedCheck = null;
    if (checkType === 'advanced' || checkType === 'enterprise') {
      advancedCheck = this.performAdvancedCheck(password);
    }

    // 企业级检测
    let enterpriseCheck = null;
    if (checkType === 'enterprise') {
      enterpriseCheck = this.performEnterpriseCheck(password);
    }

    // 常见密码检测
    let commonCheck = null;
    if (includeCommon) {
      commonCheck = this.checkCommonPasswords(password);
    }

    // 个人信息检测
    let personalCheck = null;
    if (includePersonal) {
      personalCheck = this.checkPersonalInfo(password, { userName, birthDate, phoneNumber });
    }

    // 计算总体强度分数
    const strengthScore = this.calculateStrengthScore(basicCheck, advancedCheck, enterpriseCheck, commonCheck, personalCheck);
    
    // 生成建议
    const suggestions = this.generateSuggestions(basicCheck, advancedCheck, commonCheck, personalCheck);
    
    // 估算破解时间
    const crackTime = this.estimateCrackTime(password, strengthScore);

    return {
      main: { label: "密码强度", value: strengthScore.level, unit: "" },
      details: [
        { label: "强度等级", value: strengthScore.level },
        { label: "强度分数", value: strengthScore.score.toString(), unit: "分" },
        { label: "密码长度", value: password.length.toString(), unit: "位" },
        { label: "字符类型", value: basicCheck.charTypes.toString(), unit: "种" },
        { label: "熵值", value: strengthScore.entropy.toFixed(1), unit: "bits" },
        { label: "破解时间", value: crackTime },
        { label: "安全等级", value: this.getSecurityLevel(strengthScore.score) }
      ],
      explanation: `密码强度为${strengthScore.level}，预计破解时间${crackTime}。`,
      tips: suggestions.slice(0, 4),
      warnings: this.getWarnings(basicCheck, commonCheck, personalCheck),
      strengthDetails: {
        basic: basicCheck,
        advanced: advancedCheck,
        enterprise: enterpriseCheck,
        common: commonCheck,
        personal: personalCheck
      }
    };
  },

  performBasicCheck(password) {
    const checks = {
      length: password.length,
      hasLowercase: /[a-z]/.test(password),
      hasUppercase: /[A-Z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSymbols: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
      hasSpaces: /\s/.test(password)
    };

    // 计算字符类型数量
    let charTypes = 0;
    if (checks.hasLowercase) charTypes++;
    if (checks.hasUppercase) charTypes++;
    if (checks.hasNumbers) charTypes++;
    if (checks.hasSymbols) charTypes++;

    // 检查常见模式
    const patterns = {
      sequential: this.hasSequentialChars(password),
      repeated: this.hasRepeatedChars(password),
      keyboard: this.hasKeyboardPattern(password),
      dictionary: this.hasDictionaryWords(password)
    };

    return {
      ...checks,
      charTypes,
      patterns,
      score: this.calculateBasicScore(checks, patterns)
    };
  },

  performAdvancedCheck(password) {
    return {
      entropy: this.calculateEntropy(password),
      uniqueChars: new Set(password).size,
      longestRepeatedSequence: this.getLongestRepeatedSequence(password),
      characterDistribution: this.analyzeCharacterDistribution(password),
      markovChain: this.analyzeMarkovChain(password),
      score: this.calculateAdvancedScore(password)
    };
  },

  performEnterpriseCheck(password) {
    return {
      meetsComplexity: this.checkComplexityRequirements(password),
      nistCompliant: this.checkNISTCompliance(password),
      owasp: this.checkOWASPRequirements(password),
      industryStandard: this.checkIndustryStandards(password),
      score: this.calculateEnterpriseScore(password)
    };
  },

  checkCommonPasswords(password) {
    const commonPasswords = [
      '123456', 'password', '123456789', '12345678', '12345',
      '1234567', '1234567890', 'qwerty', 'abc123', 'million2',
      '000000', '1234', 'iloveyou', 'aaron431', 'password1',
      'qqww1122', '123', 'omgpop', '123321', '654321'
    ];

    const isCommon = commonPasswords.includes(password.toLowerCase());
    const similarToCommon = this.findSimilarCommonPasswords(password, commonPasswords);

    return {
      isCommon,
      similarPasswords: similarToCommon,
      risk: isCommon ? 'high' : (similarToCommon.length > 0 ? 'medium' : 'low')
    };
  },

  checkPersonalInfo(password, personalInfo) {
    const { userName, birthDate, phoneNumber } = personalInfo;
    const issues = [];

    if (userName && password.toLowerCase().includes(userName.toLowerCase())) {
      issues.push('包含用户名');
    }

    if (birthDate) {
      const year = new Date(birthDate).getFullYear().toString();
      const month = (new Date(birthDate).getMonth() + 1).toString().padStart(2, '0');
      const day = new Date(birthDate).getDate().toString().padStart(2, '0');
      
      if (password.includes(year) || password.includes(month + day) || password.includes(day + month)) {
        issues.push('包含生日信息');
      }
    }

    if (phoneNumber) {
      const digits = phoneNumber.replace(/\D/g, '');
      if (digits.length >= 4) {
        for (let i = 0; i <= digits.length - 4; i++) {
          if (password.includes(digits.substr(i, 4))) {
            issues.push('包含手机号片段');
            break;
          }
        }
      }
    }

    return {
      issues,
      risk: issues.length > 0 ? 'high' : 'low'
    };
  },

  calculateStrengthScore(basicCheck, advancedCheck, enterpriseCheck, commonCheck, personalCheck) {
    let score = basicCheck.score;

    if (advancedCheck) {
      score += advancedCheck.score * 0.3;
    }

    if (enterpriseCheck) {
      score += enterpriseCheck.score * 0.2;
    }

    if (commonCheck && commonCheck.isCommon) {
      score *= 0.1; // 常见密码大幅降分
    } else if (commonCheck && commonCheck.similarPasswords.length > 0) {
      score *= 0.5;
    }

    if (personalCheck && personalCheck.issues.length > 0) {
      score *= 0.3; // 包含个人信息大幅降分
    }

    score = Math.max(0, Math.min(100, score));

    let level;
    if (score >= 80) level = '很强';
    else if (score >= 60) level = '强';
    else if (score >= 40) level = '中等';
    else if (score >= 20) level = '弱';
    else level = '很弱';

    const entropy = advancedCheck ? advancedCheck.entropy : this.calculateEntropy(basicCheck.password || '');

    return { score: Math.round(score), level, entropy };
  },

  calculateBasicScore(checks, patterns) {
    let score = 0;

    // 长度分数
    if (checks.length >= 12) score += 25;
    else if (checks.length >= 8) score += 20;
    else if (checks.length >= 6) score += 10;
    else score += 5;

    // 字符类型分数
    score += checks.charTypes * 15;

    // 模式扣分
    if (patterns.sequential) score -= 10;
    if (patterns.repeated) score -= 10;
    if (patterns.keyboard) score -= 15;
    if (patterns.dictionary) score -= 20;

    return Math.max(0, score);
  },

  calculateAdvancedScore(password) {
    const entropy = this.calculateEntropy(password);
    const uniqueRatio = new Set(password).size / password.length;
    
    let score = 0;
    if (entropy >= 60) score += 30;
    else if (entropy >= 40) score += 20;
    else if (entropy >= 25) score += 10;

    if (uniqueRatio >= 0.8) score += 10;
    else if (uniqueRatio >= 0.6) score += 5;

    return score;
  },

  calculateEnterpriseScore(password) {
    let score = 0;
    
    if (this.checkComplexityRequirements(password)) score += 20;
    if (this.checkNISTCompliance(password)) score += 15;
    if (this.checkOWASPRequirements(password)) score += 10;
    
    return score;
  },

  hasSequentialChars(password) {
    for (let i = 0; i < password.length - 2; i++) {
      const char1 = password.charCodeAt(i);
      const char2 = password.charCodeAt(i + 1);
      const char3 = password.charCodeAt(i + 2);
      
      if (char2 === char1 + 1 && char3 === char2 + 1) {
        return true;
      }
    }
    return false;
  },

  hasRepeatedChars(password) {
    for (let i = 0; i < password.length - 2; i++) {
      if (password[i] === password[i + 1] && password[i + 1] === password[i + 2]) {
        return true;
      }
    }
    return false;
  },

  hasKeyboardPattern(password) {
    const patterns = ['qwerty', 'asdf', 'zxcv', '1234', 'qaz', 'wsx'];
    const lowerPassword = password.toLowerCase();
    
    return patterns.some(pattern => 
      lowerPassword.includes(pattern) || lowerPassword.includes(pattern.split('').reverse().join(''))
    );
  },

  hasDictionaryWords(password) {
    const commonWords = ['password', 'admin', 'user', 'login', 'welcome', 'hello', 'world'];
    const lowerPassword = password.toLowerCase();
    
    return commonWords.some(word => lowerPassword.includes(word));
  },

  calculateEntropy(password) {
    const charsetSize = this.getCharsetSize(password);
    return password.length * Math.log2(charsetSize);
  },

  getCharsetSize(password) {
    let size = 0;
    if (/[a-z]/.test(password)) size += 26;
    if (/[A-Z]/.test(password)) size += 26;
    if (/\d/.test(password)) size += 10;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) size += 32;
    if (/\s/.test(password)) size += 1;
    return size || 1;
  },

  getLongestRepeatedSequence(password) {
    let maxLength = 0;
    for (let i = 0; i < password.length; i++) {
      let currentLength = 1;
      for (let j = i + 1; j < password.length; j++) {
        if (password[i] === password[j]) {
          currentLength++;
        } else {
          break;
        }
      }
      maxLength = Math.max(maxLength, currentLength);
    }
    return maxLength;
  },

  analyzeCharacterDistribution(password) {
    const distribution = {};
    for (let char of password) {
      distribution[char] = (distribution[char] || 0) + 1;
    }
    
    const values = Object.values(distribution);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
    
    return { distribution, variance };
  },

  analyzeMarkovChain(password) {
    // 简化的马尔可夫链分析
    const transitions = {};
    for (let i = 0; i < password.length - 1; i++) {
      const current = password[i];
      const next = password[i + 1];
      const key = current + next;
      transitions[key] = (transitions[key] || 0) + 1;
    }
    
    return { transitions, uniqueTransitions: Object.keys(transitions).length };
  },

  checkComplexityRequirements(password) {
    return password.length >= 8 &&
           /[a-z]/.test(password) &&
           /[A-Z]/.test(password) &&
           /\d/.test(password) &&
           /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  },

  checkNISTCompliance(password) {
    // NIST SP 800-63B 指导原则
    return password.length >= 8 && password.length <= 64 && !this.hasCommonPatterns(password);
  },

  checkOWASPRequirements(password) {
    // OWASP 密码要求
    return password.length >= 10 && this.checkComplexityRequirements(password);
  },

  checkIndustryStandards(password) {
    // 行业标准检查
    return password.length >= 12 && this.getCharsetSize(password) >= 62;
  },

  hasCommonPatterns(password) {
    return this.hasSequentialChars(password) || 
           this.hasRepeatedChars(password) || 
           this.hasKeyboardPattern(password);
  },

  findSimilarCommonPasswords(password, commonPasswords) {
    const similar = [];
    const lowerPassword = password.toLowerCase();
    
    for (let common of commonPasswords) {
      if (this.calculateSimilarity(lowerPassword, common) > 0.7) {
        similar.push(common);
      }
    }
    
    return similar;
  },

  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  },

  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  },

  generateSuggestions(basicCheck, advancedCheck, commonCheck, personalCheck) {
    const suggestions = [];

    if (basicCheck.length < 8) {
      suggestions.push('增加密码长度至少8位');
    } else if (basicCheck.length < 12) {
      suggestions.push('建议密码长度至少12位');
    }

    if (basicCheck.charTypes < 3) {
      suggestions.push('使用多种字符类型（大小写字母、数字、符号）');
    }

    if (basicCheck.patterns.sequential) {
      suggestions.push('避免使用连续字符（如123、abc）');
    }

    if (basicCheck.patterns.repeated) {
      suggestions.push('避免重复字符（如aaa、111）');
    }

    if (basicCheck.patterns.keyboard) {
      suggestions.push('避免键盘模式（如qwerty、asdf）');
    }

    if (commonCheck && commonCheck.isCommon) {
      suggestions.push('避免使用常见密码');
    }

    if (personalCheck && personalCheck.issues.length > 0) {
      suggestions.push('不要在密码中包含个人信息');
    }

    if (suggestions.length === 0) {
      suggestions.push('密码强度良好，建议定期更换');
    }

    return suggestions;
  },

  getWarnings(basicCheck, commonCheck, personalCheck) {
    const warnings = [];

    if (commonCheck && commonCheck.isCommon) {
      warnings.push('⚠️ 这是一个常见的弱密码');
    }

    if (personalCheck && personalCheck.issues.length > 0) {
      warnings.push('⚠️ 密码包含个人信息，存在安全风险');
    }

    if (basicCheck.patterns.dictionary) {
      warnings.push('⚠️ 密码包含字典词汇');
    }

    return warnings;
  },

  getSecurityLevel(score) {
    if (score >= 80) return '企业级';
    if (score >= 60) return '高安全';
    if (score >= 40) return '中等安全';
    if (score >= 20) return '低安全';
    return '不安全';
  },

  estimateCrackTime(password, strengthScore) {
    const charsetSize = this.getCharsetSize(password);
    const combinations = Math.pow(charsetSize, password.length);
    
    // 假设每秒尝试10^9次
    const attemptsPerSecond = 1e9;
    const secondsToCrack = combinations / (2 * attemptsPerSecond); // 平均需要尝试一半
    
    if (secondsToCrack < 1) return '瞬间';
    if (secondsToCrack < 60) return `${Math.round(secondsToCrack)}秒`;
    if (secondsToCrack < 3600) return `${Math.round(secondsToCrack / 60)}分钟`;
    if (secondsToCrack < 86400) return `${Math.round(secondsToCrack / 3600)}小时`;
    if (secondsToCrack < 31536000) return `${Math.round(secondsToCrack / 86400)}天`;
    if (secondsToCrack < 31536000000) return `${Math.round(secondsToCrack / 31536000)}年`;
    return '数千年';
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('密码强度检测完成:', result);
    
    // 显示警告
    if (result.warnings && result.warnings.length > 0) {
      wx.showModal({
        title: '安全警告',
        content: result.warnings.join('\n'),
        showCancel: false
      });
    }
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/password-strength/index`,
      imageUrl: '/images/share/password-strength.png'
    };
  }
});
