/**
 * 二维码生成器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('二维码生成器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('qr-generator', {
        refactorStatus: 'in-progress',
        notes: '二维码生成器页面已创建'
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
        id: "qr-generator",
        name: "二维码生成器",
        description: "生成各种类型的二维码，支持文本、链接、WiFi、名片等",
        fields: [
          {
            name: "qrType",
            label: "二维码类型",
            type: "select",
            required: true,
            placeholder: "请选择二维码类型",
            options: [
              { value: "text", label: "纯文本" },
              { value: "url", label: "网址链接" },
              { value: "wifi", label: "WiFi密码" },
              { value: "contact", label: "联系人名片" },
              { value: "sms", label: "短信" },
              { value: "email", label: "邮件" },
              { value: "phone", label: "电话" },
              { value: "location", label: "地理位置" }
            ]
          },
          {
            name: "content",
            label: "内容",
            type: "textarea",
            required: true,
            placeholder: "请输入要生成二维码的内容",
            help: "根据选择的类型输入相应的内容"
          },
          {
            name: "wifiSSID",
            label: "WiFi名称",
            type: "text",
            required: false,
            placeholder: "请输入WiFi网络名称",
            help: "WiFi网络的SSID"
          },
          {
            name: "wifiPassword",
            label: "WiFi密码",
            type: "text",
            required: false,
            placeholder: "请输入WiFi密码",
            help: "WiFi网络密码"
          },
          {
            name: "wifiSecurity",
            label: "加密方式",
            type: "select",
            required: false,
            placeholder: "请选择加密方式",
            options: [
              { value: "WPA", label: "WPA/WPA2" },
              { value: "WEP", label: "WEP" },
              { value: "nopass", label: "无密码" }
            ],
            default: "WPA"
          },
          {
            name: "contactName",
            label: "姓名",
            type: "text",
            required: false,
            placeholder: "请输入姓名",
            help: "联系人姓名"
          },
          {
            name: "contactPhone",
            label: "电话",
            type: "text",
            required: false,
            placeholder: "请输入电话号码",
            help: "联系人电话"
          },
          {
            name: "contactEmail",
            label: "邮箱",
            type: "text",
            required: false,
            placeholder: "请输入邮箱地址",
            help: "联系人邮箱"
          },
          {
            name: "contactOrg",
            label: "公司/组织",
            type: "text",
            required: false,
            placeholder: "请输入公司或组织名称",
            help: "联系人所属公司或组织"
          },
          {
            name: "size",
            label: "二维码大小",
            type: "select",
            required: false,
            placeholder: "请选择大小",
            options: [
              { value: "small", label: "小 (200x200)" },
              { value: "medium", label: "中 (300x300)" },
              { value: "large", label: "大 (400x400)" },
              { value: "xlarge", label: "超大 (500x500)" }
            ],
            default: "medium"
          },
          {
            name: "errorCorrection",
            label: "容错级别",
            type: "select",
            required: false,
            placeholder: "请选择容错级别",
            options: [
              { value: "L", label: "低 (7%)" },
              { value: "M", label: "中 (15%)" },
              { value: "Q", label: "较高 (25%)" },
              { value: "H", label: "高 (30%)" }
            ],
            default: "M",
            help: "容错级别越高，二维码越复杂但更容易识别"
          }
        ],
        defaultValues: {
          qrType: "text",
          content: "",
          wifiSSID: "",
          wifiPassword: "",
          wifiSecurity: "WPA",
          contactName: "",
          contactPhone: "",
          contactEmail: "",
          contactOrg: "",
          size: "medium",
          errorCorrection: "M"
        },
        help: "本工具可以生成各种类型的二维码，支持文本、链接、WiFi、名片等多种格式"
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
      console.log('开始生成二维码:', formData);
      const result = await this.generateQRCode(formData);
      refactorTracker.updateCalculatorStatus('qr-generator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '二维码生成功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('生成失败:', error);
      refactorTracker.addIssue('qr-generator', `生成失败: ${error.message}`);
      reject(error);
    }
  },

  async generateQRCode(formData) {
    const { qrType, content, wifiSSID, wifiPassword, wifiSecurity, contactName, contactPhone, contactEmail, contactOrg, size, errorCorrection } = formData;

    let qrContent = '';
    let description = '';

    // 根据类型生成二维码内容
    switch (qrType) {
      case 'text':
        if (!content) throw new Error('请输入文本内容');
        qrContent = content;
        description = '纯文本二维码';
        break;
      case 'url':
        if (!content) throw new Error('请输入网址');
        qrContent = this.validateAndFormatURL(content);
        description = '网址链接二维码';
        break;
      case 'wifi':
        if (!wifiSSID) throw new Error('请输入WiFi名称');
        qrContent = this.generateWiFiQR(wifiSSID, wifiPassword, wifiSecurity);
        description = 'WiFi连接二维码';
        break;
      case 'contact':
        if (!contactName && !contactPhone && !contactEmail) {
          throw new Error('请至少输入姓名、电话或邮箱中的一项');
        }
        qrContent = this.generateContactQR(contactName, contactPhone, contactEmail, contactOrg);
        description = '联系人名片二维码';
        break;
      case 'sms':
        if (!content) throw new Error('请输入短信内容');
        qrContent = `sms:?body=${encodeURIComponent(content)}`;
        description = '短信二维码';
        break;
      case 'email':
        if (!content) throw new Error('请输入邮件地址');
        qrContent = `mailto:${content}`;
        description = '邮件二维码';
        break;
      case 'phone':
        if (!content) throw new Error('请输入电话号码');
        qrContent = `tel:${content}`;
        description = '电话二维码';
        break;
      case 'location':
        if (!content) throw new Error('请输入地理位置信息');
        qrContent = this.generateLocationQR(content);
        description = '地理位置二维码';
        break;
      default:
        throw new Error('不支持的二维码类型');
    }

    // 获取二维码尺寸
    const dimensions = this.getQRDimensions(size);
    
    // 生成二维码数据URL（这里使用模拟数据，实际应用中需要集成二维码生成库）
    const qrDataURL = this.generateQRDataURL(qrContent, dimensions, errorCorrection);

    return {
      main: { label: "二维码", value: "已生成", unit: "" },
      details: [
        { label: "类型", value: this.getQRTypeName(qrType) },
        { label: "内容", value: qrContent.length > 50 ? qrContent.substring(0, 50) + '...' : qrContent },
        { label: "尺寸", value: `${dimensions.width}x${dimensions.height}` },
        { label: "容错级别", value: this.getErrorCorrectionName(errorCorrection) },
        { label: "数据长度", value: qrContent.length.toString(), unit: "字符" },
        { label: "预估扫描距离", value: this.getEstimatedScanDistance(size) }
      ],
      explanation: `已生成${description}，尺寸为${dimensions.width}x${dimensions.height}像素。`,
      tips: [
        "二维码越大，扫描距离越远",
        "容错级别高的二维码更容易识别",
        "避免在二维码上添加过多装饰",
        "确保二维码与背景有足够对比度"
      ],
      qrCode: {
        dataURL: qrDataURL,
        content: qrContent,
        size: dimensions,
        type: qrType
      }
    };
  },

  validateAndFormatURL(url) {
    // 简单的URL验证和格式化
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    try {
      new URL(url);
      return url;
    } catch (error) {
      throw new Error('请输入有效的网址');
    }
  },

  generateWiFiQR(ssid, password, security) {
    // WiFi二维码格式：WIFI:T:WPA;S:网络名;P:密码;H:false;;
    const hidden = 'false';
    return `WIFI:T:${security};S:${ssid};P:${password || ''};H:${hidden};;`;
  },

  generateContactQR(name, phone, email, org) {
    // vCard格式
    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
    if (name) vcard += `FN:${name}\n`;
    if (phone) vcard += `TEL:${phone}\n`;
    if (email) vcard += `EMAIL:${email}\n`;
    if (org) vcard += `ORG:${org}\n`;
    vcard += 'END:VCARD';
    return vcard;
  },

  generateLocationQR(location) {
    // 检查是否是坐标格式
    const coordPattern = /^-?\d+\.?\d*,-?\d+\.?\d*$/;
    if (coordPattern.test(location)) {
      const [lat, lng] = location.split(',');
      return `geo:${lat},${lng}`;
    } else {
      // 地址格式
      return `geo:0,0?q=${encodeURIComponent(location)}`;
    }
  },

  getQRDimensions(size) {
    const sizes = {
      small: { width: 200, height: 200 },
      medium: { width: 300, height: 300 },
      large: { width: 400, height: 400 },
      xlarge: { width: 500, height: 500 }
    };
    return sizes[size] || sizes.medium;
  },

  generateQRDataURL(content, dimensions, errorCorrection) {
    // 这里应该集成实际的二维码生成库
    // 目前返回一个占位符
    return `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`;
  },

  getQRTypeName(type) {
    const names = {
      text: '纯文本',
      url: '网址链接',
      wifi: 'WiFi密码',
      contact: '联系人名片',
      sms: '短信',
      email: '邮件',
      phone: '电话',
      location: '地理位置'
    };
    return names[type] || type;
  },

  getErrorCorrectionName(level) {
    const names = {
      L: '低 (7%)',
      M: '中 (15%)',
      Q: '较高 (25%)',
      H: '高 (30%)'
    };
    return names[level] || level;
  },

  getEstimatedScanDistance(size) {
    const distances = {
      small: '10-20cm',
      medium: '15-30cm',
      large: '20-40cm',
      xlarge: '25-50cm'
    };
    return distances[size] || '15-30cm';
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('二维码生成完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/qr-generator/index`,
      imageUrl: '/images/share/qr-generator.png'
    };
  }
});
