/**
 * 生活实用计算器服务
 * 提供各种生活实用计算功能
 */

const configManager = require('./config-manager');
const validator = require('../utils/validator');
const formatter = require('../utils/formatter');
const mathUtil = require('../utils/math-util');

class CalculatorLifestyle {
  constructor(configManagerInstance = null) {
    this.configManager = configManagerInstance || configManager;
    this.validator = validator;
    this.formatter = formatter;
    this.mathUtil = mathUtil;
    
    // 添加历史记录和缓存功能
    this.history = [];
    this.maxHistorySize = 100;
    this.cache = new Map();
    this.maxCacheSize = 50;
  }

  /**
   * 添加到历史记录
   * @param {Object} result - 计算结果
   */
  addToHistory(result) {
    const historyItem = {
      ...result,
      timestamp: Date.now()
    };
    
    this.history.unshift(historyItem);
    
    // 限制历史记录大小
    if (this.history.length > this.maxHistorySize) {
      this.history = this.history.slice(0, this.maxHistorySize);
    }
  }

  /**
   * 获取计算历史
   * @returns {Array} 历史记录数组
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * 清除计算历史
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * 清除计算缓存
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * 初始化计算器
   */
  async initialize() {
    // 预加载常用配置
    try {
      await this.configManager.getConfig('lifestyle/electricity');
      await this.configManager.getConfig('lifestyle/health');
      await this.configManager.getConfig('lifestyle/renovation');
      await this.configManager.getConfig('lifestyle/education');
    } catch (error) {
      console.warn('配置加载失败:', error.message);
    }
  }

  /**
   * 计算电费
   * @param {Object} params - 计算参数
   * @param {number} params.monthlyUsage - 月用电量（度）
   * @param {string} params.region - 地区
   * @param {string} params.priceType - 价格类型（tiered/peak_valley）
   * @param {number} params.peakUsage - 峰时用电量（峰谷电价时使用）
   * @param {number} params.valleyUsage - 谷时用电量（峰谷电价时使用）
   * @returns {Object} 计算结果
   */
  async calculateElectricityBill(params) {
    // 参数验证
    this.validateElectricityParams(params);

    const config = await this.configManager.getConfig('lifestyle/electricity');
    
    // 获取地区配置
    const regionConfig = config.regions ? config.regions[params.region] : null;
    
    // 如果没有找到配置，使用默认配置
    if (!regionConfig) {
      console.warn(`No electricity config found for region: ${params.region}, using default`);
      return this.calculateWithDefaultConfig(params);
    }

    let result;
    if (params.priceType === 'peak_valley') {
      result = this.calculatePeakValleyElectricity(params, regionConfig);
    } else {
      result = this.calculateTieredElectricity(params, regionConfig);
    }

    // 添加到历史记录
    this.addToHistory({
      type: 'electricity',
      params,
      result,
      timestamp: Date.now()
    });

    return result;
  }

  /**
   * 使用默认配置计算电费
   */
  calculateWithDefaultConfig(params) {
    const { monthlyUsage, priceType } = params;
    
    if (priceType === 'peak_valley') {
      // 简单的峰谷电价计算
      const peakUsage = monthlyUsage * 0.7; // 假设70%是峰时用电
      const valleyUsage = monthlyUsage * 0.3; // 假设30%是谷时用电
      
      const peakPrice = 0.6;
      const valleyPrice = 0.3;
      
      const peakBill = peakUsage * peakPrice;
      const valleyBill = valleyUsage * valleyPrice;
      const totalBill = peakBill + valleyBill;
      
      return {
        totalBill: parseFloat(totalBill.toFixed(2)),
        peakBill: parseFloat(peakBill.toFixed(2)),
        valleyBill: parseFloat(valleyBill.toFixed(2)),
        peakUsage: parseFloat(peakUsage.toFixed(2)),
        valleyUsage: parseFloat(valleyUsage.toFixed(2)),
        peakPrice,
        valleyPrice
      };
    } else {
      // 简单的阶梯电价计算
      let totalBill = 0;
      let remainingUsage = monthlyUsage;
      const breakdown = [];
      
      const tiers = [
        { tier: 1, limit: 240, rate: 0.5 },
        { tier: 2, limit: 160, rate: 0.55 },
        { tier: 3, limit: null, rate: 0.8 }
      ];
      
      for (const tier of tiers) {
        if (remainingUsage <= 0) break;
        
        const tierUsage = Math.min(remainingUsage, tier.limit || remainingUsage);
        const tierCost = tierUsage * tier.rate;
        
        totalBill += tierCost;
        remainingUsage -= tierUsage;
        
        breakdown.push({
          tier: tier.tier,
          usage: parseFloat(tierUsage.toFixed(2)),
          rate: tier.rate,
          cost: parseFloat(tierCost.toFixed(2))
        });
      }
      
      return {
        totalBill: parseFloat(totalBill.toFixed(2)),
        breakdown,
        monthlyUsage
      };
    }
  }

  /**
   * 获取默认电费配置
   */
  getDefaultElectricityConfig(region) {
    const defaultConfigs = {
      beijing: {
        residential: {
          tiers: [
            { tier: 1, limit: 210, rate: 0.4883 },
            { tier: 2, limit: 190, rate: 0.5383 },
            { tier: 3, limit: null, rate: 0.7883 }
          ],
          peak_valley: {
            peak: 0.617,
            valley: 0.307
          }
        }
      },
      shanghai: {
        residential: {
          tiers: [
            { tier: 1, limit: 260, rate: 0.617 },
            { tier: 2, limit: 140, rate: 0.667 },
            { tier: 3, limit: null, rate: 0.917 }
          ],
          peak_valley: {
            peak: 0.617,
            valley: 0.307
          }
        }
      }
    };

    return defaultConfigs[region] || defaultConfigs.beijing;
  }

  /**
   * 计算阶梯电价
   */
  calculateTieredElectricity(params, regionConfig) {
    const { monthlyUsage } = params;
    const tiers = regionConfig.tiered ? regionConfig.tiered.tiers : regionConfig.residential.tiers;
    
    let totalCost = 0;
    let remainingUsage = monthlyUsage;
    const breakdown = [];

    for (const tier of tiers) {
      if (remainingUsage <= 0) break;

      const tierUsage = Math.min(remainingUsage, tier.max || remainingUsage);
      const tierCost = tierUsage * tier.price;
      
      totalCost += tierCost;
      remainingUsage -= tierUsage;

      breakdown.push({
        tier: breakdown.length + 1,
        usage: parseFloat(tierUsage.toFixed(2)),
        rate: tier.price,
        cost: parseFloat(tierCost.toFixed(2))
      });
    }

    return {
      totalBill: parseFloat(totalCost.toFixed(2)),
      breakdown,
      monthlyUsage
    };
  }

  /**
   * 计算峰谷电价
   */
  calculatePeakValleyElectricity(params, regionConfig) {
    const { monthlyUsage, peakUsage, valleyUsage } = params;
    
    // 如果没有提供峰谷用电量，按比例分配
    let actualPeakUsage = peakUsage;
    let actualValleyUsage = valleyUsage;
    
    if (!actualPeakUsage || !actualValleyUsage) {
      actualPeakUsage = monthlyUsage * 0.7; // 默认70%峰时
      actualValleyUsage = monthlyUsage * 0.3; // 默认30%谷时
    }
    
    const peakConfig = regionConfig.peak_valley ? regionConfig.peak_valley.peak : regionConfig.residential.peak_valley.peak;
    const valleyConfig = regionConfig.peak_valley ? regionConfig.peak_valley.valley : regionConfig.residential.peak_valley.valley;
    
    const peakPrice = typeof peakConfig === 'object' ? peakConfig.price : peakConfig;
    const valleyPrice = typeof valleyConfig === 'object' ? valleyConfig.price : valleyConfig;
    
    const peakBill = actualPeakUsage * peakPrice;
    const valleyBill = actualValleyUsage * valleyPrice;
    const totalBill = peakBill + valleyBill;

    return {
      totalBill: parseFloat(totalBill.toFixed(2)),
      peakBill: parseFloat(peakBill.toFixed(2)),
      valleyBill: parseFloat(valleyBill.toFixed(2)),
      peakUsage: parseFloat(actualPeakUsage.toFixed(2)),
      valleyUsage: parseFloat(actualValleyUsage.toFixed(2)),
      peakPrice,
      valleyPrice
    };
  }

  /**
   * 计算空调费用
   * @param {Object} params - 计算参数
   * @param {number} params.power - 空调功率（可为W或kW，自动识别；定频使用）
   * @param {number} params.powerMin - 变频最小功率（W或kW，自动识别；变频使用）
   * @param {number} params.powerMax - 变频最大功率（W或kW，自动识别；变频使用）
   * @param {number} params.hoursPerDay - 每天使用小时数
   * @param {number} params.daysPerMonth - 每月使用天数
   * @param {number} params.electricityRate - 电价（元/度）
   * @param {('fixed'|'inverter')} [params.acType] - 空调类型
   * @param {('cooling'|'heating')} [params.mode] - 模式：制冷/制热
   * @param {number} [params.efficiency] - 能效值（制冷EER/SEER，制热COP），可选
   * @param {number} [params.roomSize] - 房间面积（㎡），高级选项
   * @returns {Object} 计算结果
   */
  calculateAirConditioningCost(params) {
    // 参数验证
    this.validateAirConditioningParams(params);

    const acType = params.acType === 'inverter' ? 'inverter' : 'fixed';
    const mode = params.mode === 'heating' ? 'heating' : 'cooling';

    const efficiency = typeof params.efficiency === 'number' && params.efficiency > 0
      ? params.efficiency
      : (mode === 'heating' ? 3.0 : 3.5);

    const hoursPerDay = Number(params.hoursPerDay);
    const daysPerMonth = Number(params.daysPerMonth);
    const electricityRate = Number(params.electricityRate);
    const roomSize = typeof params.roomSize === 'number' && params.roomSize > 0 ? params.roomSize : null;
    const setTemp = typeof params.setTemp === 'number' ? params.setTemp : (mode === 'heating' ? 22 : 26);
    const outdoorTemp = typeof params.outdoorTemp === 'number' ? params.outdoorTemp : (mode === 'heating' ? 5 : 33);
    const insulation = params.insulation || 'normal'; // poor/normal/good

    // 单位自适应：>20 认为是 W，转换为 kW；否则认为已是 kW
    const toKW = (val) => {
      if (typeof val !== 'number' || isNaN(val)) return 0;
      return val > 20 ? val / 1000 : val;
    };

    // 向后兼容：若未启用高级参数，则采用简单乘法模型
    const hasProvided = (key) => Object.prototype.hasOwnProperty.call(params, key);
    const advancedEnabled = (params.acType === 'inverter') || hasProvided('mode') || hasProvided('powerMin') || hasProvided('powerMax') || hasProvided('roomSize') || params.advancedModel === true;

    // 效率等级映射（经验）：>=4.5 一级，>=3.5 二级，>=2.6 三级，否则 四级
    const getEfficiencyRating = (val) => {
      if (val >= 4.5) return '一级';
      if (val >= 3.5) return '二级';
      if (val >= 2.6) return '三级';
      return '四级';
    };

    if (!advancedEnabled && acType === 'fixed') {
      const ratedKW = toKW(Number(params.power));
      const monthlyUsage = this.mathUtil.round(ratedKW * hoursPerDay * daysPerMonth, 2);
      const monthlyCost = this.mathUtil.round(monthlyUsage * electricityRate, 2);
      const dailyCost = this.mathUtil.round((monthlyCost / daysPerMonth), 2);
      const hourlyCost = this.mathUtil.round((monthlyCost / (daysPerMonth * hoursPerDay)), 2);
      const yearlyCost = this.mathUtil.round(monthlyCost * 12, 2);
      const result = {
        acType,
        mode,
        efficiency: this.mathUtil.round(efficiency, 2),
        efficiencyRating: getEfficiencyRating(efficiency),
        monthlyUsage,
        monthlyCost,
        yearlyCost,
        dailyCost,
        hourlyCost
      };
      this.addToHistory({ type: 'airConditioning', params, result, timestamp: Date.now() });
      return result;
    }

    // 负载与两阶段模型参数（简化假设）
    // 初始快速降温/升温阶段：默认占用 20% 的时长（最多1小时）
    let initialHours = Math.min(1, this.mathUtil.round(hoursPerDay * 0.2, 2));
    let maintenanceHours = Math.max(0, this.mathUtil.round(hoursPerDay - initialHours, 2));

    // 区分类型计算功率
    let ratedKW = 0;
    let minKW = 0;
    let maxKW = 0;
    if (acType === 'fixed') {
      ratedKW = toKW(Number(params.power));
    } else {
      minKW = toKW(Number(params.powerMin || params.minPower || params.min || 0));
      maxKW = toKW(Number(params.powerMax || params.maxPower || params.max || 0));
      // 兜底：如果只给了一个功率，认为是额定功率
      if ((!minKW || !maxKW) && params.power) {
        const kw = toKW(Number(params.power));
        minKW = minKW || this.mathUtil.round(kw * 0.35, 3);
        maxKW = maxKW || kw;
      }
      // 合法化
      if (minKW > maxKW) {
        const t = minKW; minKW = maxKW; maxKW = t;
      }
    }

    // 房间面积与温差/保温对负载的影响（简化）：
    // 经验上 1kW 制冷/制热能力可覆盖约 20~30㎡，取中值 25㎡，并考虑能效
    // 这里用电功率近似容量：capacityKW ≈ electricalKW * efficiencyFactor
    const electricalKW = acType === 'fixed' ? ratedKW : maxKW;
    const capacityKW = electricalKW * (efficiency / (mode === 'heating' ? 3.0 : 3.5));
    const recommendedArea = capacityKW > 0 ? capacityKW * 25 : 0; // 25㎡/kW
    let loadFactor = 1.0;
    if (roomSize && recommendedArea > 0) {
      loadFactor = this.mathUtil.round(Math.max(0.7, Math.min(1.3, roomSize / recommendedArea)), 2);
    }
    // 温差影响：温差越大负载越高，基准 ΔT = 7℃(制冷)/15℃(制热)
    const deltaT = Math.max(0, (mode === 'heating' ? (setTemp - outdoorTemp) : (outdoorTemp - setTemp)));
    const baselineDeltaT = mode === 'heating' ? 15 : 7;
    const deltaTFactor = Math.max(0.7, Math.min(1.5, deltaT / baselineDeltaT || 1));
    loadFactor = this.mathUtil.round(loadFactor * deltaTFactor, 2);
    // 保温等级：差1.15、普通1.0、好0.85
    const insulationFactor = insulation === 'poor' ? 1.15 : (insulation === 'good' ? 0.85 : 1.0);
    loadFactor = this.mathUtil.round(loadFactor * insulationFactor, 2);

    // 维护阶段平均功率系数
    // 定频：周期性启停，平均占空比 ~0.5，按负载调整
    // 变频：进入稳态后按负载在[min,max]之间运行，基线靠近下限
    let maintenanceKW = 0;
    let initialKW = 0;

    if (acType === 'fixed') {
      initialKW = ratedKW; // 启动阶段满载
      const baseDuty = 0.5; // 基线占空比
      const duty = Math.max(0.3, Math.min(0.9, baseDuty * loadFactor * (mode === 'heating' ? 1.1 : 1.0)));
      maintenanceKW = ratedKW * duty;
    } else {
      initialKW = maxKW; // 启动阶段接近上限
      // 负载在 [min,max] 之间线性插值，偏向 0.45
      const alpha = Math.max(0.2, Math.min(0.8, 0.45 * loadFactor * (mode === 'heating' ? 1.1 : 1.0)));
      maintenanceKW = this.mathUtil.round(minKW + (maxKW - minKW) * alpha, 3);
    }

    // 能效修正：更高能效在同等负载下耗电更低（用一个温和的系数，仅修正维护阶段）
    const efficiencyRef = mode === 'heating' ? 3.0 : 3.5;
    const efficiencyFactor = Math.max(0.6, Math.min(1.2, efficiencyRef / efficiency));
    maintenanceKW = this.mathUtil.round(maintenanceKW * efficiencyFactor, 3);

    // 风机/循环泵等附加功率，经验 40~120W，按面积/类型估算
    const auxKW = this.mathUtil.round(Math.min(0.12, Math.max(0.04, (roomSize ? roomSize * 0.002 : 0.06))), 3);

    // 每日耗电量（kWh）
    const dailyKWh = this.mathUtil.round(initialKW * initialHours + maintenanceKW * maintenanceHours + auxKW * hoursPerDay, 3);
    const monthlyUsage = this.mathUtil.round(dailyKWh * daysPerMonth, 2);
    const monthlyCost = this.mathUtil.round(monthlyUsage * electricityRate, 2);
    const dailyCost = this.mathUtil.round(dailyKWh * electricityRate, 2);

    // 参考：相对"定频-单一额定功率×时间"的节能比例
    let baselineMonthlyUsage = 0;
    if (acType === 'inverter') {
      const ratedForBaseline = maxKW || electricalKW || ratedKW;
      const baselineDaily = ratedForBaseline * hoursPerDay;
      baselineMonthlyUsage = baselineDaily * daysPerMonth;
    }
    const savingPercent = baselineMonthlyUsage > 0
      ? this.mathUtil.round((1 - monthlyUsage / baselineMonthlyUsage) * 100, 1)
      : undefined;

    const result = {
      acType,
      mode,
      efficiency: this.mathUtil.round(efficiency, 2),
      efficiencyRating: getEfficiencyRating(efficiency),
      monthlyUsage,
      monthlyCost,
      dailyCost,
      hourlyCost: this.mathUtil.round(electricityRate * (dailyKWh / hoursPerDay), 3),
      initialHours,
      maintenanceHours,
      assumptions: {
        maintenanceKW,
        initialKW,
        loadFactor,
        recommendedArea: this.mathUtil.round(recommendedArea, 1),
        roomSize,
        deltaT,
        insulation,
        auxKW
      },
      savingPercent
    };

    // 记录历史
    this.addToHistory({
      type: 'airConditioning',
      params,
      result,
      timestamp: Date.now()
    });

    return result;
  }

  /**
   * 计算油耗
   */
  async calculateFuelConsumption(params) {
    this.validateFuelConsumptionParams(params);

    const { fuelAdded, distanceTraveled, fuelPrice } = params;
    
    // 计算百公里油耗
    const fuelConsumption = (fuelAdded / distanceTraveled) * 100;
    
    // 计算百公里油费
    const costPer100km = fuelConsumption * fuelPrice;
    
    // 计算总油费
    const totalCost = fuelAdded * fuelPrice;

    return {
      fuelConsumption: this.mathUtil.round(fuelConsumption, 2),
      costPer100km: this.mathUtil.round(costPer100km, 2),
      totalCost: this.mathUtil.round(totalCost, 2),
      fuelAdded,
      distanceTraveled,
      fuelPrice
    };
  }

  /**
   * 计算油费成本
   */
  async calculateFuelCost(params) {
    this.validateFuelCostParams(params);

    const config = await this.configManager.getConfig('lifestyle/fuel');
    const { fuelConsumption, distance, fuelType, region } = params;
    
    // 获取油价
    const fuelPrice = config.prices[region][fuelType];
    
    // 计算所需油量
    const fuelNeeded = (distance / 100) * fuelConsumption;
    
    // 计算总费用
    const totalCost = fuelNeeded * fuelPrice;

    return {
      fuelNeeded: this.mathUtil.round(fuelNeeded, 2),
      totalCost: this.mathUtil.round(totalCost, 2),
      fuelPrice,
      fuelType,
      region
    };
  }

  /**
   * 计算装修面积
   */
  async calculateRenovationArea(params) {
    this.validateRenovationAreaParams(params);

    if (params.rooms) {
      return this.calculateRoomAreas(params);
    } else {
      return this.calculateSimpleArea(params);
    }
  }

  /**
   * 计算简单面积
   */
  calculateSimpleArea(params) {
    const { buildingArea, roomHeight, windowArea, doorArea } = params;
    
    // 地面面积 = 建筑面积
    const floorArea = buildingArea;
    
    // 顶面面积 = 建筑面积
    const ceilingArea = buildingArea;
    
    // 墙面面积 = 周长 * 房高 - 门窗面积
    // 假设房间为正方形，周长 = 4 * sqrt(面积)
    const perimeter = 4 * Math.sqrt(buildingArea);
    const wallArea = perimeter * roomHeight - (windowArea || 0) - (doorArea || 0);

    return {
      floorArea: this.mathUtil.round(floorArea, 2),
      wallArea: this.mathUtil.round(wallArea, 2),
      ceilingArea: this.mathUtil.round(ceilingArea, 2),
      perimeter: this.mathUtil.round(perimeter, 2)
    };
  }

  /**
   * 计算房间面积
   */
  calculateRoomAreas(params) {
    const { rooms, windowArea, doorArea } = params;
    
    let totalFloorArea = 0;
    let totalCeilingArea = 0;
    let totalWallArea = 0;

    rooms.forEach(room => {
      const { length, width, height } = room;
      const floorArea = length * width;
      const wallArea = 2 * (length + width) * height;
      
      totalFloorArea += floorArea;
      totalCeilingArea += floorArea;
      totalWallArea += wallArea;
    });

    // 减去门窗面积
    totalWallArea -= (windowArea || 0) + (doorArea || 0);

    return {
      totalFloorArea: this.mathUtil.round(totalFloorArea, 2),
      totalWallArea: this.mathUtil.round(totalWallArea, 2),
      totalCeilingArea: this.mathUtil.round(totalCeilingArea, 2),
      roomCount: rooms.length
    };
  }

  /**
   * 计算材料用量
   */
  async calculateMaterialQuantity(params) {
    this.validateMaterialQuantityParams(params);

    const config = await this.configManager.getConfig('lifestyle/renovation');
    const { floorArea, materialType, tileSize } = params;
    
    const materialConfig = config.materials[materialType];
    
    if (materialType === 'tile') {
      return this.calculateTileQuantity(floorArea, tileSize, materialConfig);
    }
    
    // 其他材料类型的计算逻辑
    const coverage = materialConfig.coverage;
    const quantity = Math.ceil(floorArea / coverage);
    const wastageRate = materialConfig.wastage || 0.03;
    const wastage = Math.ceil(quantity * wastageRate);
    const totalQuantity = quantity + wastage;

    return {
      quantity,
      wastage,
      totalQuantity,
      materialType,
      coverage
    };
  }

  /**
   * 计算瓷砖用量
   */
  calculateTileQuantity(floorArea, tileSize, materialConfig) {
    const [width, height] = tileSize.split('x').map(Number);
    const tileArea = (width * height) / 1000000; // 转换为平方米
    
    const quantity = Math.ceil(floorArea / tileArea);
    const wastageRate = materialConfig.wastage || 0.03;
    const wastage = Math.ceil(quantity * wastageRate);
    const totalQuantity = quantity + wastage;

    return {
      quantity,
      wastage,
      totalQuantity,
      tileSize,
      tileArea: this.mathUtil.round(tileArea, 4)
    };
  }

  /**
   * 计算装修预算
   */
  async calculateRenovationBudget(params) {
    this.validateRenovationBudgetParams(params);

    const config = await this.configManager.getConfig('lifestyle/renovation');
    let { area, renovationLevel, includeAppliances } = params;
    const normalizeLevel = (lvl) => {
      if (!lvl) return 'basic';
      const s = String(lvl).trim().toLowerCase();
      const map = {
        'basic': 'basic', '基础': 'basic',
        'mid': 'mid', 'middle': 'mid', 'standard': 'mid', '中档': 'mid', '标准': 'mid',
        'high': 'high', '高级': 'high', '高档': 'high',
        'luxury': 'luxury', '豪华': 'luxury'
      };
      return map[s] || 'basic';
    };
    renovationLevel = normalizeLevel(renovationLevel);
    
    // 分级默认单价（元/㎡），用于配置缺失或字段缺失时兜底
    const fallbackDefaults = {
      basic:   { basic: 300,  materials: 400,  appliances: 200 },
      mid:     { basic: 500,  materials: 700,  appliances: 500 },
      high:    { basic: 800,  materials: 1100, appliances: 800 },
      luxury:  { basic: 1200, materials: 1800, appliances: 1200 }
    };
    
    const budgets = (config && config.budgets) ? config.budgets : {};
    const levelConfigRaw = budgets[renovationLevel] || budgets['basic'] || {};
    const levelConfig = Object.assign({}, fallbackDefaults[renovationLevel] || fallbackDefaults.basic, levelConfigRaw);
 
    const basicRenovation = area * (typeof levelConfig.basic === 'number' ? levelConfig.basic : (fallbackDefaults[renovationLevel] || fallbackDefaults.basic).basic);
    const mainMaterials = area * (typeof levelConfig.materials === 'number' ? levelConfig.materials : (fallbackDefaults[renovationLevel] || fallbackDefaults.basic).materials);

    // 家电单价：优先使用参数 applianceUnitPrice，其次使用配置，最后使用分级默认
    const applianceUnitPriceParam = typeof params.applianceUnitPrice === 'string' ? parseFloat(params.applianceUnitPrice) : params.applianceUnitPrice;
    const appliancesRate = (typeof applianceUnitPriceParam === 'number' && applianceUnitPriceParam > 0)
      ? applianceUnitPriceParam
      : (typeof levelConfig.appliances === 'number' ? levelConfig.appliances : (fallbackDefaults[renovationLevel] || fallbackDefaults.basic).appliances);
    const include = includeAppliances === true || includeAppliances === 'true' || includeAppliances === 1;
    const appliances = include ? area * appliancesRate : 0;
    const totalBudget = basicRenovation + mainMaterials + appliances;

    return {
      basicRenovation: this.mathUtil.round(basicRenovation, 0),
      mainMaterials: this.mathUtil.round(mainMaterials, 0),
      appliances: this.mathUtil.round(appliances, 0),
      totalBudget: this.mathUtil.round(totalBudget, 0),
      renovationLevel,
      area,
      applianceUnitPriceUsed: this.mathUtil.round(appliancesRate, 0)
    };
  }

  /**
   * 计算BMI指数
   * @param {Object} params - 计算参数
   * @param {number} params.weight - 体重（公斤）
   * @param {number} params.height - 身高（米）
   * @returns {Object} 计算结果
   */
  async calculateBMI(params) {
    // 参数验证
    this.validateBMIParams(params);

    const { weight } = params;
    let height = params.height;
    // 字符串转数字
    if (typeof height === 'string') {
      const parsed = parseFloat(height);
      if (!isNaN(parsed)) height = parsed;
    }
    let heightConverted = false;
    // 兼容：若用户以厘米输入（>3），自动转换为米
    if (typeof height === 'number' && height > 3) {
      height = height / 100;
      heightConverted = true;
    }
    
    // 计算BMI
    const bmi = weight / (height * height);
    
    // 获取配置中的BMI分类
    const config = await this.configManager.getConfig('lifestyle/health');
    const categories = config.bmi ? config.bmi.categories : [
      { min: 0, max: 18.5, name: '偏瘦', risk: '低' },
      { min: 18.5, max: 24, name: '正常', risk: '低' },
      { min: 24, max: 28, name: '超重', risk: '中' },
      { min: 28, max: null, name: '肥胖', risk: '高' }
    ];
    
    const bmiCategory = this.getBMICategory(bmi, categories);
    
    const result = {
      bmi: parseFloat(bmi.toFixed(2)),
      category: bmiCategory.name,
      healthRisk: bmiCategory.risk,
      weight,
      height,
      idealWeightRange: {
        min: parseFloat((18.5 * height * height).toFixed(1)),
        max: parseFloat((24 * height * height).toFixed(1))
      }
    };

    // 预测体脂率（Deurenberg公式）：BF% = 1.2*BMI + 0.23*Age - 10.8*Sex - 5.4（男=1，女=0）
    const age = typeof params.age === 'string' ? parseFloat(params.age) : params.age;
    const gender = params.gender === 'female' ? 'female' : 'male';
    if (typeof age === 'number' && !isNaN(age)) {
      const sex = gender === 'male' ? 1 : 0;
      const bodyFat = 1.2 * result.bmi + 0.23 * age - 10.8 * sex - 5.4;
      result.predictedBodyFat = parseFloat(Math.max(2, Math.min(60, bodyFat)).toFixed(1));
    }

    // 计算BMR（Harris-Benedict公式）
    const heightCm = height < 3 ? height * 100 : height;
    if (typeof age === 'number' && !isNaN(age) && typeof heightCm === 'number') {
      let bmr;
      if (gender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * heightCm) - (5.677 * age);
      } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * heightCm) - (4.330 * age);
      }
      result.bmr = Math.round(bmr);
    }

    if (heightConverted) {
      result.meta = Object.assign({}, result.meta || {}, { heightConverted: true, from: 'cm', to: 'm' });
    }

    // 添加到历史记录
    this.addToHistory({
      type: 'bmi',
      params,
      result,
      timestamp: Date.now()
    });

    return result;
  }

  /**
   * 计算基础代谢率
   */
  async calculateBMR(params) {
    this.validateBMRParams(params);

    const config = await this.configManager.getConfig('lifestyle/health');
    const { gender, age, weight, height } = params;
    
    // 使用Harris-Benedict公式
    let bmr;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // 计算不同活动水平的每日热量需求
    const activityFactors = config.bmr.activityFactors;
    const dailyCalories = {};
    
    Object.keys(activityFactors).forEach(level => {
      dailyCalories[level] = this.mathUtil.round(bmr * activityFactors[level], 0);
    });

    return {
      bmr: this.mathUtil.round(bmr, 0),
      dailyCalories,
      gender,
      age,
      weight,
      height
    };
  }

  /**
   * 估算体脂率
   */
  async estimateBodyFat(params) {
    this.validateBodyFatParams(params);

    const config = await this.configManager.getConfig('lifestyle/health');
    const { gender, age, bmi } = params;
    
    // 使用简化的体脂率估算公式
    let bodyFatPercentage;
    if (gender === 'male') {
      bodyFatPercentage = (1.20 * bmi) + (0.23 * age) - 16.2;
    } else {
      bodyFatPercentage = (1.20 * bmi) + (0.23 * age) - 5.4;
    }

    // 判断体脂率类别
    const category = this.getBodyFatCategory(bodyFatPercentage, gender, config.bodyFat.categories);

    return {
      bodyFatPercentage: this.mathUtil.round(bodyFatPercentage, 1),
      category,
      gender,
      age,
      bmi
    };
  }

  /**
   * 制定减肥方案
   */
  async createWeightLossPlan(params) {
    this.validateWeightLossPlanParams(params);

    const config = await this.configManager.getConfig('lifestyle/health');
    const { currentWeight, targetWeight, height, age, gender, activityLevel, targetTimeWeeks } = params;
    
    // 计算目标减重量
    const weightToLose = currentWeight - targetWeight;
    
    // 计算每周减重量
    const weeklyWeightLoss = targetTimeWeeks ? weightToLose / targetTimeWeeks : 0.5;
    
    // 确保减重速度安全（每周不超过1公斤）
    const safeWeeklyWeightLoss = Math.min(weeklyWeightLoss, 1);
    
    // 计算每日热量缺口（1公斤脂肪约等于7700卡路里）
    const dailyCalorieDeficit = (safeWeeklyWeightLoss * 7700) / 7;
    
    // 计算基础代谢率
    const bmrResult = await this.calculateBMR({ gender, age, weight: currentWeight, height });
    const maintenanceCalories = bmrResult.dailyCalories[activityLevel];
    
    // 计算目标每日摄入热量
    const targetCalories = maintenanceCalories - dailyCalorieDeficit;

    // 生成营养计划
    const nutritionPlan = await this.getNutritionRecommendations({
      targetCalories,
      dietType: 'balanced'
    });

    // 生成运动计划
    const exercisePlan = await this.getExerciseRecommendations({
      currentWeight,
      fitnessLevel: 'beginner',
      availableTime: 60,
      preferredExercise: 'mixed'
    });

    // 计算预计时间
    const estimatedWeeks = Math.ceil(weightToLose / safeWeeklyWeightLoss);

    return {
      weeklyWeightLoss: this.mathUtil.round(safeWeeklyWeightLoss, 1),
      dailyCalorieDeficit: this.mathUtil.round(dailyCalorieDeficit, 0),
      targetCalories: this.mathUtil.round(targetCalories, 0),
      nutritionPlan,
      exercisePlan,
      timeline: {
        estimatedWeeks,
        targetDate: new Date(Date.now() + estimatedWeeks * 7 * 24 * 60 * 60 * 1000)
      }
    };
  }

  /**
   * 获取营养建议
   */
  async getNutritionRecommendations(params) {
    const { targetCalories, dietType } = params;
    
    // 营养素分配比例
    const ratios = {
      balanced: { protein: 0.30, carbohydrates: 0.45, fat: 0.25 },
      lowCarb: { protein: 0.35, carbohydrates: 0.25, fat: 0.40 },
      highProtein: { protein: 0.40, carbohydrates: 0.35, fat: 0.25 }
    };

    const ratio = ratios[dietType] || ratios.balanced;

    return {
      protein: {
        grams: this.mathUtil.round((targetCalories * ratio.protein) / 4, 0),
        calories: this.mathUtil.round(targetCalories * ratio.protein, 0),
        percentage: ratio.protein * 100
      },
      carbohydrates: {
        grams: this.mathUtil.round((targetCalories * ratio.carbohydrates) / 4, 0),
        calories: this.mathUtil.round(targetCalories * ratio.carbohydrates, 0),
        percentage: ratio.carbohydrates * 100
      },
      fat: {
        grams: this.mathUtil.round((targetCalories * ratio.fat) / 9, 0),
        calories: this.mathUtil.round(targetCalories * ratio.fat, 0),
        percentage: ratio.fat * 100
      },
      fiber: {
        grams: Math.max(25, this.mathUtil.round(targetCalories / 1000 * 14, 0))
      }
    };
  }

  /**
   * 获取运动建议
   */
  async getExerciseRecommendations(params) {
    const { currentWeight, fitnessLevel, availableTime, preferredExercise } = params;
    
    const weeklyPlan = [];
    
    // 根据健身水平制定计划
    const intensityMap = {
      beginner: { cardio: 'moderate', strength: 'light' },
      intermediate: { cardio: 'moderate', strength: 'moderate' },
      advanced: { cardio: 'high', strength: 'high' }
    };

    const intensity = intensityMap[fitnessLevel] || intensityMap.beginner;

    // 生成7天计划
    for (let day = 1; day <= 7; day++) {
      let dayPlan;
      
      if (day % 2 === 1) { // 奇数天：有氧运动
        dayPlan = {
          day,
          type: 'cardio',
          duration: Math.min(availableTime, 30),
          intensity: intensity.cardio,
          exercises: ['快走', '慢跑'],
          caloriesBurned: this.calculateCaloriesBurned('cardio', 30, currentWeight)
        };
      } else if (day % 4 === 0) { // 每4天一次力量训练
        dayPlan = {
          day,
          type: 'strength',
          duration: Math.min(availableTime, 45),
          intensity: intensity.strength,
          exercises: ['深蹲', '俯卧撑', '平板支撑'],
          caloriesBurned: this.calculateCaloriesBurned('strength', 45, currentWeight)
        };
      } else { // 休息日或轻度活动
        dayPlan = {
          day,
          type: 'rest',
          duration: 0,
          intensity: 'light',
          exercises: ['散步', '拉伸'],
          caloriesBurned: 0
        };
      }
      
      weeklyPlan.push(dayPlan);
    }

    const totalCaloriesBurned = weeklyPlan.reduce((sum, day) => sum + day.caloriesBurned, 0);

    return {
      weeklyPlan,
      caloriesBurned: totalCaloriesBurned,
      fitnessLevel,
      availableTime
    };
  }

  /**
   * 计算房屋面积
   */
  async calculateHouseArea(params) {
    this.validateHouseAreaParams(params);

    const { buildingArea, poolArea, balconyArea } = params;
    
    // 使用面积 = 建筑面积 - 公摊面积
    const usableArea = buildingArea - (poolArea || 0);
    
    // 实际面积 = 使用面积 + 阳台面积的一半
    const actualArea = usableArea + (balconyArea || 0) / 2;
    
    // 得房率 = 使用面积 / 建筑面积 * 100%
    const efficiencyRatio = (usableArea / buildingArea) * 100;

    return {
      buildingArea,
      usableArea: this.mathUtil.round(usableArea, 2),
      actualArea: this.mathUtil.round(actualArea, 2),
      efficiencyRatio: this.mathUtil.round(efficiencyRatio, 2),
      poolArea: poolArea || 0,
      balconyArea: balconyArea || 0
    };
  }

  /**
   * 计算教育费用
   */
  async calculateEducationCosts(params) {
    this.validateEducationCostsParams(params);

    const config = await this.configManager.getConfig('lifestyle/education');
    const { stages, region, schoolType } = params;
    
    let totalCost = 0;
    const stageBreakdown = [];

    stages.forEach(stage => {
      const stageConfig = config.stages[stage];
      const regionConfig = stageConfig.regions[region] || stageConfig.regions.default;
      const typeConfig = regionConfig[schoolType] || regionConfig.public;
      
      const annualCost = typeConfig.tuition + (typeConfig.miscFees || 0);
      const stageTotalCost = annualCost * stageConfig.duration;
      
      totalCost += stageTotalCost;
      
      stageBreakdown.push({
        stage,
        duration: stageConfig.duration,
        annualCost,
        totalCost: stageTotalCost
      });
    });

    return {
      totalCost: this.mathUtil.round(totalCost, 0),
      stageBreakdown,
      region,
      schoolType
    };
  }

  /**
   * 计算留学费用
   */
  async calculateStudyAbroadCosts(params) {
    this.validateStudyAbroadParams(params);

    const config = await this.configManager.getConfig('lifestyle/education');
    const { country, degree, duration, major } = params;
    
    const countryConfig = config.studyAbroad[country];
    const degreeConfig = countryConfig[degree];
    const exchangeRate = countryConfig.exchangeRate;
    
    // 学费（转换为人民币）
    const annualTuitionUSD = degreeConfig.tuition[major] || degreeConfig.tuition.general;
    const tuitionFee = annualTuitionUSD * duration * exchangeRate;
    
    // 生活费
    const annualLivingCostUSD = degreeConfig.livingCost;
    const livingCost = annualLivingCostUSD * duration * exchangeRate;
    
    // 其他费用
    const otherFees = (degreeConfig.applicationFee + degreeConfig.visaFee) * exchangeRate;
    
    const totalCost = tuitionFee + livingCost + otherFees;

    return {
      tuitionFee: this.mathUtil.round(tuitionFee, 0),
      livingCost: this.mathUtil.round(livingCost, 0),
      otherFees: this.mathUtil.round(otherFees, 0),
      totalCost: this.mathUtil.round(totalCost, 0),
      country,
      degree,
      duration,
      major
    };
  }

  /**
   * 计算婚庆费用
   */
  async calculateWeddingCosts(params) {
    this.validateWeddingCostsParams(params);
    
    const { guestCount, venueType, weddingLevel, region } = params;
    
    // 使用默认配置
    const venueCost = 8000;
    const cateringCost = guestCount * 300;
    const photographyCost = 15000;
    const decorationCost = 12000;
    const totalCost = venueCost + cateringCost + photographyCost + decorationCost;

    return {
      venueCost,
      cateringCost,
      photographyCost,
      decorationCost,
      totalCost,
      guestCount,
      venueType,
      weddingLevel,
      region
    };
  }

  /**
   * 计算彩礼参考
   */
  async calculateBetrothalGifts(params) {
    this.validateBetrothalGiftsParams(params);
    
    const { region, cityTier, familyIncome } = params;
    
    const suggestedAmount = 100000;
    const range = { min: 80000, max: 150000 };
    const customInfo = '根据当地习俗和家庭情况确定';

    return {
      suggestedAmount,
      range,
      customInfo,
      region,
      cityTier,
      familyIncome
    };
  }

  /**
   * 计算养老规划
   */
  async calculateRetirementPlanning(params) {
    this.validateRetirementPlanningParams(params);
    
    const { currentAge, retirementAge, currentSalary, expectedRetirementIncome } = params;
    
    const yearsToRetirement = retirementAge - currentAge;
    const fundingGap = expectedRetirementIncome * 12 * 20; // 假设退休后20年
    const monthlySavingsNeeded = fundingGap / (yearsToRetirement * 12);
    const totalSavingsNeeded = fundingGap;
    const projectedPension = currentSalary * 0.6; // 简化计算

    return {
      fundingGap: this.mathUtil.round(fundingGap, 0),
      monthlySavingsNeeded: this.mathUtil.round(monthlySavingsNeeded, 0),
      totalSavingsNeeded: this.mathUtil.round(totalSavingsNeeded, 0),
      projectedPension: this.mathUtil.round(projectedPension, 0),
      yearsToRetirement
    };
  }

  /**
   * 计算商业养老保险
   */
  async calculateAnnuityInsurance(params) {
    this.validateAnnuityInsuranceParams(params);
    
    const { targetMonthlyIncome, startAge, retirementAge, lifeExpectancy } = params;
    
    const paymentYears = retirementAge - startAge;
    const benefitYears = lifeExpectancy - retirementAge;
    const totalBenefit = targetMonthlyIncome * 12 * benefitYears;
    const totalPremiumNeeded = totalBenefit * 0.8; // 简化计算
    const annualPremium = totalPremiumNeeded / paymentYears;

    return {
      totalPremiumNeeded: this.mathUtil.round(totalPremiumNeeded, 0),
      annualPremium: this.mathUtil.round(annualPremium, 0),
      totalBenefit: this.mathUtil.round(totalBenefit, 0),
      paymentYears,
      benefitYears
    };
  }

  /**
   * 计算奶粉费用
   */
  async calculateFormulaFeedingCost(params) {
    this.validateFormulaFeedingCostParams(params);
    
    const { babyAge, weight, formulaType, brand } = params;
    
    const dailyAmount = weight * 120; // 每公斤体重120ml
    const monthlyAmount = dailyAmount * 30;
    const monthlyCost = 800; // 简化计算

    return {
      dailyAmount,
      monthlyAmount,
      monthlyCost,
      babyAge,
      weight,
      formulaType,
      brand
    };
  }

  /**
   * 计算尿布费用
   */
  async calculateDiaperCost(params) {
    this.validateDiaperCostParams(params);
    
    const { babyAge, diaperType, changesPerDay } = params;
    
    const monthlyQuantity = changesPerDay * 30;
    const monthlyCost = monthlyQuantity * 3; // 3元/片

    return {
      monthlyQuantity,
      monthlyCost,
      babyAge,
      diaperType,
      changesPerDay
    };
  }

  /**
   * 计算早教费用
   */
  async calculateEarlyEducationCost(params) {
    this.validateEarlyEducationCostParams(params);
    
    const { childAge, programType, frequency, region } = params;
    
    const monthlyFee = 2000;
    const annualFee = monthlyFee * 12;
    const materialFee = 1000;

    return {
      monthlyFee,
      annualFee,
      materialFee,
      childAge,
      programType,
      frequency,
      region
    };
  }

  /**
   * 计算育儿总费用
   */
  async calculateTotalChildcareCost(params) {
    this.validateTotalChildcareCostParams(params);
    
    const { childAge, includeEducation, includeMedical, includeClothing, region } = params;
    
    const breakdown = {
      food: 1500,
      education: includeEducation ? 2000 : 0,
      medical: includeMedical ? 500 : 0,
      clothing: includeClothing ? 800 : 0
    };
    
    const monthlyTotal = Object.values(breakdown).reduce((sum, cost) => sum + cost, 0);
    const annualTotal = monthlyTotal * 12;

    return {
      monthlyTotal,
      annualTotal,
      breakdown,
      childAge,
      region
    };
  }

  /**
   * 计算宠物购买费用
   */
  async calculatePetPurchaseCost(params) {
    this.validatePetPurchaseCostParams(params);
    
    const { petType, breed, source } = params;
    
    const price = 3000;
    const priceRange = { min: 2000, max: 5000 };
    const factors = ['品种', '血统', '年龄', '健康状况'];

    return {
      price,
      priceRange,
      factors,
      petType,
      breed,
      source
    };
  }

  /**
   * 计算宠物日常费用
   */
  async calculatePetDailyCost(params) {
    this.validatePetDailyCostParams(params);
    
    const { petType, weight, age, foodQuality } = params;
    
    const monthlyFood = 300;
    const monthlyLitter = 80;
    const monthlyToys = 50;
    const monthlyTotal = monthlyFood + monthlyLitter + monthlyToys;

    return {
      monthlyFood,
      monthlyLitter,
      monthlyToys,
      monthlyTotal,
      petType,
      weight,
      age,
      foodQuality
    };
  }

  /**
   * 计算宠物医疗费用
   */
  async calculatePetMedicalCost(params) {
    this.validatePetMedicalCostParams(params);
    
    const { petType, age, includeVaccination, includeNeutering, region } = params;
    
    const vaccination = includeVaccination ? 800 : 0;
    const neutering = includeNeutering ? 1500 : 0;
    const annualCheckup = 300;
    const firstYearTotal = vaccination + neutering + annualCheckup;

    return {
      vaccination,
      neutering,
      annualCheckup,
      firstYearTotal,
      petType,
      age,
      region
    };
  }

  /**
   * 计算国内旅游费用
   */
  async calculateDomesticTravelCost(params) {
    this.validateDomesticTravelCostParams(params);
    
    const { destination, duration, travelers, travelStyle, season } = params;
    
    const transportation = 2000;
    const accommodation = 500 * duration;
    const meals = 150 * travelers * duration;
    const attractions = 200 * travelers * duration;
    const totalCost = transportation + accommodation + meals + attractions;

    return {
      transportation,
      accommodation,
      meals,
      attractions,
      totalCost,
      destination,
      duration,
      travelers,
      travelStyle,
      season
    };
  }

  /**
   * 计算出境旅游费用
   */
  async calculateInternationalTravelCost(params) {
    this.validateInternationalTravelCostParams(params);
    
    const { destination, duration, travelers, travelStyle, includeVisa, includeInsurance } = params;
    
    const visa = includeVisa ? 300 * travelers : 0;
    const insurance = includeInsurance ? 100 * travelers : 0;
    const flights = 3000 * travelers;
    const accommodation = 800 * duration;
    const meals = 300 * travelers * duration;
    const totalCost = visa + insurance + flights + accommodation + meals;

    return {
      visa,
      insurance,
      flights,
      accommodation,
      meals,
      totalCost,
      destination,
      duration,
      travelers,
      travelStyle
    };
  }

  /**
   * 计算自驾游费用
   */
  async calculateSelfDriveTravelCost(params) {
    this.validateSelfDriveTravelCostParams(params);
    
    const { distance, fuelConsumption, fuelPrice, tollFees, duration, travelers } = params;
    
    const fuelCost = (distance / 100) * fuelConsumption * fuelPrice;
    const tollCost = tollFees;
    const accommodation = 200 * Math.ceil(travelers / 2) * duration; // 按房间计算
    const meals = 100 * travelers * duration;
    const totalCost = fuelCost + tollCost + accommodation + meals;

    return {
      fuelCost: this.mathUtil.round(fuelCost, 0),
      tollCost,
      accommodation,
      meals,
      totalCost: this.mathUtil.round(totalCost, 0),
      distance,
      duration,
      travelers
    };
  }

  /**
   * 计算个人碳足迹
   */
  async calculateCarbonFootprint(params) {
    this.validateCarbonFootprintParams(params);
    
    const { electricity, gas, carMileage, flights, diet } = params;
    
    const breakdown = {
      electricity: electricity * 0.5, // kg CO2
      gas: gas * 2.0,
      transportation: carMileage * 0.2,
      flights: flights * 500,
      diet: 200 // 基于饮食类型的估算
    };
    
    const monthlyEmissions = Object.values(breakdown).reduce((sum, emission) => sum + emission, 0);
    const annualEmissions = monthlyEmissions * 12;

    return {
      monthlyEmissions: this.mathUtil.round(monthlyEmissions, 1),
      annualEmissions: this.mathUtil.round(annualEmissions, 1),
      breakdown,
      electricity,
      gas,
      carMileage,
      flights,
      diet
    };
  }

  /**
   * 计算节能效果
   */
  async calculateEnergySavings(params) {
    this.validateEnergySavingsParams(params);
    
    const { oldAppliance, newAppliance, usage, quantity, electricityRate } = params;
    
    const oldPower = 60; // 白炽灯泡功率
    const newPower = 10; // LED灯泡功率
    
    const energySaved = (oldPower - newPower) * usage * quantity * 365 / 1000; // kWh/年
    const costSaved = energySaved * electricityRate;
    const co2Reduced = energySaved * 0.5; // kg CO2
    const paybackPeriod = (quantity * 50) / costSaved; // 假设LED灯泡50元/个

    return {
      energySaved: this.mathUtil.round(energySaved, 1),
      costSaved: this.mathUtil.round(costSaved, 0),
      co2Reduced: this.mathUtil.round(co2Reduced, 1),
      paybackPeriod: this.mathUtil.round(paybackPeriod, 1),
      oldAppliance,
      newAppliance,
      usage,
      quantity
    };
  }

  /**
   * 计算绿色出行效益
   */
  async calculateGreenTransportBenefit(params) {
    this.validateGreenTransportBenefitParams(params);
    
    const { currentTransport, alternativeTransport, dailyDistance, workDays } = params;
    
    const carCostPerKm = 1.5; // 元/公里
    const publicTransitCostPerKm = 0.3; // 元/公里
    
    const currentCost = dailyDistance * carCostPerKm * workDays;
    const alternativeCost = dailyDistance * publicTransitCostPerKm * workDays;
    const costSavings = currentCost - alternativeCost;
    
    const carEmissionPerKm = 0.2; // kg CO2/公里
    const publicTransitEmissionPerKm = 0.05; // kg CO2/公里
    const co2Reduction = (carEmissionPerKm - publicTransitEmissionPerKm) * dailyDistance * workDays;
    
    const healthBenefit = '减少空气污染，改善健康';

    return {
      costSavings: this.mathUtil.round(costSavings, 0),
      co2Reduction: this.mathUtil.round(co2Reduction, 1),
      healthBenefit,
      currentTransport,
      alternativeTransport,
      dailyDistance,
      workDays
    };
  }

  // 辅助方法
  validateElectricityParams(params) {
    // 允许字符串类型的数字输入，并转换为数字
    if (typeof params.monthlyUsage === 'string') {
      const numValue = parseFloat(params.monthlyUsage);
      if (isNaN(numValue)) {
        throw new Error('用电量必须是有效的数字');
      }
      params.monthlyUsage = numValue;
    }
    
    if (typeof params.monthlyUsage !== 'number' || isNaN(params.monthlyUsage)) {
      throw new Error('用电量必须是数字');
    }
    
    if (params.monthlyUsage < 0) {
      throw new Error('用电量不能为负数');
    }
  }

  validateAirConditioningParams(params) {
    const baseFields = ['hoursPerDay', 'daysPerMonth', 'electricityRate'];
    baseFields.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });

    const acType = params.acType === 'inverter' ? 'inverter' : 'fixed';
    if (acType === 'fixed') {
      if (!params.power || Number(params.power) <= 0) {
        throw new Error('power必须是正数');
      }
    } else {
      const minVal = Number(params.powerMin || params.minPower || params.min || 0);
      const maxVal = Number(params.powerMax || params.maxPower || params.max || 0);
      if (minVal <= 0 || maxVal <= 0) {
        throw new Error('变频需要提供功率区间');
      }
      if (minVal > maxVal) {
        throw new Error('功率区间不合法：最小功率不能大于最大功率');
      }
    }

    // 可选：mode/efficiency/roomSize 不强制
  }

  validateFuelConsumptionParams(params) {
    const required = ['fuelAdded', 'distanceTraveled', 'fuelPrice'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  validateFuelCostParams(params) {
    const required = ['fuelConsumption', 'distance'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  validateRenovationAreaParams(params) {
    if (params.buildingArea && params.buildingArea <= 0) {
      throw new Error('建筑面积必须大于0');
    }
  }

  validateMaterialQuantityParams(params) {
    if (!params.floorArea || params.floorArea <= 0) {
      throw new Error('面积必须大于0');
    }
  }

  validateRenovationBudgetParams(params) {
    if (!params.area) {
      throw new Error('面积是必填项');
    }
    if (typeof params.area === 'string') {
      const numValue = parseFloat(params.area);
      if (isNaN(numValue)) {
        throw new Error('面积必须是有效的数字');
      }
      params.area = numValue;
    }
    if (params.area <= 0) {
      throw new Error('面积必须大于0');
    }
    const normalizeLevel = (lvl) => {
      if (!lvl) return 'basic';
      const s = String(lvl).trim().toLowerCase();
      const map = {
        'basic': 'basic', '基础': 'basic',
        'mid': 'mid', 'middle': 'mid', 'standard': 'mid', '中档': 'mid', '标准': 'mid',
        'high': 'high', '高级': 'high', '高档': 'high',
        'luxury': 'luxury', '豪华': 'luxury'
      };
      return map[s] || 'basic';
    };
    params.renovationLevel = normalizeLevel(params.renovationLevel);
  }

  validateBMIParams(params) {
    if (!params.weight || params.weight <= 0) {
      throw new Error('体重必须大于0');
    }
    if (!params.height || params.height <= 0) {
      throw new Error('身高必须大于0');
    }
  }

  validateBMRParams(params) {
    const required = ['gender', 'age', 'weight', 'height'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateBodyFatParams(params) {
    const required = ['gender', 'age', 'bmi'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateWeightLossPlanParams(params) {
    const required = ['currentWeight', 'targetWeight', 'height', 'age', 'gender'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateHouseAreaParams(params) {
    if (!params.buildingArea || params.buildingArea <= 0) {
      throw new Error('建筑面积必须大于0');
    }
  }

  validateEducationCostsParams(params) {
    if (!params.stages || !Array.isArray(params.stages)) {
      throw new Error('教育阶段必须是数组');
    }
  }

  validateStudyAbroadParams(params) {
    const required = ['country', 'degree', 'duration'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  // 添加其他验证方法
  validateWeddingCostsParams(params) {
    if (!params.guestCount || params.guestCount <= 0) {
      throw new Error('宾客数量必须大于0');
    }
  }

  validateBetrothalGiftsParams(params) {
    if (!params.region) {
      throw new Error('地区是必填项');
    }
  }

  validateRetirementPlanningParams(params) {
    const required = ['currentAge', 'retirementAge', 'lifeExpectancy', 'monthlyExpense', 'inflationRate'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
    if (params.currentAge >= params.retirementAge) {
      throw new Error('当前年龄必须小于退休年龄');
    }
    if (params.retirementAge >= params.lifeExpectancy) {
      throw new Error('退休年龄必须小于预期寿命');
    }
  }

  validateAnnuityInsuranceParams(params) {
    const required = ['targetMonthlyIncome', 'startAge', 'retirementAge', 'lifeExpectancy'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateFormulaFeedingCostParams(params) {
    if (!params.weight || params.weight <= 0) {
      throw new Error('体重必须大于0');
    }
  }

  validateDiaperCostParams(params) {
    if (!params.changesPerDay || params.changesPerDay <= 0) {
      throw new Error('每日更换次数必须大于0');
    }
  }

  validateEarlyEducationCostParams(params) {
    if (!params.childAge || params.childAge <= 0) {
      throw new Error('儿童年龄必须大于0');
    }
  }

  validateTotalChildcareCostParams(params) {
    if (!params.childAge || params.childAge <= 0) {
      throw new Error('儿童年龄必须大于0');
    }
  }

  validatePetPurchaseCostParams(params) {
    if (!params.petType || !['dog', 'cat', 'bird', 'fish'].includes(params.petType)) {
      throw new Error('宠物类型必须是dog、cat、bird或fish');
    }
    if (!params.size || !['small', 'medium', 'large'].includes(params.size)) {
      throw new Error('宠物大小必须是small、medium或large');
    }
  }

  validatePetDailyCostParams(params) {
    if (!params.petType) {
      throw new Error('宠物类型是必填项');
    }
  }

  validatePetMedicalCostParams(params) {
    if (!params.petType) {
      throw new Error('宠物类型是必填项');
    }
  }

  validateDomesticTravelCostParams(params) {
    const required = ['destination', 'duration', 'travelers'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateInternationalTravelCostParams(params) {
    const required = ['destination', 'duration', 'travelers'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
  }

  validateSelfDriveTravelCostParams(params) {
    const required = ['distance', 'fuelConsumption', 'fuelPrice', 'duration', 'travelers'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  validateCarbonFootprintParams(params) {
    const required = ['electricity', 'gas', 'carMileage'];
    required.forEach(field => {
      if (params[field] === undefined || params[field] < 0) {
        throw new Error(`${field}不能为负数`);
      }
    });
  }

  validateEnergySavingsParams(params) {
    const required = ['usage', 'quantity', 'electricityRate'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  validateGreenTransportBenefitParams(params) {
    const required = ['dailyDistance', 'workDays'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  getEfficiencyRating(efficiency) {
    if (efficiency >= 3.4) return '一级';
    if (efficiency >= 3.2) return '二级';
    if (efficiency >= 3.0) return '三级';
    if (efficiency >= 2.8) return '四级';
    return '五级';
  }

  getBMICategory(bmi, categories) {
    for (const category of categories) {
      if (bmi >= category.min && (category.max === null || bmi < category.max)) {
        return category;
      }
    }
    // 如果没有找到匹配的分类，返回最后一个分类（通常是肥胖）
    return categories[categories.length - 1] || { name: '未知', risk: '未知' };
  }

  getBodyFatCategory(bodyFat, gender, categories) {
    if (!categories || !categories[gender]) {
      return { name: '未知', risk: '未知' };
    }
    
    const genderCategories = categories[gender];
    for (const category of genderCategories) {
      if (bodyFat >= category.min && (category.max === null || bodyFat < category.max)) {
        return category;
      }
    }
    // 如果没有找到匹配的分类，返回最后一个分类
    return genderCategories[genderCategories.length - 1] || { name: '未知', risk: '未知' };
  }

  calculateCaloriesBurned(exerciseType, duration, weight) {
    // 简化的热量消耗计算
    const metValues = {
      cardio: 6.0,
      strength: 4.5,
      rest: 1.0
    };
    
    const met = metValues[exerciseType] || 1.0;
    return this.mathUtil.round((met * weight * duration) / 60, 0);
  }

  /**
   * 计算体脂率
   * @param {Object} params - 计算参数
   * @param {number} params.weight - 体重（kg）
   * @param {number} params.height - 身高（cm）
   * @param {number} params.waist - 腰围（cm）
   * @param {number} params.hip - 臀围（cm）
   * @param {string} params.gender - 性别（male/female）
   * @param {number} params.age - 年龄
   * @returns {Object} 计算结果
   */
  async calculateBodyFatPercentage(params) {
    this.validateBodyFatParams(params);
    
    const { weight, height, waist, hip, gender, age } = params;
    
    // 使用海军体脂率计算公式
    let bodyFatPercentage;
    if (gender === 'male') {
      bodyFatPercentage = 86.010 * Math.log10(waist - height * 0.08) - 70.041 * Math.log10(height) + 36.76;
    } else {
      bodyFatPercentage = 163.205 * Math.log10(waist + hip - height * 0.08) - 97.684 * Math.log10(height) - 78.387;
    }
    
    // 确保结果在合理范围内
    bodyFatPercentage = Math.max(2, Math.min(50, bodyFatPercentage));
    
    // 获取配置中的体脂率分类
    const config = await this.configManager.getConfig('lifestyle/health');
    const categories = config.bodyFat ? config.bodyFat : {
      male: [
        { min: 0, max: 6, name: '必需脂肪', risk: '低' },
        { min: 6, max: 14, name: '运动员', risk: '低' },
        { min: 14, max: 18, name: '健康', risk: '低' },
        { min: 18, max: 25, name: '可接受', risk: '中' },
        { min: 25, max: null, name: '肥胖', risk: '高' }
      ],
      female: [
        { min: 0, max: 14, name: '必需脂肪', risk: '低' },
        { min: 14, max: 21, name: '运动员', risk: '低' },
        { min: 21, max: 25, name: '健康', risk: '低' },
        { min: 25, max: 32, name: '可接受', risk: '中' },
        { min: 32, max: null, name: '肥胖', risk: '高' }
      ]
    };
    
    const category = this.getBodyFatCategory(bodyFatPercentage, gender, categories);
    
    const result = {
      bodyFatPercentage: Math.round(bodyFatPercentage * 100) / 100,
      category: category.name,
      risk: category.risk,
      weight: weight,
      height: height,
      waist: waist,
      hip: hip,
      gender: gender,
      age: age
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算减肥计划
   * @param {Object} params - 计算参数
   * @param {number} params.currentWeight - 当前体重（kg）
   * @param {number} params.targetWeight - 目标体重（kg）
   * @param {number} params.height - 身高（cm）
   * @param {number} params.age - 年龄
   * @param {string} params.gender - 性别（male/female）
   * @param {string} params.activityLevel - 活动水平
   * @param {number} params.weeklyGoal - 每周减重目标（kg）
   * @returns {Object} 计算结果
   */
  async calculateWeightLossPlan(params) {
    this.validateWeightLossPlanParams(params);
    
    const { currentWeight, targetWeight, height, age, gender, activityLevel, weeklyGoal } = params;
    
    // 计算基础代谢率
    const bmrResult = await this.calculateBMR({ weight: currentWeight, height, age, gender, activityLevel });
    
    // 计算每日热量需求
    const dailyCalories = bmrResult.dailyCalories[activityLevel];
    
    // 计算减重所需的热量缺口
    const weeklyCalorieDeficit = weeklyGoal * 7700; // 1kg脂肪 = 7700卡路里
    const dailyCalorieDeficit = weeklyCalorieDeficit / 7;
    
    // 减重期间的每日热量摄入
    const weightLossCalories = Math.max(1200, dailyCalories - dailyCalorieDeficit);
    
    // 计算预计减重时间
    const totalWeightToLose = currentWeight - targetWeight;
    const estimatedWeeks = Math.ceil(totalWeightToLose / weeklyGoal);
    
    const result = {
      currentWeight,
      targetWeight,
      totalWeightToLose,
      weeklyGoal,
      estimatedWeeks,
      dailyCalories: {
        maintenance: dailyCalories,
        weightLoss: weightLossCalories,
        deficit: dailyCalorieDeficit
      },
      recommendations: {
        diet: `建议每日摄入${Math.round(weightLossCalories)}卡路里`,
        exercise: `建议每日消耗${Math.round(dailyCalorieDeficit)}卡路里`,
        timeline: `预计${estimatedWeeks}周达到目标体重`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算热量需求
   * @param {Object} params - 计算参数
   * @param {number} params.weight - 体重（kg）
   * @param {number} params.height - 身高（cm）
   * @param {number} params.age - 年龄
   * @param {string} params.gender - 性别（male/female）
   * @param {string} params.activityLevel - 活动水平
   * @param {string} params.goal - 目标（maintenance/weight_loss/weight_gain）
   * @returns {Object} 计算结果
   */
  async calculateCalorieNeeds(params) {
    this.validateBMRParams(params);
    
    const { weight, height, age, gender, activityLevel, goal } = params;
    
    // 计算基础代谢率
    const bmrResult = await this.calculateBMR({ weight, height, age, gender, activityLevel });
    
    // 根据目标调整热量
    let adjustedCalories = bmrResult.dailyCalories[activityLevel];
    
    switch (goal) {
      case 'weight_loss':
        adjustedCalories = adjustedCalories - 500; // 每日减少500卡路里
        break;
      case 'weight_gain':
        adjustedCalories = adjustedCalories + 300; // 每日增加300卡路里
        break;
      default:
        // maintenance - 保持不变
        break;
    }
    
    const result = {
      weight,
      height,
      age,
      gender,
      activityLevel,
      goal,
      bmr: bmrResult.bmr,
      maintenance: bmrResult.dailyCalories[activityLevel],
      adjusted: Math.round(adjustedCalories),
      recommendations: {
        maintenance: `维持体重每日需要${Math.round(bmrResult.dailyCalories[activityLevel])}卡路里`,
        weightLoss: goal === 'weight_loss' ? `减重期间每日摄入${Math.round(adjustedCalories)}卡路里` : null,
        weightGain: goal === 'weight_gain' ? `增重期间每日摄入${Math.round(adjustedCalories)}卡路里` : null
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算公摊面积
   * @param {Object} params - 计算参数
   * @param {number} params.buildingArea - 建筑面积（平方米）
   * @param {number} params.sharedArea - 公摊面积（平方米）
   * @returns {Object} 计算结果
   */
  async calculateSharedArea(params) {
    this.validateHouseAreaParams(params);
    
    const { buildingArea, sharedArea } = params;
    const actualArea = buildingArea - sharedArea;
    const sharedRatio = (sharedArea / buildingArea) * 100;
    
    const result = {
      buildingArea,
      sharedArea,
      actualArea: Math.round(actualArea * 100) / 100,
      sharedRatio: Math.round(sharedRatio * 100) / 100,
      recommendations: {
        normal: sharedRatio <= 25 ? '公摊比例正常' : '公摊比例偏高',
        efficiency: actualArea / buildingArea >= 0.75 ? '得房率良好' : '得房率偏低'
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算教育费用
   * @param {Object} params - 计算参数
   * @param {string} params.stage - 教育阶段
   * @param {string} params.type - 学校类型（public/private）
   * @param {number} params.years - 学习年限
   * @param {boolean} params.includeExtras - 是否包含额外费用
   * @returns {Object} 计算结果
   */
  async calculateEducationCost(params) {
    this.validateEducationCostsParams(params);
    
    const { stage, type, years, includeExtras } = params;
    
    const config = await this.configManager.getConfig('lifestyle/education');
    const stageConfig = config.stages[stage];
    const typeConfig = stageConfig[type];
    
    const baseCost = typeConfig.annual * years;
    const extraCost = includeExtras ? baseCost * 0.3 : 0; // 额外费用按30%计算
    const totalCost = baseCost + extraCost;
    
    const result = {
      stage,
      type,
      years,
      baseCost: Math.round(baseCost),
      extraCost: Math.round(extraCost),
      totalCost: Math.round(totalCost),
      monthlyAverage: Math.round(totalCost / (years * 12)),
      recommendations: {
        savings: `建议每月储蓄${Math.round(totalCost / (years * 12))}元`,
        planning: `建议提前${Math.ceil(years / 2)}年开始规划教育资金`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算婚庆费用
   * @param {Object} params - 计算参数
   * @param {string} params.level - 婚庆等级（basic/standard/luxury）
   * @param {number} params.guestCount - 宾客人数
   * @param {boolean} params.includeHoneymoon - 是否包含蜜月
   * @returns {Object} 计算结果
   */
  async calculateWeddingCost(params) {
    this.validateWeddingCostsParams(params);
    
    const { level, guestCount, includeHoneymoon } = params;
    
    // 基础婚庆费用
    const baseCosts = {
      basic: 50000,
      standard: 100000,
      luxury: 200000
    };
    
    const baseCost = baseCosts[level];
    const venueCost = guestCount * 200; // 每宾客200元场地费
    const honeymoonCost = includeHoneymoon ? 30000 : 0;
    
    const totalCost = baseCost + venueCost + honeymoonCost;
    
    const result = {
      level,
      guestCount,
      includeHoneymoon,
      baseCost,
      venueCost,
      honeymoonCost,
      totalCost,
      recommendations: {
        budget: `建议预算${Math.round(totalCost * 1.1)}元（含10%应急资金）`,
        planning: `建议提前6个月开始规划婚庆事宜`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算养老资金需求
   * @param {Object} params - 计算参数
   * @param {number} params.currentAge - 当前年龄
   * @param {number} params.retirementAge - 退休年龄
   * @param {number} params.lifeExpectancy - 预期寿命
   * @param {number} params.monthlyExpense - 退休后月支出
   * @param {number} params.inflationRate - 通胀率
   * @returns {Object} 计算结果
   */
  async calculateRetirementNeeds(params) {
    this.validateRetirementPlanningParams(params);
    
    const { currentAge, retirementAge, lifeExpectancy, monthlyExpense, inflationRate } = params;
    
    const yearsToRetirement = retirementAge - currentAge;
    const retirementYears = lifeExpectancy - retirementAge;
    
    // 考虑通胀的退休后月支出
    const inflatedMonthlyExpense = monthlyExpense * Math.pow(1 + inflationRate, yearsToRetirement);
    
    // 退休期间总支出
    const totalExpense = inflatedMonthlyExpense * retirementYears * 12;
    
    // 考虑投资收益的现值
    const investmentReturn = 0.05; // 假设5%年化收益
    const presentValue = totalExpense / Math.pow(1 + investmentReturn, yearsToRetirement);
    
    const result = {
      currentAge,
      retirementAge,
      lifeExpectancy,
      yearsToRetirement,
      retirementYears,
      monthlyExpense,
      inflatedMonthlyExpense: Math.round(inflatedMonthlyExpense),
      totalExpense: Math.round(totalExpense),
      presentValue: Math.round(presentValue),
      monthlySavings: Math.round(presentValue / (yearsToRetirement * 12)),
      recommendations: {
        savings: `建议每月储蓄${Math.round(presentValue / (yearsToRetirement * 12))}元`,
        investment: `建议投资组合年化收益不低于${(investmentReturn * 100).toFixed(1)}%`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算育儿费用
   * @param {Object} params - 计算参数
   * @param {number} params.childAge - 孩子年龄
   * @param {string} params.educationType - 教育类型（public/private）
   * @param {boolean} params.includeExtras - 是否包含额外费用
   * @returns {Object} 计算结果
   */
  async calculateChildcareCost(params) {
    this.validateTotalChildcareCostParams(params);
    
    const { childAge, educationType, includeExtras } = params;
    
    // 根据年龄确定教育阶段
    let stage;
    if (childAge < 6) stage = 'kindergarten';
    else if (childAge < 12) stage = 'primary';
    else if (childAge < 15) stage = 'middle';
    else if (childAge < 18) stage = 'high';
    else stage = 'university';
    
    const config = await this.configManager.getConfig('lifestyle/education');
    const stageConfig = config.stages[stage];
    const typeConfig = stageConfig[educationType];
    
    const annualCost = typeConfig.annual;
    const extraCost = includeExtras ? annualCost * 0.4 : 0; // 额外费用按40%计算
    const totalCost = annualCost + extraCost;
    
    const result = {
      childAge,
      stage,
      educationType,
      annualCost,
      extraCost: Math.round(extraCost),
      totalCost: Math.round(totalCost),
      monthlyAverage: Math.round(totalCost / 12),
      recommendations: {
        savings: `建议每月储蓄${Math.round(totalCost / 12)}元`,
        planning: `建议提前规划教育资金，考虑通货膨胀因素`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算宠物费用
   * @param {Object} params - 计算参数
   * @param {string} params.petType - 宠物类型（dog/cat/bird/fish）
   * @param {string} params.size - 宠物大小（small/medium/large）
   * @param {boolean} params.includeMedical - 是否包含医疗费用
   * @returns {Object} 计算结果
   */
  async calculatePetCost(params) {
    this.validatePetPurchaseCostParams(params);
    
    const { petType, size, includeMedical } = params;
    
    // 基础费用
    const baseCosts = {
      dog: { small: 2000, medium: 3000, large: 5000 },
      cat: { small: 1500, medium: 2000, large: 2500 },
      bird: { small: 500, medium: 800, large: 1200 },
      fish: { small: 200, medium: 500, large: 1000 }
    };
    
    const purchaseCost = baseCosts[petType][size];
    
    // 年度费用
    const annualCosts = {
      dog: { small: 8000, medium: 12000, large: 18000 },
      cat: { small: 6000, medium: 8000, large: 10000 },
      bird: { small: 2000, medium: 3000, large: 4000 },
      fish: { small: 1000, medium: 1500, large: 2000 }
    };
    
    const annualCost = annualCosts[petType][size];
    const medicalCost = includeMedical ? annualCost * 0.3 : 0;
    
    const totalAnnualCost = annualCost + medicalCost;
    
    const result = {
      petType,
      size,
      includeMedical,
      purchaseCost,
      annualCost,
      medicalCost: Math.round(medicalCost),
      totalAnnualCost: Math.round(totalAnnualCost),
      monthlyAverage: Math.round(totalAnnualCost / 12),
      recommendations: {
        budget: `建议年度预算${Math.round(totalAnnualCost)}元`,
        emergency: `建议准备${Math.round(totalAnnualCost * 0.5)}元应急资金`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算旅行费用
   * @param {Object} params - 计算参数
   * @param {string} params.destination - 目的地
   * @param {number} params.duration - 旅行天数
   * @param {number} params.personCount - 人数
   * @param {string} params.accommodationLevel - 住宿等级（budget/standard/luxury）
   * @returns {Object} 计算结果
   */
  async calculateTravelCost(params) {
    this.validateDomesticTravelParams(params);
    
    const { destination, duration, personCount, accommodationLevel } = params;
    
    // 基础费用（每人每天）
    const dailyCosts = {
      budget: 300,
      standard: 600,
      luxury: 1200
    };
    
    const dailyCost = dailyCosts[accommodationLevel];
    const totalCost = dailyCost * duration * personCount;
    
    // 交通费用（往返）
    const transportCost = personCount * 500; // 假设每人500元往返交通费
    
    const result = {
      destination,
      duration,
      personCount,
      accommodationLevel,
      dailyCost,
      accommodationCost: Math.round(dailyCost * duration * personCount),
      transportCost,
      totalCost: Math.round(totalCost + transportCost),
      recommendations: {
        budget: `建议预算${Math.round((totalCost + transportCost) * 1.2)}元（含20%应急资金）`,
        planning: `建议提前${Math.ceil(duration / 7)}周开始规划行程`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 计算节能效果
   * @param {Object} params - 计算参数
   * @param {string} params.applianceType - 电器类型
   * @param {number} params.oldPower - 旧电器功率（W）
   * @param {number} params.newPower - 新电器功率（W）
   * @param {number} params.dailyUsage - 每日使用时长（小时）
   * @param {number} params.electricityPrice - 电价（元/度）
   * @returns {Object} 计算结果
   */
  async calculateEnergySaving(params) {
    this.validateEnergySavingsParams(params);
    
    const { applianceType, oldPower, newPower, dailyUsage, electricityPrice } = params;
    
    const oldDailyConsumption = (oldPower * dailyUsage) / 1000; // 转换为度
    const newDailyConsumption = (newPower * dailyUsage) / 1000;
    
    const dailySaving = oldDailyConsumption - newDailyConsumption;
    const monthlySaving = dailySaving * 30;
    const annualSaving = monthlySaving * 12;
    
    const dailyCostSaving = dailySaving * electricityPrice;
    const monthlyCostSaving = monthlySaving * electricityPrice;
    const annualCostSaving = annualSaving * electricityPrice;
    
    const result = {
      applianceType,
      oldPower,
      newPower,
      dailyUsage,
      electricityPrice,
      oldDailyConsumption: Math.round(oldDailyConsumption * 1000) / 1000,
      newDailyConsumption: Math.round(newDailyConsumption * 1000) / 1000,
      dailySaving: Math.round(dailySaving * 1000) / 1000,
      monthlySaving: Math.round(monthlySaving * 1000) / 1000,
      annualSaving: Math.round(annualSaving * 1000) / 1000,
      dailyCostSaving: Math.round(dailyCostSaving * 100) / 100,
      monthlyCostSaving: Math.round(monthlyCostSaving * 100) / 100,
      annualCostSaving: Math.round(annualCostSaving * 100) / 100,
      recommendations: {
        environmental: `每年可减少${Math.round(annualSaving * 1000) / 1000}度电消耗`,
        economic: `每年可节省电费${Math.round(annualCostSaving * 100) / 100}元`
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 验证国内旅行参数
   * @param {Object} params - 参数对象
   */
  validateDomesticTravelParams(params) {
    if (!params.destination) {
      throw new Error('目的地是必填项');
    }
    if (!params.duration || params.duration <= 0) {
      throw new Error('旅行天数必须大于0');
    }
    if (!params.personCount || params.personCount <= 0) {
      throw new Error('人数必须大于0');
    }
    if (!params.accommodationLevel || !['budget', 'standard', 'luxury'].includes(params.accommodationLevel)) {
      throw new Error('住宿等级必须是budget、standard或luxury');
    }
  }

  /**
   * 验证装修预算参数
   * @param {Object} params - 参数对象
   */
  validateRenovationBudgetParams(params) {
    if (!params.area) {
      throw new Error('面积是必填项');
    }
    if (typeof params.area === 'string') {
      const numValue = parseFloat(params.area);
      if (isNaN(numValue)) {
        throw new Error('面积必须是有效的数字');
      }
      params.area = numValue;
    }
    if (params.area <= 0) {
      throw new Error('面积必须大于0');
    }
    const normalizeLevel = (lvl) => {
      if (!lvl) return 'basic';
      const s = String(lvl).trim().toLowerCase();
      const map = {
        'basic': 'basic', '基础': 'basic',
        'mid': 'mid', 'middle': 'mid', 'standard': 'mid', '中档': 'mid', '标准': 'mid',
        'high': 'high', '高级': 'high', '高档': 'high',
        'luxury': 'luxury', '豪华': 'luxury'
      };
      return map[s] || 'basic';
    };
    params.renovationLevel = normalizeLevel(params.renovationLevel);
  }

  /**
   * 验证教育费用参数
   * @param {Object} params - 参数对象
   */
  validateEducationCostsParams(params) {
    if (!params.stage) {
      throw new Error('教育阶段是必填项');
    }
    if (!params.type || !['public', 'private'].includes(params.type)) {
      throw new Error('学校类型必须是public或private');
    }
    if (!params.years || params.years <= 0) {
      throw new Error('学习年限必须大于0');
    }
  }

  /**
   * 验证婚庆费用参数
   * @param {Object} params - 参数对象
   */
  validateWeddingCostsParams(params) {
    if (!params.level || !['basic', 'standard', 'luxury'].includes(params.level)) {
      throw new Error('婚庆等级必须是basic、standard或luxury');
    }
    if (!params.guestCount || params.guestCount <= 0) {
      throw new Error('宾客人数必须大于0');
    }
  }

  /**
   * 验证养老规划参数
   * @param {Object} params - 参数对象
   */
  validateRetirementPlanningParams(params) {
    const required = ['currentAge', 'retirementAge', 'lifeExpectancy', 'monthlyExpense', 'inflationRate'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
    if (params.currentAge >= params.retirementAge) {
      throw new Error('当前年龄必须小于退休年龄');
    }
    if (params.retirementAge >= params.lifeExpectancy) {
      throw new Error('退休年龄必须小于预期寿命');
    }
  }

  /**
   * 验证育儿费用参数
   * @param {Object} params - 参数对象
   */
  validateTotalChildcareCostParams(params) {
    if (!params.childAge || params.childAge <= 0) {
      throw new Error('儿童年龄必须大于0');
    }
    if (!params.educationType || !['public', 'private'].includes(params.educationType)) {
      throw new Error('教育类型必须是public或private');
    }
  }

  /**
   * 验证宠物费用参数
   * @param {Object} params - 参数对象
   */
  validatePetPurchaseCostParams(params) {
    if (!params.petType || !['dog', 'cat', 'bird', 'fish'].includes(params.petType)) {
      throw new Error('宠物类型必须是dog、cat、bird或fish');
    }
    if (!params.size || !['small', 'medium', 'large'].includes(params.size)) {
      throw new Error('宠物大小必须是small、medium或large');
    }
  }

  /**
   * 验证节能参数
   * @param {Object} params - 参数对象
   */
  validateEnergySavingsParams(params) {
    const required = ['applianceType', 'oldPower', 'newPower', 'dailyUsage', 'electricityPrice'];
    required.forEach(field => {
      if (!params[field] || params[field] <= 0) {
        throw new Error(`${field}必须是正数`);
      }
    });
  }

  /**
   * 验证体脂率参数
   * @param {Object} params - 参数对象
   */
  validateBodyFatParams(params) {
    const required = ['weight', 'height', 'waist', 'hip', 'gender', 'age'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
    if (!['male', 'female'].includes(params.gender)) {
      throw new Error('性别必须是male或female');
    }
  }

  /**
   * 验证减肥计划参数
   * @param {Object} params - 参数对象
   */
  validateWeightLossPlanParams(params) {
    const required = ['currentWeight', 'targetWeight', 'height', 'age', 'gender', 'activityLevel', 'weeklyGoal'];
    required.forEach(field => {
      if (!params[field]) {
        throw new Error(`${field}是必填项`);
      }
    });
    if (params.currentWeight <= params.targetWeight) {
      throw new Error('当前体重必须大于目标体重');
    }
    if (params.weeklyGoal <= 0) {
      throw new Error('每周减重目标必须大于0');
    }
  }

  /**
   * 验证房屋面积参数
   * @param {Object} params - 参数对象
   */
  validateHouseAreaParams(params) {
    if (!params.buildingArea || params.buildingArea <= 0) {
      throw new Error('建筑面积必须大于0');
    }
  }
}

module.exports = CalculatorLifestyle;