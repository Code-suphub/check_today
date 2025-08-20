/**
 * 装修计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('装修计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('decoration-calculator', {
        refactorStatus: 'in-progress',
        notes: '装修计算器页面已创建'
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
        id: "decoration-calculator",
        name: "装修计算器",
        description: "计算装修材料用量和费用，支持不同装修风格和材料选择",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "material", label: "材料用量计算" },
              { value: "cost", label: "装修费用预算" },
              { value: "paint", label: "油漆涂料计算" },
              { value: "flooring", label: "地板瓷砖计算" }
            ]
          },
          {
            name: "roomArea",
            label: "房间面积",
            type: "number",
            required: true,
            placeholder: "请输入房间面积",
            min: 10,
            max: 1000,
            help: "需要装修的房间面积，单位：平方米"
          },
          {
            name: "roomHeight",
            label: "房间高度",
            type: "number",
            required: false,
            placeholder: "请输入房间高度",
            min: 2.2,
            max: 6,
            step: 0.1,
            default: 2.8,
            help: "房间层高，用于计算墙面面积，单位：米"
          },
          {
            name: "decorationStyle",
            label: "装修风格",
            type: "select",
            required: false,
            placeholder: "请选择装修风格",
            options: [
              { value: "simple", label: "简约风格" },
              { value: "modern", label: "现代风格" },
              { value: "chinese", label: "中式风格" },
              { value: "european", label: "欧式风格" },
              { value: "luxury", label: "豪华风格" }
            ]
          },
          {
            name: "materialGrade",
            label: "材料档次",
            type: "select",
            required: false,
            placeholder: "请选择材料档次",
            options: [
              { value: "economy", label: "经济型" },
              { value: "standard", label: "标准型" },
              { value: "premium", label: "高档型" },
              { value: "luxury", label: "豪华型" }
            ]
          },
          {
            name: "includeLabor",
            label: "包含人工费",
            type: "switch",
            required: false,
            default: true,
            help: "是否在预算中包含人工费用"
          },
          {
            name: "region",
            label: "所在城市",
            type: "select",
            required: false,
            placeholder: "请选择城市",
            options: [
              { value: "tier1", label: "一线城市" },
              { value: "tier2", label: "二线城市" },
              { value: "tier3", label: "三线城市" },
              { value: "tier4", label: "四线城市" }
            ]
          },
          {
            name: "doorWindowArea",
            label: "门窗面积",
            type: "number",
            required: false,
            placeholder: "请输入门窗面积",
            min: 0,
            max: 100,
            help: "门窗总面积，用于扣除墙面面积，单位：平方米"
          }
        ],
        defaultValues: {
          calculationType: "cost",
          roomArea: "",
          roomHeight: 2.8,
          decorationStyle: "simple",
          materialGrade: "standard",
          includeLabor: true,
          region: "tier2",
          doorWindowArea: ""
        },
        help: "本计算器帮助您计算装修材料用量和费用预算，支持不同装修风格和材料档次"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算装修
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算装修:', formData);
      
      const result = await this.calculateDecoration(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('decoration-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '装修计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('decoration-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 装修计算逻辑
   */
  async calculateDecoration(formData) {
    const {
      calculationType,
      roomArea,
      roomHeight = 2.8,
      decorationStyle = 'simple',
      materialGrade = 'standard',
      includeLabor = true,
      region = 'tier2',
      doorWindowArea = 0
    } = formData;

    // 输入验证
    if (!roomArea || roomArea <= 0) {
      throw new Error('请输入有效的房间面积');
    }

    const area = parseFloat(roomArea);
    const height = parseFloat(roomHeight);
    const doorWindow = parseFloat(doorWindowArea);

    // 计算各种面积
    const floorArea = area;
    const wallArea = this.calculateWallArea(area, height, doorWindow);
    const ceilingArea = area;

    // 获取价格配置
    const priceConfig = this.getPriceConfig(materialGrade, region);
    const styleMultiplier = this.getStyleMultiplier(decorationStyle);

    let result;

    switch (calculationType) {
      case 'material':
        result = this.calculateMaterialUsage(floorArea, wallArea, ceilingArea);
        break;
      case 'cost':
        result = this.calculateDecorationCost(floorArea, wallArea, ceilingArea, priceConfig, styleMultiplier, includeLabor);
        break;
      case 'paint':
        result = this.calculatePaintUsage(wallArea, ceilingArea);
        break;
      case 'flooring':
        result = this.calculateFlooringUsage(floorArea);
        break;
      default:
        result = this.calculateDecorationCost(floorArea, wallArea, ceilingArea, priceConfig, styleMultiplier, includeLabor);
    }

    return {
      main: {
        label: calculationType === 'cost' ? "装修总费用" : "材料总用量",
        value: result.total.toFixed(2),
        unit: calculationType === 'cost' ? "元" : result.unit || ""
      },
      details: [
        { label: "房间面积", value: area.toFixed(1), unit: "㎡" },
        { label: "墙面面积", value: wallArea.toFixed(1), unit: "㎡" },
        { label: "顶面面积", value: ceilingArea.toFixed(1), unit: "㎡" },
        { label: "装修风格", value: this.getStyleName(decorationStyle) },
        { label: "材料档次", value: this.getGradeName(materialGrade) },
        ...result.details
      ],
      explanation: `${area}㎡房间，${this.getStyleName(decorationStyle)}装修，${this.getGradeName(materialGrade)}材料。${result.explanation}`,
      tips: [
        "材料用量建议增加5-10%损耗",
        "不同品牌材料价格差异较大",
        "建议多家比价选择性价比高的材料",
        result.tip || "装修前做好详细规划可节省费用",
        includeLabor ? "人工费占装修总费用的30-40%" : "人工费需要另外计算"
      ]
    };
  },

  /**
   * 计算墙面面积
   */
  calculateWallArea(roomArea, height, doorWindowArea) {
    // 假设房间为正方形，计算周长
    const sideLength = Math.sqrt(roomArea);
    const perimeter = sideLength * 4;
    const wallArea = perimeter * height - doorWindowArea;
    return Math.max(wallArea, 0);
  },

  /**
   * 计算材料用量
   */
  calculateMaterialUsage(floorArea, wallArea, ceilingArea) {
    const floorTiles = Math.ceil(floorArea * 1.05); // 5%损耗
    const wallTiles = Math.ceil(wallArea * 1.08); // 8%损耗
    const paint = Math.ceil((wallArea + ceilingArea) / 10); // 1桶漆约10㎡
    const cement = Math.ceil(floorArea * 0.02); // 每㎡约0.02吨水泥

    return {
      total: floorTiles + wallTiles,
      unit: "㎡",
      details: [
        { label: "地面瓷砖", value: floorTiles.toFixed(0), unit: "㎡" },
        { label: "墙面瓷砖", value: wallTiles.toFixed(0), unit: "㎡" },
        { label: "油漆涂料", value: paint.toFixed(0), unit: "桶" },
        { label: "水泥用量", value: cement.toFixed(2), unit: "吨" }
      ],
      explanation: "已包含合理损耗，建议适当备货"
    };
  },

  /**
   * 计算装修费用
   */
  calculateDecorationCost(floorArea, wallArea, ceilingArea, priceConfig, styleMultiplier, includeLabor) {
    const floorCost = floorArea * priceConfig.floor * styleMultiplier;
    const wallCost = wallArea * priceConfig.wall * styleMultiplier;
    const ceilingCost = ceilingArea * priceConfig.ceiling * styleMultiplier;
    const materialCost = floorCost + wallCost + ceilingCost;

    let laborCost = 0;
    if (includeLabor) {
      laborCost = materialCost * 0.4; // 人工费约为材料费的40%
    }

    const totalCost = materialCost + laborCost;

    return {
      total: totalCost,
      details: [
        { label: "地面费用", value: floorCost.toFixed(2), unit: "元" },
        { label: "墙面费用", value: wallCost.toFixed(2), unit: "元" },
        { label: "顶面费用", value: ceilingCost.toFixed(2), unit: "元" },
        { label: "材料小计", value: materialCost.toFixed(2), unit: "元" },
        ...(includeLabor ? [{ label: "人工费用", value: laborCost.toFixed(2), unit: "元" }] : [])
      ],
      explanation: `材料费${materialCost.toFixed(0)}元${includeLabor ? `，人工费${laborCost.toFixed(0)}元` : ''}`
    };
  },

  /**
   * 计算油漆用量
   */
  calculatePaintUsage(wallArea, ceilingArea) {
    const totalArea = wallArea + ceilingArea;
    const primer = Math.ceil(totalArea / 12); // 底漆覆盖率约12㎡/L
    const topcoat = Math.ceil(totalArea / 10); // 面漆覆盖率约10㎡/L

    return {
      total: primer + topcoat,
      unit: "L",
      details: [
        { label: "需涂刷面积", value: totalArea.toFixed(1), unit: "㎡" },
        { label: "底漆用量", value: primer.toFixed(0), unit: "L" },
        { label: "面漆用量", value: topcoat.toFixed(0), unit: "L" }
      ],
      explanation: "按标准涂刷厚度计算",
      tip: "实际用量可能因墙面平整度而有差异"
    };
  },

  /**
   * 计算地板用量
   */
  calculateFlooringUsage(floorArea) {
    const tiles = Math.ceil(floorArea * 1.05); // 5%损耗
    const packages = Math.ceil(tiles / 2.5); // 假设每包2.5㎡

    return {
      total: tiles,
      unit: "㎡",
      details: [
        { label: "地板面积", value: tiles.toFixed(1), unit: "㎡" },
        { label: "包装数量", value: packages.toFixed(0), unit: "包" }
      ],
      explanation: "已包含5%损耗",
      tip: "建议多备1-2包以备后续维修"
    };
  },

  /**
   * 获取价格配置
   */
  getPriceConfig(grade, region) {
    const basePrice = {
      economy: { floor: 80, wall: 60, ceiling: 40 },
      standard: { floor: 150, wall: 100, ceiling: 60 },
      premium: { floor: 250, wall: 180, ceiling: 100 },
      luxury: { floor: 400, wall: 300, ceiling: 150 }
    };

    const regionMultiplier = {
      tier1: 1.3,
      tier2: 1.0,
      tier3: 0.8,
      tier4: 0.6
    };

    const base = basePrice[grade] || basePrice.standard;
    const multiplier = regionMultiplier[region] || 1.0;

    return {
      floor: base.floor * multiplier,
      wall: base.wall * multiplier,
      ceiling: base.ceiling * multiplier
    };
  },

  /**
   * 获取风格系数
   */
  getStyleMultiplier(style) {
    const multipliers = {
      simple: 1.0,
      modern: 1.2,
      chinese: 1.3,
      european: 1.4,
      luxury: 1.6
    };
    return multipliers[style] || 1.0;
  },

  /**
   * 获取风格名称
   */
  getStyleName(style) {
    const names = {
      simple: '简约风格',
      modern: '现代风格',
      chinese: '中式风格',
      european: '欧式风格',
      luxury: '豪华风格'
    };
    return names[style] || style;
  },

  /**
   * 获取档次名称
   */
  getGradeName(grade) {
    const names = {
      economy: '经济型',
      standard: '标准型',
      premium: '高档型',
      luxury: '豪华型'
    };
    return names[grade] || grade;
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('装修计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value}${result.main.unit}`,
      path: `/calculators/lifestyle/decoration-calculator/index`,
      imageUrl: '/images/share/decoration-calculator.png'
    };
  }
});
