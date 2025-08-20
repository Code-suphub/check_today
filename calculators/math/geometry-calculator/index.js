/**
 * 几何计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('几何计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('geometry-calculator', {
        refactorStatus: 'in-progress',
        notes: '几何计算器页面已创建'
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
        id: "geometry-calculator",
        name: "几何计算器",
        description: "计算各种几何图形的面积、周长、体积等几何属性",
        fields: [
          {
            name: "shapeType",
            label: "图形类型",
            type: "select",
            required: true,
            placeholder: "请选择图形类型",
            options: [
              { value: "circle", label: "圆形" },
              { value: "rectangle", label: "矩形" },
              { value: "triangle", label: "三角形" },
              { value: "square", label: "正方形" },
              { value: "sphere", label: "球体" },
              { value: "cylinder", label: "圆柱体" },
              { value: "cube", label: "立方体" }
            ]
          },
          {
            name: "dimension1",
            label: "尺寸1",
            type: "number",
            required: true,
            placeholder: "请输入第一个尺寸",
            min: 0.001,
            max: 10000,
            step: 0.001,
            help: "根据图形类型，可能是半径、长度、边长等"
          },
          {
            name: "dimension2",
            label: "尺寸2",
            type: "number",
            required: false,
            placeholder: "请输入第二个尺寸",
            min: 0.001,
            max: 10000,
            step: 0.001,
            help: "根据图形类型，可能是宽度、高度等"
          },
          {
            name: "unit",
            label: "单位",
            type: "select",
            required: false,
            placeholder: "请选择单位",
            options: [
              { value: "mm", label: "毫米 (mm)" },
              { value: "cm", label: "厘米 (cm)" },
              { value: "m", label: "米 (m)" },
              { value: "inch", label: "英寸 (in)" },
              { value: "ft", label: "英尺 (ft)" }
            ],
            default: "cm"
          }
        ],
        defaultValues: {
          shapeType: "circle",
          dimension1: "",
          dimension2: "",
          unit: "cm"
        },
        help: "本计算器支持各种几何图形的面积、周长、体积计算"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算几何
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算几何:', formData);
      
      const result = await this.calculateGeometry(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('geometry-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '几何计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('geometry-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 几何计算逻辑
   */
  async calculateGeometry(formData) {
    const {
      shapeType,
      dimension1,
      dimension2,
      unit = 'cm'
    } = formData;

    // 输入验证
    if (!dimension1 || dimension1 <= 0) {
      throw new Error('请输入有效的第一个尺寸');
    }

    const d1 = parseFloat(dimension1);
    const d2 = dimension2 ? parseFloat(dimension2) : null;

    let result;

    switch (shapeType) {
      case 'circle':
        result = this.calculateCircle(d1, unit);
        break;
      case 'rectangle':
        if (!d2) throw new Error('矩形需要输入长度和宽度');
        result = this.calculateRectangle(d1, d2, unit);
        break;
      case 'triangle':
        if (!d2) throw new Error('三角形需要输入底边和高');
        result = this.calculateTriangle(d1, d2, unit);
        break;
      case 'square':
        result = this.calculateSquare(d1, unit);
        break;
      case 'sphere':
        result = this.calculateSphere(d1, unit);
        break;
      case 'cylinder':
        if (!d2) throw new Error('圆柱体需要输入半径和高');
        result = this.calculateCylinder(d1, d2, unit);
        break;
      case 'cube':
        result = this.calculateCube(d1, unit);
        break;
      default:
        throw new Error('不支持的图形类型');
    }

    return result;
  },

  /**
   * 计算圆形
   */
  calculateCircle(radius, unit) {
    const area = Math.PI * radius * radius;
    const circumference = 2 * Math.PI * radius;

    return {
      main: {
        label: "面积",
        value: area.toFixed(4),
        unit: `${unit}²`
      },
      details: [
        { label: "半径", value: radius.toFixed(4), unit: unit },
        { label: "周长", value: circumference.toFixed(4), unit: unit },
        { label: "面积", value: area.toFixed(4), unit: `${unit}²` }
      ],
      explanation: `半径为${radius}${unit}的圆形，面积为${area.toFixed(4)}${unit}²。`,
      tips: [
        "圆的面积公式：π × r²",
        "圆的周长公式：2 × π × r",
        "π ≈ 3.14159",
        "直径是半径的2倍"
      ]
    };
  },

  /**
   * 计算矩形
   */
  calculateRectangle(length, width, unit) {
    const area = length * width;
    const perimeter = 2 * (length + width);

    return {
      main: {
        label: "面积",
        value: area.toFixed(4),
        unit: `${unit}²`
      },
      details: [
        { label: "长度", value: length.toFixed(4), unit: unit },
        { label: "宽度", value: width.toFixed(4), unit: unit },
        { label: "周长", value: perimeter.toFixed(4), unit: unit },
        { label: "面积", value: area.toFixed(4), unit: `${unit}²` }
      ],
      explanation: `长${length}${unit}，宽${width}${unit}的矩形，面积为${area.toFixed(4)}${unit}²。`,
      tips: [
        "矩形面积公式：长 × 宽",
        "矩形周长公式：2 × (长 + 宽)",
        "对角线公式：√(长² + 宽²)",
        "正方形是特殊的矩形"
      ]
    };
  },

  /**
   * 计算三角形
   */
  calculateTriangle(base, height, unit) {
    const area = 0.5 * base * height;

    return {
      main: {
        label: "面积",
        value: area.toFixed(4),
        unit: `${unit}²`
      },
      details: [
        { label: "底边", value: base.toFixed(4), unit: unit },
        { label: "高", value: height.toFixed(4), unit: unit },
        { label: "面积", value: area.toFixed(4), unit: `${unit}²` }
      ],
      explanation: `底边${base}${unit}，高${height}${unit}的三角形，面积为${area.toFixed(4)}${unit}²。`,
      tips: [
        "三角形面积公式：½ × 底 × 高",
        "三角形内角和为180°",
        "等边三角形三边相等",
        "等腰三角形两边相等"
      ]
    };
  },

  /**
   * 计算正方形
   */
  calculateSquare(side, unit) {
    const area = side * side;
    const perimeter = 4 * side;

    return {
      main: {
        label: "面积",
        value: area.toFixed(4),
        unit: `${unit}²`
      },
      details: [
        { label: "边长", value: side.toFixed(4), unit: unit },
        { label: "周长", value: perimeter.toFixed(4), unit: unit },
        { label: "面积", value: area.toFixed(4), unit: `${unit}²` }
      ],
      explanation: `边长为${side}${unit}的正方形，面积为${area.toFixed(4)}${unit}²。`,
      tips: [
        "正方形面积公式：边长²",
        "正方形周长公式：4 × 边长",
        "对角线公式：边长 × √2",
        "正方形是特殊的矩形"
      ]
    };
  },

  /**
   * 计算球体
   */
  calculateSphere(radius, unit) {
    const volume = (4 / 3) * Math.PI * radius * radius * radius;
    const surfaceArea = 4 * Math.PI * radius * radius;

    return {
      main: {
        label: "体积",
        value: volume.toFixed(4),
        unit: `${unit}³`
      },
      details: [
        { label: "半径", value: radius.toFixed(4), unit: unit },
        { label: "表面积", value: surfaceArea.toFixed(4), unit: `${unit}²` },
        { label: "体积", value: volume.toFixed(4), unit: `${unit}³` }
      ],
      explanation: `半径为${radius}${unit}的球体，体积为${volume.toFixed(4)}${unit}³。`,
      tips: [
        "球体体积公式：(4/3) × π × r³",
        "球体表面积公式：4 × π × r²",
        "球是完美的几何体",
        "所有点到球心距离相等"
      ]
    };
  },

  /**
   * 计算圆柱体
   */
  calculateCylinder(radius, height, unit) {
    const volume = Math.PI * radius * radius * height;
    const surfaceArea = 2 * Math.PI * radius * (radius + height);

    return {
      main: {
        label: "体积",
        value: volume.toFixed(4),
        unit: `${unit}³`
      },
      details: [
        { label: "半径", value: radius.toFixed(4), unit: unit },
        { label: "高", value: height.toFixed(4), unit: unit },
        { label: "表面积", value: surfaceArea.toFixed(4), unit: `${unit}²` },
        { label: "体积", value: volume.toFixed(4), unit: `${unit}³` }
      ],
      explanation: `半径${radius}${unit}，高${height}${unit}的圆柱体，体积为${volume.toFixed(4)}${unit}³。`,
      tips: [
        "圆柱体体积公式：π × r² × h",
        "圆柱体表面积公式：2π × r × (r + h)",
        "包含两个圆形底面",
        "侧面展开是矩形"
      ]
    };
  },

  /**
   * 计算立方体
   */
  calculateCube(side, unit) {
    const volume = side * side * side;
    const surfaceArea = 6 * side * side;

    return {
      main: {
        label: "体积",
        value: volume.toFixed(4),
        unit: `${unit}³`
      },
      details: [
        { label: "边长", value: side.toFixed(4), unit: unit },
        { label: "表面积", value: surfaceArea.toFixed(4), unit: `${unit}²` },
        { label: "体积", value: volume.toFixed(4), unit: `${unit}³` }
      ],
      explanation: `边长为${side}${unit}的立方体，体积为${volume.toFixed(4)}${unit}³。`,
      tips: [
        "立方体体积公式：边长³",
        "立方体表面积公式：6 × 边长²",
        "立方体有6个相等的正方形面",
        "立方体是特殊的长方体"
      ]
    };
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('几何计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value}${result.main.unit}`,
      path: `/calculators/math/geometry-calculator/index`,
      imageUrl: '/images/share/geometry-calculator.png'
    };
  }
});
