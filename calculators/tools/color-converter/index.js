/**
 * 颜色转换器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('颜色转换器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('color-converter', {
        refactorStatus: 'in-progress',
        notes: '颜色转换器页面已创建'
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
        id: "color-converter",
        name: "颜色转换器",
        description: "RGB、HEX、HSL、HSV等颜色格式之间的转换",
        fields: [
          {
            name: "inputFormat",
            label: "输入格式",
            type: "select",
            required: true,
            placeholder: "请选择输入格式",
            options: [
              { value: "hex", label: "HEX (#RRGGBB)" },
              { value: "rgb", label: "RGB (r, g, b)" },
              { value: "hsl", label: "HSL (h, s%, l%)" },
              { value: "hsv", label: "HSV (h, s%, v%)" },
              { value: "cmyk", label: "CMYK (c%, m%, y%, k%)" }
            ]
          },
          {
            name: "hexValue",
            label: "HEX值",
            type: "text",
            required: false,
            placeholder: "请输入HEX值，如：#FF0000",
            help: "HEX格式：#RRGGBB 或 #RGB"
          },
          {
            name: "redValue",
            label: "红色 (R)",
            type: "number",
            required: false,
            placeholder: "请输入红色值",
            min: 0,
            max: 255,
            help: "RGB红色分量，范围0-255"
          },
          {
            name: "greenValue",
            label: "绿色 (G)",
            type: "number",
            required: false,
            placeholder: "请输入绿色值",
            min: 0,
            max: 255,
            help: "RGB绿色分量，范围0-255"
          },
          {
            name: "blueValue",
            label: "蓝色 (B)",
            type: "number",
            required: false,
            placeholder: "请输入蓝色值",
            min: 0,
            max: 255,
            help: "RGB蓝色分量，范围0-255"
          },
          {
            name: "hueValue",
            label: "色相 (H)",
            type: "number",
            required: false,
            placeholder: "请输入色相值",
            min: 0,
            max: 360,
            help: "色相值，范围0-360度"
          },
          {
            name: "saturationValue",
            label: "饱和度 (S)",
            type: "number",
            required: false,
            placeholder: "请输入饱和度",
            min: 0,
            max: 100,
            help: "饱和度，范围0-100%"
          },
          {
            name: "lightnessValue",
            label: "亮度/明度",
            type: "number",
            required: false,
            placeholder: "请输入亮度值",
            min: 0,
            max: 100,
            help: "HSL亮度或HSV明度，范围0-100%"
          }
        ],
        defaultValues: {
          inputFormat: "hex",
          hexValue: "#FF0000",
          redValue: "",
          greenValue: "",
          blueValue: "",
          hueValue: "",
          saturationValue: "",
          lightnessValue: ""
        },
        help: "本工具支持多种颜色格式之间的相互转换"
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
      console.log('开始转换颜色:', formData);
      const result = await this.convertColor(formData);
      refactorTracker.updateCalculatorStatus('color-converter', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '颜色转换功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('转换失败:', error);
      refactorTracker.addIssue('color-converter', `转换失败: ${error.message}`);
      reject(error);
    }
  },

  async convertColor(formData) {
    const { inputFormat, hexValue, redValue, greenValue, blueValue, hueValue, saturationValue, lightnessValue } = formData;

    let rgb = { r: 0, g: 0, b: 0 };

    // 根据输入格式解析颜色
    switch (inputFormat) {
      case 'hex':
        if (!hexValue) throw new Error('请输入HEX值');
        rgb = this.hexToRgb(hexValue);
        break;
      case 'rgb':
        if (redValue === '' || greenValue === '' || blueValue === '') {
          throw new Error('请输入完整的RGB值');
        }
        rgb = { r: parseInt(redValue), g: parseInt(greenValue), b: parseInt(blueValue) };
        break;
      case 'hsl':
        if (hueValue === '' || saturationValue === '' || lightnessValue === '') {
          throw new Error('请输入完整的HSL值');
        }
        rgb = this.hslToRgb(parseInt(hueValue), parseInt(saturationValue), parseInt(lightnessValue));
        break;
      case 'hsv':
        if (hueValue === '' || saturationValue === '' || lightnessValue === '') {
          throw new Error('请输入完整的HSV值');
        }
        rgb = this.hsvToRgb(parseInt(hueValue), parseInt(saturationValue), parseInt(lightnessValue));
        break;
      default:
        throw new Error('不支持的输入格式');
    }

    // 验证RGB值
    if (rgb.r < 0 || rgb.r > 255 || rgb.g < 0 || rgb.g > 255 || rgb.b < 0 || rgb.b > 255) {
      throw new Error('RGB值必须在0-255范围内');
    }

    // 转换为所有格式
    const hex = this.rgbToHex(rgb.r, rgb.g, rgb.b);
    const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hsv = this.rgbToHsv(rgb.r, rgb.g, rgb.b);
    const cmyk = this.rgbToCmyk(rgb.r, rgb.g, rgb.b);

    return {
      main: { label: "HEX值", value: hex, unit: "" },
      details: [
        { label: "HEX", value: hex },
        { label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
        { label: "HSL", value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
        { label: "HSV", value: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)` },
        { label: "CMYK", value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
        { label: "RGB分量", value: `R:${rgb.r} G:${rgb.g} B:${rgb.b}` },
        { label: "颜色预览", value: `background-color: ${hex}` }
      ],
      explanation: `颜色 ${hex} 的各种格式表示。`,
      tips: [
        "HEX格式常用于网页设计",
        "RGB格式用于屏幕显示",
        "HSL格式便于调整颜色",
        "CMYK格式用于印刷"
      ]
    };
  },

  hexToRgb(hex) {
    // 移除#号
    hex = hex.replace('#', '');
    
    // 处理3位HEX
    if (hex.length === 3) {
      hex = hex.split('').map(char => char + char).join('');
    }
    
    if (hex.length !== 6) {
      throw new Error('HEX格式错误');
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      throw new Error('HEX格式错误');
    }

    return { r, g, b };
  },

  rgbToHex(r, g, b) {
    const toHex = (n) => {
      const hex = Math.round(n).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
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

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  },

  hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;

    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }

    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  },

  rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, v = max;

    const d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max === min) {
      h = 0;
    } else {
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      v: Math.round(v * 100)
    };
  },

  hsvToRgb(h, s, v) {
    h /= 360;
    s /= 100;
    v /= 100;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    let r, g, b;

    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }

    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  },

  rgbToCmyk(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const k = 1 - Math.max(r, Math.max(g, b));
    const c = (1 - r - k) / (1 - k) || 0;
    const m = (1 - g - k) / (1 - k) || 0;
    const y = (1 - b - k) / (1 - k) || 0;

    return {
      c: Math.round(c * 100),
      m: Math.round(m * 100),
      y: Math.round(y * 100),
      k: Math.round(k * 100)
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('颜色转换完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/color-converter/index`,
      imageUrl: '/images/share/color-converter.png'
    };
  }
});
