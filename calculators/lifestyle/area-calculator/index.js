/**
 * 房屋面积计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('房屋面积计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('area-calculator', {
        refactorStatus: 'in-progress',
        notes: '房屋面积计算器页面已创建'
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
        id: "area-calculator",
        name: "房屋面积计算器",
        description: "计算房屋各种面积，包括建筑面积、使用面积、公摊面积等",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "room_area", label: "房间面积计算" },
              { value: "building_area", label: "建筑面积分析" },
              { value: "shared_area", label: "公摊面积计算" },
              { value: "usable_area", label: "使用面积计算" },
              { value: "carpet_area", label: "地毯面积计算" },
              { value: "renovation_area", label: "装修面积计算" }
            ]
          },
          {
            name: "roomShape",
            label: "房间形状",
            type: "select",
            required: false,
            placeholder: "请选择房间形状",
            options: [
              { value: "rectangle", label: "长方形" },
              { value: "square", label: "正方形" },
              { value: "circle", label: "圆形" },
              { value: "triangle", label: "三角形" },
              { value: "trapezoid", label: "梯形" },
              { value: "irregular", label: "不规则形状" }
            ],
            default: "rectangle"
          },
          {
            name: "length",
            label: "长度",
            type: "number",
            required: false,
            placeholder: "请输入长度",
            min: 0.1,
            max: 100,
            step: 0.01,
            unit: "米",
            help: "房间的长度尺寸"
          },
          {
            name: "width",
            label: "宽度",
            type: "number",
            required: false,
            placeholder: "请输入宽度",
            min: 0.1,
            max: 100,
            step: 0.01,
            unit: "米",
            help: "房间的宽度尺寸"
          },
          {
            name: "height",
            label: "高度",
            type: "number",
            required: false,
            placeholder: "请输入高度",
            min: 1.5,
            max: 10,
            step: 0.01,
            unit: "米",
            help: "房间的高度尺寸"
          },
          {
            name: "radius",
            label: "半径",
            type: "number",
            required: false,
            placeholder: "请输入半径",
            min: 0.1,
            max: 50,
            step: 0.01,
            unit: "米",
            help: "圆形房间的半径"
          },
          {
            name: "side1",
            label: "边长1",
            type: "number",
            required: false,
            placeholder: "请输入第一条边长",
            min: 0.1,
            max: 100,
            step: 0.01,
            unit: "米"
          },
          {
            name: "side2",
            label: "边长2",
            type: "number",
            required: false,
            placeholder: "请输入第二条边长",
            min: 0.1,
            max: 100,
            step: 0.01,
            unit: "米"
          },
          {
            name: "side3",
            label: "边长3",
            type: "number",
            required: false,
            placeholder: "请输入第三条边长",
            min: 0.1,
            max: 100,
            step: 0.01,
            unit: "米"
          },
          {
            name: "buildingArea",
            label: "建筑面积",
            type: "number",
            required: false,
            placeholder: "请输入建筑面积",
            min: 10,
            max: 1000,
            step: 0.01,
            unit: "平方米",
            help: "房屋的建筑面积"
          },
          {
            name: "sharedRatio",
            label: "公摊系数",
            type: "number",
            required: false,
            placeholder: "请输入公摊系数",
            min: 0.05,
            max: 0.35,
            step: 0.01,
            default: 0.2,
            help: "公摊面积占建筑面积的比例"
          },
          {
            name: "roomCount",
            label: "房间数量",
            type: "number",
            required: false,
            placeholder: "请输入房间数量",
            min: 1,
            max: 20,
            default: 1,
            help: "需要计算的房间数量"
          },
          {
            name: "floorType",
            label: "地面类型",
            type: "select",
            required: false,
            placeholder: "请选择地面类型",
            options: [
              { value: "tile", label: "瓷砖" },
              { value: "wood", label: "木地板" },
              { value: "carpet", label: "地毯" },
              { value: "marble", label: "大理石" },
              { value: "concrete", label: "水泥" }
            ],
            default: "tile"
          },
          {
            name: "includeWalls",
            label: "包含墙面",
            type: "switch",
            required: false,
            default: false,
            help: "是否计算墙面面积"
          },
          {
            name: "includeCeiling",
            label: "包含天花板",
            type: "switch",
            required: false,
            default: false,
            help: "是否计算天花板面积"
          }
        ],
        defaultValues: {
          calculationType: "room_area",
          roomShape: "rectangle",
          length: "",
          width: "",
          height: "",
          radius: "",
          side1: "",
          side2: "",
          side3: "",
          buildingArea: "",
          sharedRatio: "0.2",
          roomCount: "1",
          floorType: "tile",
          includeWalls: false,
          includeCeiling: false
        },
        help: "本工具可以计算各种房屋面积，适用于装修、购房等场景"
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
      console.log('开始计算房屋面积:', formData);
      const result = await this.calculateArea(formData);
      refactorTracker.updateCalculatorStatus('area-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '房屋面积计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('area-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateArea(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'room_area':
        return this.calculateRoomArea(formData);
      case 'building_area':
        return this.analyzeBuildingArea(formData);
      case 'shared_area':
        return this.calculateSharedArea(formData);
      case 'usable_area':
        return this.calculateUsableArea(formData);
      case 'carpet_area':
        return this.calculateCarpetArea(formData);
      case 'renovation_area':
        return this.calculateRenovationArea(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateRoomArea(formData) {
    const { roomShape, length, width, radius, side1, side2, side3, roomCount } = formData;
    
    let area = 0;
    let perimeter = 0;
    let formula = '';

    switch (roomShape) {
      case 'rectangle':
        if (!length || !width) {
          throw new Error('请输入长度和宽度');
        }
        const l = parseFloat(length);
        const w = parseFloat(width);
        area = l * w;
        perimeter = 2 * (l + w);
        formula = `面积 = 长 × 宽 = ${l} × ${w} = ${area.toFixed(2)}平方米`;
        break;
        
      case 'square':
        if (!length) {
          throw new Error('请输入边长');
        }
        const side = parseFloat(length);
        area = side * side;
        perimeter = 4 * side;
        formula = `面积 = 边长² = ${side}² = ${area.toFixed(2)}平方米`;
        break;
        
      case 'circle':
        if (!radius) {
          throw new Error('请输入半径');
        }
        const r = parseFloat(radius);
        area = Math.PI * r * r;
        perimeter = 2 * Math.PI * r;
        formula = `面积 = π × 半径² = π × ${r}² = ${area.toFixed(2)}平方米`;
        break;
        
      case 'triangle':
        if (!side1 || !side2 || !side3) {
          throw new Error('请输入三条边长');
        }
        const a = parseFloat(side1);
        const b = parseFloat(side2);
        const c = parseFloat(side3);
        
        // 使用海伦公式
        const s = (a + b + c) / 2;
        area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
        perimeter = a + b + c;
        formula = `面积 = √[s(s-a)(s-b)(s-c)] = ${area.toFixed(2)}平方米`;
        break;
        
      default:
        throw new Error('暂不支持该形状的计算');
    }

    const totalArea = area * parseInt(roomCount);
    const totalPerimeter = perimeter * parseInt(roomCount);

    return {
      main: { label: "房间面积", value: totalArea.toFixed(2), unit: "平方米" },
      details: [
        { label: "房间形状", value: this.getShapeName(roomShape) },
        { label: "单个面积", value: area.toFixed(2), unit: "平方米" },
        { label: "单个周长", value: perimeter.toFixed(2), unit: "米" },
        { label: "房间数量", value: roomCount.toString(), unit: "个" },
        { label: "总面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "总周长", value: totalPerimeter.toFixed(2), unit: "米" },
        { label: "计算公式", value: formula }
      ],
      explanation: `${this.getShapeName(roomShape)}房间面积为${totalArea.toFixed(2)}平方米。`,
      tips: [
        "测量时要确保尺寸准确",
        "不规则房间可分割成规则图形计算",
        "考虑门窗等开口面积",
        "预留5-10%的损耗量"
      ]
    };
  },

  analyzeBuildingArea(formData) {
    const { buildingArea, sharedRatio } = formData;
    
    if (!buildingArea) {
      throw new Error('请输入建筑面积');
    }

    const totalArea = parseFloat(buildingArea);
    const sharedPercent = parseFloat(sharedRatio);
    const sharedArea = totalArea * sharedPercent;
    const usableArea = totalArea - sharedArea;
    const efficiency = (usableArea / totalArea) * 100;

    // 计算各功能区域面积估算
    const livingRoom = usableArea * 0.35;
    const bedrooms = usableArea * 0.4;
    const kitchen = usableArea * 0.1;
    const bathroom = usableArea * 0.1;
    const other = usableArea * 0.05;

    return {
      main: { label: "使用面积", value: usableArea.toFixed(2), unit: "平方米" },
      details: [
        { label: "建筑面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "公摊面积", value: sharedArea.toFixed(2), unit: "平方米" },
        { label: "使用面积", value: usableArea.toFixed(2), unit: "平方米" },
        { label: "公摊系数", value: (sharedPercent * 100).toFixed(1), unit: "%" },
        { label: "得房率", value: efficiency.toFixed(1), unit: "%" },
        { label: "客厅面积", value: livingRoom.toFixed(1), unit: "平方米" },
        { label: "卧室面积", value: bedrooms.toFixed(1), unit: "平方米" },
        { label: "厨房面积", value: kitchen.toFixed(1), unit: "平方米" },
        { label: "卫生间面积", value: bathroom.toFixed(1), unit: "平方米" }
      ],
      explanation: `建筑面积${totalArea.toFixed(2)}平方米，得房率${efficiency.toFixed(1)}%。`,
      tips: [
        "得房率越高越划算",
        "公摊系数一般在15-25%",
        "高层住宅公摊相对较高",
        "注意查看公摊明细"
      ]
    };
  },

  calculateSharedArea(formData) {
    const { buildingArea, sharedRatio } = formData;
    
    if (!buildingArea) {
      throw new Error('请输入建筑面积');
    }

    const totalArea = parseFloat(buildingArea);
    const sharedPercent = parseFloat(sharedRatio);
    const sharedArea = totalArea * sharedPercent;
    const usableArea = totalArea - sharedArea;

    // 公摊面积构成分析
    const elevator = sharedArea * 0.3;
    const stairway = sharedArea * 0.25;
    const corridor = sharedArea * 0.2;
    const lobby = sharedArea * 0.15;
    const equipment = sharedArea * 0.1;

    const assessment = this.assessSharedRatio(sharedPercent);

    return {
      main: { label: "公摊面积", value: sharedArea.toFixed(2), unit: "平方米" },
      details: [
        { label: "建筑面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "公摊面积", value: sharedArea.toFixed(2), unit: "平方米" },
        { label: "公摊系数", value: (sharedPercent * 100).toFixed(1), unit: "%" },
        { label: "评估结果", value: assessment },
        { label: "电梯间", value: elevator.toFixed(1), unit: "平方米" },
        { label: "楼梯间", value: stairway.toFixed(1), unit: "平方米" },
        { label: "走廊", value: corridor.toFixed(1), unit: "平方米" },
        { label: "大堂", value: lobby.toFixed(1), unit: "平方米" },
        { label: "设备间", value: equipment.toFixed(1), unit: "平方米" }
      ],
      explanation: `公摊面积${sharedArea.toFixed(2)}平方米，公摊系数${(sharedPercent * 100).toFixed(1)}%。`,
      tips: [
        "多层住宅公摊一般8-15%",
        "小高层住宅公摊一般10-20%",
        "高层住宅公摊一般15-25%",
        "超高层住宅公摊可达25-30%"
      ]
    };
  },

  calculateUsableArea(formData) {
    const { buildingArea, sharedRatio } = formData;
    
    if (!buildingArea) {
      throw new Error('请输入建筑面积');
    }

    const totalArea = parseFloat(buildingArea);
    const sharedPercent = parseFloat(sharedRatio);
    const sharedArea = totalArea * sharedPercent;
    const usableArea = totalArea - sharedArea;

    // 使用面积细分
    const netArea = usableArea * 0.85; // 净使用面积（扣除墙体）
    const wallArea = usableArea * 0.15; // 内墙面积

    // 功能区域建议分配
    const rooms = this.calculateRoomAllocation(usableArea);

    return {
      main: { label: "使用面积", value: usableArea.toFixed(2), unit: "平方米" },
      details: [
        { label: "建筑面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "使用面积", value: usableArea.toFixed(2), unit: "平方米" },
        { label: "净使用面积", value: netArea.toFixed(2), unit: "平方米" },
        { label: "内墙面积", value: wallArea.toFixed(2), unit: "平方米" },
        { label: "客厅建议", value: rooms.living, unit: "平方米" },
        { label: "主卧建议", value: rooms.masterBed, unit: "平方米" },
        { label: "次卧建议", value: rooms.secondBed, unit: "平方米" },
        { label: "厨房建议", value: rooms.kitchen, unit: "平方米" },
        { label: "卫生间建议", value: rooms.bathroom, unit: "平方米" }
      ],
      explanation: `使用面积${usableArea.toFixed(2)}平方米，可合理规划各功能区域。`,
      tips: [
        "使用面积是实际可用空间",
        "合理规划功能区域很重要",
        "考虑家具摆放和通道空间",
        "预留储物和活动空间"
      ]
    };
  },

  calculateCarpetArea(formData) {
    const { length, width, roomCount, floorType } = formData;
    
    if (!length || !width) {
      throw new Error('请输入房间长度和宽度');
    }

    const l = parseFloat(length);
    const w = parseFloat(width);
    const count = parseInt(roomCount);
    
    const roomArea = l * w;
    const totalArea = roomArea * count;
    
    // 根据地面类型计算损耗
    const wastageRates = {
      tile: 0.05,
      wood: 0.08,
      carpet: 0.1,
      marble: 0.03,
      concrete: 0.02
    };
    
    const wastageRate = wastageRates[floorType] || 0.05;
    const wastageArea = totalArea * wastageRate;
    const totalWithWastage = totalArea + wastageArea;
    
    // 材料用量计算
    const materials = this.calculateMaterials(totalWithWastage, floorType);

    return {
      main: { label: "地面面积", value: totalWithWastage.toFixed(2), unit: "平方米" },
      details: [
        { label: "净面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "损耗面积", value: wastageArea.toFixed(2), unit: "平方米" },
        { label: "总需面积", value: totalWithWastage.toFixed(2), unit: "平方米" },
        { label: "损耗率", value: (wastageRate * 100).toFixed(1), unit: "%" },
        { label: "地面类型", value: this.getFloorTypeName(floorType) },
        { label: "材料用量", value: materials.quantity.toString(), unit: materials.unit },
        { label: "预估费用", value: materials.cost.toFixed(0), unit: "元" }
      ],
      explanation: `${this.getFloorTypeName(floorType)}地面总面积${totalWithWastage.toFixed(2)}平方米（含损耗）。`,
      tips: [
        "不同材料损耗率不同",
        "复杂造型损耗会增加",
        "建议多采购5-10%备用",
        "考虑后期维修更换需求"
      ]
    };
  },

  calculateRenovationArea(formData) {
    const { length, width, height, includeWalls, includeCeiling, roomCount } = formData;
    
    if (!length || !width || !height) {
      throw new Error('请输入房间的长、宽、高');
    }

    const l = parseFloat(length);
    const w = parseFloat(width);
    const h = parseFloat(height);
    const count = parseInt(roomCount);

    // 地面面积
    const floorArea = l * w;
    
    // 墙面面积（扣除门窗）
    const wallArea = includeWalls ? 2 * (l + w) * h * 0.85 : 0; // 85%考虑门窗
    
    // 天花板面积
    const ceilingArea = includeCeiling ? l * w : 0;
    
    const totalArea = (floorArea + wallArea + ceilingArea) * count;
    
    // 装修材料估算
    const renovation = this.calculateRenovationMaterials(floorArea, wallArea, ceilingArea, count);

    return {
      main: { label: "装修面积", value: totalArea.toFixed(2), unit: "平方米" },
      details: [
        { label: "地面面积", value: (floorArea * count).toFixed(2), unit: "平方米" },
        { label: "墙面面积", value: (wallArea * count).toFixed(2), unit: "平方米" },
        { label: "天花板面积", value: (ceilingArea * count).toFixed(2), unit: "平方米" },
        { label: "总装修面积", value: totalArea.toFixed(2), unit: "平方米" },
        { label: "地砖用量", value: renovation.tiles.toString(), unit: "平方米" },
        { label: "涂料用量", value: renovation.paint.toString(), unit: "升" },
        { label: "腻子用量", value: renovation.putty.toString(), unit: "公斤" },
        { label: "预估总价", value: renovation.totalCost.toFixed(0), unit: "元" }
      ],
      explanation: `装修总面积${totalArea.toFixed(2)}平方米，包含地面、墙面、天花板。`,
      tips: [
        "墙面面积已扣除门窗",
        "材料用量含5-10%损耗",
        "价格仅供参考",
        "建议找专业人士测量"
      ]
    };
  },

  // 辅助方法
  getShapeName(shape) {
    const names = {
      rectangle: '长方形',
      square: '正方形',
      circle: '圆形',
      triangle: '三角形',
      trapezoid: '梯形',
      irregular: '不规则形状'
    };
    return names[shape] || shape;
  },

  getFloorTypeName(type) {
    const names = {
      tile: '瓷砖',
      wood: '木地板',
      carpet: '地毯',
      marble: '大理石',
      concrete: '水泥'
    };
    return names[type] || type;
  },

  assessSharedRatio(ratio) {
    if (ratio < 0.1) return '很低（多层住宅）';
    if (ratio < 0.15) return '较低（小高层）';
    if (ratio < 0.2) return '正常（高层住宅）';
    if (ratio < 0.25) return '较高（超高层）';
    return '很高（需要注意）';
  },

  calculateRoomAllocation(usableArea) {
    return {
      living: (usableArea * 0.35).toFixed(1),
      masterBed: (usableArea * 0.25).toFixed(1),
      secondBed: (usableArea * 0.15).toFixed(1),
      kitchen: (usableArea * 0.1).toFixed(1),
      bathroom: (usableArea * 0.1).toFixed(1)
    };
  },

  calculateMaterials(area, type) {
    const prices = {
      tile: 80,
      wood: 150,
      carpet: 60,
      marble: 200,
      concrete: 30
    };
    
    const price = prices[type] || 80;
    const quantity = Math.ceil(area);
    const cost = quantity * price;
    
    return {
      quantity,
      unit: '平方米',
      cost
    };
  },

  calculateRenovationMaterials(floor, wall, ceiling, count) {
    const tiles = Math.ceil(floor * count * 1.05); // 5%损耗
    const paint = Math.ceil((wall + ceiling) * count * 0.3); // 每平米0.3升
    const putty = Math.ceil((wall + ceiling) * count * 1.5); // 每平米1.5公斤
    
    const tileCost = tiles * 80;
    const paintCost = paint * 25;
    const puttyCost = putty * 8;
    const totalCost = tileCost + paintCost + puttyCost;
    
    return {
      tiles,
      paint,
      putty,
      totalCost
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('房屋面积计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/area-calculator/index`,
      imageUrl: '/images/share/area-calculator.png'
    };
  }
});
