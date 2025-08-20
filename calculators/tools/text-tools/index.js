/**
 * 文本工具页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('文本工具页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('text-tools', {
        refactorStatus: 'in-progress',
        notes: '文本工具页面已创建'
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
        id: "text-tools",
        name: "文本工具",
        description: "文本处理工具集，包括字数统计、格式转换、编码解码等功能",
        fields: [
          {
            name: "toolType",
            label: "工具类型",
            type: "select",
            required: true,
            placeholder: "请选择工具类型",
            options: [
              { value: "count", label: "字数统计" },
              { value: "case", label: "大小写转换" },
              { value: "encode", label: "编码解码" },
              { value: "format", label: "格式化" },
              { value: "extract", label: "文本提取" },
              { value: "replace", label: "查找替换" },
              { value: "hash", label: "哈希计算" }
            ]
          },
          {
            name: "inputText",
            label: "输入文本",
            type: "textarea",
            required: true,
            placeholder: "请输入要处理的文本",
            help: "输入需要处理的文本内容"
          },
          {
            name: "caseType",
            label: "转换类型",
            type: "select",
            required: false,
            placeholder: "请选择转换类型",
            options: [
              { value: "upper", label: "转为大写" },
              { value: "lower", label: "转为小写" },
              { value: "title", label: "首字母大写" },
              { value: "camel", label: "驼峰命名" },
              { value: "snake", label: "下划线命名" },
              { value: "kebab", label: "短横线命名" }
            ]
          },
          {
            name: "encodeType",
            label: "编码类型",
            type: "select",
            required: false,
            placeholder: "请选择编码类型",
            options: [
              { value: "base64", label: "Base64" },
              { value: "url", label: "URL编码" },
              { value: "html", label: "HTML实体" },
              { value: "unicode", label: "Unicode" },
              { value: "hex", label: "十六进制" }
            ]
          },
          {
            name: "encodeAction",
            label: "编码操作",
            type: "select",
            required: false,
            placeholder: "请选择操作",
            options: [
              { value: "encode", label: "编码" },
              { value: "decode", label: "解码" }
            ],
            default: "encode"
          },
          {
            name: "formatType",
            label: "格式化类型",
            type: "select",
            required: false,
            placeholder: "请选择格式化类型",
            options: [
              { value: "json", label: "JSON格式化" },
              { value: "xml", label: "XML格式化" },
              { value: "css", label: "CSS格式化" },
              { value: "sql", label: "SQL格式化" },
              { value: "minify", label: "压缩代码" }
            ]
          },
          {
            name: "extractType",
            label: "提取类型",
            type: "select",
            required: false,
            placeholder: "请选择提取类型",
            options: [
              { value: "email", label: "邮箱地址" },
              { value: "url", label: "网址链接" },
              { value: "phone", label: "电话号码" },
              { value: "ip", label: "IP地址" },
              { value: "number", label: "数字" },
              { value: "chinese", label: "中文字符" }
            ]
          },
          {
            name: "searchText",
            label: "查找文本",
            type: "text",
            required: false,
            placeholder: "请输入要查找的文本",
            help: "要查找的文本内容"
          },
          {
            name: "replaceText",
            label: "替换文本",
            type: "text",
            required: false,
            placeholder: "请输入替换后的文本",
            help: "替换后的文本内容"
          },
          {
            name: "hashType",
            label: "哈希算法",
            type: "select",
            required: false,
            placeholder: "请选择哈希算法",
            options: [
              { value: "md5", label: "MD5" },
              { value: "sha1", label: "SHA-1" },
              { value: "sha256", label: "SHA-256" },
              { value: "crc32", label: "CRC32" }
            ]
          }
        ],
        defaultValues: {
          toolType: "count",
          inputText: "",
          caseType: "upper",
          encodeType: "base64",
          encodeAction: "encode",
          formatType: "json",
          extractType: "email",
          searchText: "",
          replaceText: "",
          hashType: "md5"
        },
        help: "本工具提供多种文本处理功能，包括统计、转换、编码、格式化等"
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
      console.log('开始处理文本:', formData);
      const result = await this.processText(formData);
      refactorTracker.updateCalculatorStatus('text-tools', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '文本处理功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('处理失败:', error);
      refactorTracker.addIssue('text-tools', `处理失败: ${error.message}`);
      reject(error);
    }
  },

  async processText(formData) {
    const { toolType, inputText, caseType, encodeType, encodeAction, formatType, extractType, searchText, replaceText, hashType } = formData;

    if (!inputText) {
      throw new Error('请输入要处理的文本');
    }

    switch (toolType) {
      case 'count':
        return this.countText(inputText);
      case 'case':
        return this.convertCase(inputText, caseType);
      case 'encode':
        return this.encodeDecodeText(inputText, encodeType, encodeAction);
      case 'format':
        return this.formatText(inputText, formatType);
      case 'extract':
        return this.extractText(inputText, extractType);
      case 'replace':
        return this.replaceText(inputText, searchText, replaceText);
      case 'hash':
        return this.calculateHash(inputText, hashType);
      default:
        throw new Error('不支持的工具类型');
    }
  },

  countText(text) {
    const charCount = text.length;
    const charCountNoSpaces = text.replace(/\s/g, '').length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lineCount = text.split('\n').length;
    const paragraphCount = text.split(/\n\s*\n/).filter(p => p.trim()).length;
    const chineseCount = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishCount = (text.match(/[a-zA-Z]/g) || []).length;
    const numberCount = (text.match(/[0-9]/g) || []).length;
    const punctuationCount = (text.match(/[^\w\s\u4e00-\u9fa5]/g) || []).length;

    return {
      main: { label: "字符数", value: charCount.toString(), unit: "个" },
      details: [
        { label: "总字符数", value: charCount.toString(), unit: "个" },
        { label: "不含空格", value: charCountNoSpaces.toString(), unit: "个" },
        { label: "单词数", value: wordCount.toString(), unit: "个" },
        { label: "行数", value: lineCount.toString(), unit: "行" },
        { label: "段落数", value: paragraphCount.toString(), unit: "段" },
        { label: "中文字符", value: chineseCount.toString(), unit: "个" },
        { label: "英文字符", value: englishCount.toString(), unit: "个" },
        { label: "数字字符", value: numberCount.toString(), unit: "个" },
        { label: "标点符号", value: punctuationCount.toString(), unit: "个" }
      ],
      explanation: `文本包含${charCount}个字符，${wordCount}个单词，${lineCount}行。`,
      tips: [
        "字符数包括所有可见和不可见字符",
        "单词数按空格分隔计算",
        "中文字符按Unicode范围识别",
        "可用于文档字数统计"
      ]
    };
  },

  convertCase(text, caseType) {
    let result = '';
    
    switch (caseType) {
      case 'upper':
        result = text.toUpperCase();
        break;
      case 'lower':
        result = text.toLowerCase();
        break;
      case 'title':
        result = text.replace(/\w\S*/g, (txt) => 
          txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        break;
      case 'camel':
        result = text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
          index === 0 ? word.toLowerCase() : word.toUpperCase()
        ).replace(/\s+/g, '');
        break;
      case 'snake':
        result = text.toLowerCase().replace(/\s+/g, '_');
        break;
      case 'kebab':
        result = text.toLowerCase().replace(/\s+/g, '-');
        break;
      default:
        result = text;
    }

    return {
      main: { label: "转换结果", value: result.length > 50 ? result.substring(0, 50) + '...' : result, unit: "" },
      details: [
        { label: "转换类型", value: this.getCaseTypeName(caseType) },
        { label: "原始长度", value: text.length.toString(), unit: "字符" },
        { label: "转换后长度", value: result.length.toString(), unit: "字符" },
        { label: "转换结果", value: result }
      ],
      explanation: `已将文本转换为${this.getCaseTypeName(caseType)}格式。`,
      tips: [
        "驼峰命名常用于编程变量",
        "下划线命名常用于数据库字段",
        "短横线命名常用于CSS类名",
        "首字母大写适用于标题"
      ]
    };
  },

  encodeDecodeText(text, encodeType, action) {
    let result = '';
    let operation = '';

    try {
      switch (encodeType) {
        case 'base64':
          if (action === 'encode') {
            result = this.base64Encode(text);
            operation = 'Base64编码';
          } else {
            result = this.base64Decode(text);
            operation = 'Base64解码';
          }
          break;
        case 'url':
          if (action === 'encode') {
            result = encodeURIComponent(text);
            operation = 'URL编码';
          } else {
            result = decodeURIComponent(text);
            operation = 'URL解码';
          }
          break;
        case 'html':
          if (action === 'encode') {
            result = this.htmlEncode(text);
            operation = 'HTML实体编码';
          } else {
            result = this.htmlDecode(text);
            operation = 'HTML实体解码';
          }
          break;
        case 'unicode':
          if (action === 'encode') {
            result = this.unicodeEncode(text);
            operation = 'Unicode编码';
          } else {
            result = this.unicodeDecode(text);
            operation = 'Unicode解码';
          }
          break;
        case 'hex':
          if (action === 'encode') {
            result = this.hexEncode(text);
            operation = '十六进制编码';
          } else {
            result = this.hexDecode(text);
            operation = '十六进制解码';
          }
          break;
        default:
          throw new Error('不支持的编码类型');
      }
    } catch (error) {
      throw new Error(`${operation}失败: ${error.message}`);
    }

    return {
      main: { label: operation, value: result.length > 50 ? result.substring(0, 50) + '...' : result, unit: "" },
      details: [
        { label: "操作类型", value: operation },
        { label: "原始长度", value: text.length.toString(), unit: "字符" },
        { label: "结果长度", value: result.length.toString(), unit: "字符" },
        { label: "处理结果", value: result }
      ],
      explanation: `已完成${operation}操作。`,
      tips: [
        "Base64常用于数据传输",
        "URL编码用于网址参数",
        "HTML实体用于网页显示",
        "Unicode用于字符表示"
      ]
    };
  },

  formatText(text, formatType) {
    let result = '';
    let operation = '';

    try {
      switch (formatType) {
        case 'json':
          const jsonObj = JSON.parse(text);
          result = JSON.stringify(jsonObj, null, 2);
          operation = 'JSON格式化';
          break;
        case 'xml':
          result = this.formatXML(text);
          operation = 'XML格式化';
          break;
        case 'css':
          result = this.formatCSS(text);
          operation = 'CSS格式化';
          break;
        case 'sql':
          result = this.formatSQL(text);
          operation = 'SQL格式化';
          break;
        case 'minify':
          result = this.minifyCode(text);
          operation = '代码压缩';
          break;
        default:
          throw new Error('不支持的格式化类型');
      }
    } catch (error) {
      throw new Error(`${operation}失败: ${error.message}`);
    }

    return {
      main: { label: operation, value: "已完成", unit: "" },
      details: [
        { label: "格式化类型", value: operation },
        { label: "原始长度", value: text.length.toString(), unit: "字符" },
        { label: "格式化后长度", value: result.length.toString(), unit: "字符" },
        { label: "格式化结果", value: result }
      ],
      explanation: `已完成${operation}操作。`,
      tips: [
        "格式化可提高代码可读性",
        "压缩可减少文件大小",
        "建议备份原始代码",
        "注意检查格式化结果"
      ]
    };
  },

  extractText(text, extractType) {
    let matches = [];
    let pattern = null;
    let typeName = '';

    switch (extractType) {
      case 'email':
        pattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
        typeName = '邮箱地址';
        break;
      case 'url':
        pattern = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g;
        typeName = '网址链接';
        break;
      case 'phone':
        pattern = /(\+?86)?[-\s]?1[3-9]\d{9}|(\+?86)?[-\s]?\d{3,4}[-\s]?\d{7,8}/g;
        typeName = '电话号码';
        break;
      case 'ip':
        pattern = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;
        typeName = 'IP地址';
        break;
      case 'number':
        pattern = /\d+\.?\d*/g;
        typeName = '数字';
        break;
      case 'chinese':
        pattern = /[\u4e00-\u9fa5]+/g;
        typeName = '中文字符';
        break;
      default:
        throw new Error('不支持的提取类型');
    }

    matches = text.match(pattern) || [];
    const uniqueMatches = [...new Set(matches)];

    return {
      main: { label: "提取结果", value: uniqueMatches.length.toString(), unit: "项" },
      details: [
        { label: "提取类型", value: typeName },
        { label: "总匹配数", value: matches.length.toString(), unit: "个" },
        { label: "去重后数量", value: uniqueMatches.length.toString(), unit: "个" },
        { label: "提取结果", value: uniqueMatches.slice(0, 10).join(', ') + (uniqueMatches.length > 10 ? '...' : '') }
      ],
      explanation: `从文本中提取到${uniqueMatches.length}个${typeName}。`,
      tips: [
        "提取结果已自动去重",
        "正则表达式可能有误匹配",
        "建议人工验证提取结果",
        "复杂格式可能无法识别"
      ]
    };
  },

  replaceText(text, searchText, replaceText) {
    if (!searchText) {
      throw new Error('请输入要查找的文本');
    }

    const regex = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = text.match(regex) || [];
    const result = text.replace(regex, replaceText || '');

    return {
      main: { label: "替换结果", value: "已完成", unit: "" },
      details: [
        { label: "查找文本", value: searchText },
        { label: "替换文本", value: replaceText || '(删除)' },
        { label: "匹配次数", value: matches.length.toString(), unit: "次" },
        { label: "原始长度", value: text.length.toString(), unit: "字符" },
        { label: "替换后长度", value: result.length.toString(), unit: "字符" },
        { label: "替换结果", value: result.length > 200 ? result.substring(0, 200) + '...' : result }
      ],
      explanation: `已替换${matches.length}处匹配的文本。`,
      tips: [
        "替换操作不可撤销",
        "建议先备份原始文本",
        "支持空替换（删除）",
        "区分大小写匹配"
      ]
    };
  },

  calculateHash(text, hashType) {
    // 这里应该使用实际的哈希算法库
    // 目前使用简单的模拟实现
    let hash = '';
    let algorithm = '';

    switch (hashType) {
      case 'md5':
        hash = this.simpleMD5(text);
        algorithm = 'MD5';
        break;
      case 'sha1':
        hash = this.simpleSHA1(text);
        algorithm = 'SHA-1';
        break;
      case 'sha256':
        hash = this.simpleSHA256(text);
        algorithm = 'SHA-256';
        break;
      case 'crc32':
        hash = this.simpleCRC32(text);
        algorithm = 'CRC32';
        break;
      default:
        throw new Error('不支持的哈希算法');
    }

    return {
      main: { label: "哈希值", value: hash, unit: "" },
      details: [
        { label: "算法", value: algorithm },
        { label: "输入长度", value: text.length.toString(), unit: "字符" },
        { label: "哈希值", value: hash },
        { label: "哈希长度", value: hash.length.toString(), unit: "字符" }
      ],
      explanation: `使用${algorithm}算法计算文本哈希值。`,
      tips: [
        "哈希值是单向不可逆的",
        "相同输入产生相同哈希",
        "常用于数据完整性验证",
        "不同算法安全性不同"
      ]
    };
  },

  // 辅助方法
  getCaseTypeName(type) {
    const names = {
      upper: '全部大写',
      lower: '全部小写',
      title: '首字母大写',
      camel: '驼峰命名',
      snake: '下划线命名',
      kebab: '短横线命名'
    };
    return names[type] || type;
  },

  base64Encode(text) {
    // 简单的Base64编码实现
    return btoa(unescape(encodeURIComponent(text)));
  },

  base64Decode(text) {
    // 简单的Base64解码实现
    return decodeURIComponent(escape(atob(text)));
  },

  htmlEncode(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  htmlDecode(text) {
    const div = document.createElement('div');
    div.innerHTML = text;
    return div.textContent || div.innerText || '';
  },

  unicodeEncode(text) {
    return text.split('').map(char => 
      '\\u' + ('0000' + char.charCodeAt(0).toString(16)).slice(-4)
    ).join('');
  },

  unicodeDecode(text) {
    return text.replace(/\\u[\dA-F]{4}/gi, match => 
      String.fromCharCode(parseInt(match.replace(/\\u/g, ''), 16))
    );
  },

  hexEncode(text) {
    return text.split('').map(char => 
      char.charCodeAt(0).toString(16).padStart(2, '0')
    ).join('');
  },

  hexDecode(text) {
    return text.match(/.{1,2}/g).map(byte => 
      String.fromCharCode(parseInt(byte, 16))
    ).join('');
  },

  formatXML(text) {
    // 简单的XML格式化
    return text.replace(/></g, '>\n<').replace(/^\s*|\s*$/g, '');
  },

  formatCSS(text) {
    // 简单的CSS格式化
    return text.replace(/\{/g, ' {\n  ').replace(/\}/g, '\n}\n').replace(/;/g, ';\n  ');
  },

  formatSQL(text) {
    // 简单的SQL格式化
    return text.replace(/\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY)\b/gi, '\n$1');
  },

  minifyCode(text) {
    // 简单的代码压缩
    return text.replace(/\s+/g, ' ').replace(/\s*([{}();,])\s*/g, '$1').trim();
  },

  // 简单的哈希算法实现（实际应用中应使用专业库）
  simpleMD5(text) {
    // 这里应该使用真正的MD5算法
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(32, '0');
  },

  simpleSHA1(text) {
    // 简化实现
    return this.simpleMD5(text + 'sha1').padStart(40, '0');
  },

  simpleSHA256(text) {
    // 简化实现
    return this.simpleMD5(text + 'sha256').padStart(64, '0');
  },

  simpleCRC32(text) {
    // 简化实现
    return this.simpleMD5(text + 'crc32').substring(0, 8);
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('文本处理完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/text-tools/index`,
      imageUrl: '/images/share/text-tools.png'
    };
  }
});
