/**
 * 药物剂量计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('药物剂量计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('drug-dosage-calculator', {
        refactorStatus: 'in-progress',
        notes: '药物剂量计算器页面已创建'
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
        id: "drug-dosage-calculator",
        name: "药物剂量计算器",
        description: "根据体重、年龄等因素计算药物剂量，确保用药安全",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "pediatric", label: "儿童剂量" },
              { value: "adult", label: "成人剂量" },
              { value: "elderly", label: "老年人剂量" },
              { value: "renal", label: "肾功能调整" },
              { value: "hepatic", label: "肝功能调整" },
              { value: "infusion", label: "输液速度" }
            ]
          },
          {
            name: "drugName",
            label: "药物名称",
            type: "select",
            required: true,
            placeholder: "请选择药物",
            options: [
              { value: "paracetamol", label: "对乙酰氨基酚" },
              { value: "ibuprofen", label: "布洛芬" },
              { value: "amoxicillin", label: "阿莫西林" },
              { value: "cephalexin", label: "头孢氨苄" },
              { value: "prednisolone", label: "泼尼松龙" },
              { value: "digoxin", label: "地高辛" },
              { value: "warfarin", label: "华法林" },
              { value: "insulin", label: "胰岛素" },
              { value: "custom", label: "自定义药物" }
            ]
          },
          {
            name: "customDrugName",
            label: "自定义药物名称",
            type: "text",
            required: false,
            placeholder: "请输入药物名称",
            help: "当选择自定义药物时填写"
          },
          {
            name: "standardDose",
            label: "标准剂量",
            type: "number",
            required: false,
            placeholder: "请输入标准剂量",
            min: 0,
            step: 0.1,
            help: "成人标准剂量 (mg/kg/day 或 mg/day)"
          },
          {
            name: "weight",
            label: "体重",
            type: "number",
            required: true,
            placeholder: "请输入体重",
            min: 0.5,
            max: 200,
            step: 0.1,
            unit: "kg",
            help: "患者体重"
          },
          {
            name: "age",
            label: "年龄",
            type: "number",
            required: true,
            placeholder: "请输入年龄",
            min: 0,
            max: 120,
            unit: "岁",
            help: "患者年龄"
          },
          {
            name: "ageUnit",
            label: "年龄单位",
            type: "select",
            required: false,
            placeholder: "请选择年龄单位",
            options: [
              { value: "years", label: "岁" },
              { value: "months", label: "月" },
              { value: "days", label: "天" }
            ],
            default: "years"
          },
          {
            name: "creatinine",
            label: "血肌酐",
            type: "number",
            required: false,
            placeholder: "请输入血肌酐值",
            min: 0,
            max: 1000,
            step: 0.1,
            unit: "μmol/L",
            help: "用于肾功能评估"
          },
          {
            name: "gender",
            label: "性别",
            type: "select",
            required: false,
            placeholder: "请选择性别",
            options: [
              { value: "male", label: "男性" },
              { value: "female", label: "女性" }
            ]
          },
          {
            name: "indication",
            label: "适应症",
            type: "select",
            required: false,
            placeholder: "请选择适应症",
            options: [
              { value: "fever", label: "发热" },
              { value: "pain", label: "疼痛" },
              { value: "infection", label: "感染" },
              { value: "inflammation", label: "炎症" },
              { value: "hypertension", label: "高血压" },
              { value: "diabetes", label: "糖尿病" },
              { value: "other", label: "其他" }
            ]
          },
          {
            name: "frequency",
            label: "给药频次",
            type: "select",
            required: false,
            placeholder: "请选择给药频次",
            options: [
              { value: "qd", label: "每日1次 (qd)" },
              { value: "bid", label: "每日2次 (bid)" },
              { value: "tid", label: "每日3次 (tid)" },
              { value: "qid", label: "每日4次 (qid)" },
              { value: "q6h", label: "每6小时1次" },
              { value: "q8h", label: "每8小时1次" },
              { value: "q12h", label: "每12小时1次" }
            ],
            default: "bid"
          }
        ],
        defaultValues: {
          calculationType: "pediatric",
          drugName: "paracetamol",
          customDrugName: "",
          standardDose: "",
          weight: "",
          age: "",
          ageUnit: "years",
          creatinine: "",
          gender: "male",
          indication: "fever",
          frequency: "bid"
        },
        help: "本计算器仅供参考，实际用药请遵医嘱。计算结果不能替代专业医疗建议。"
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
      console.log('开始计算药物剂量:', formData);
      const result = await this.calculateDosage(formData);
      refactorTracker.updateCalculatorStatus('drug-dosage-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '药物剂量计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('drug-dosage-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateDosage(formData) {
    const { calculationType, drugName, customDrugName, standardDose, weight, age, ageUnit, creatinine, gender, indication, frequency } = formData;

    if (!weight || weight <= 0) {
      throw new Error('请输入有效的体重');
    }

    if (!age || age < 0) {
      throw new Error('请输入有效的年龄');
    }

    // 获取药物信息
    const drugInfo = this.getDrugInfo(drugName, customDrugName, standardDose);
    
    // 转换年龄为岁
    const ageInYears = this.convertAgeToYears(age, ageUnit);
    
    // 计算剂量
    let dosage = 0;
    let adjustmentFactor = 1;
    let warnings = [];

    switch (calculationType) {
      case 'pediatric':
        dosage = this.calculatePediatricDose(drugInfo, weight, ageInYears);
        break;
      case 'adult':
        dosage = this.calculateAdultDose(drugInfo, weight);
        break;
      case 'elderly':
        dosage = this.calculateElderlyDose(drugInfo, weight, ageInYears);
        if (ageInYears >= 65) {
          adjustmentFactor = 0.75; // 老年人减量
          warnings.push('老年患者建议减量使用');
        }
        break;
      case 'renal':
        if (!creatinine) {
          throw new Error('肾功能调整需要输入血肌酐值');
        }
        const crCl = this.calculateCreatinineClearance(creatinine, age, weight, gender);
        adjustmentFactor = this.getRenalAdjustmentFactor(crCl);
        dosage = this.calculateAdultDose(drugInfo, weight);
        warnings.push(`肌酐清除率: ${crCl.toFixed(1)} mL/min`);
        if (adjustmentFactor < 1) {
          warnings.push('肾功能不全，需要减量');
        }
        break;
      case 'hepatic':
        dosage = this.calculateAdultDose(drugInfo, weight);
        adjustmentFactor = 0.5; // 肝功能不全减量
        warnings.push('肝功能不全，建议减量50%');
        break;
      case 'infusion':
        return this.calculateInfusionRate(drugInfo, weight, formData);
      default:
        throw new Error('不支持的计算类型');
    }

    // 应用调整因子
    const adjustedDosage = dosage * adjustmentFactor;
    
    // 计算单次剂量
    const frequencyFactor = this.getFrequencyFactor(frequency);
    const singleDose = adjustedDosage / frequencyFactor;

    // 安全性检查
    const safetyCheck = this.performSafetyCheck(drugInfo, adjustedDosage, weight, ageInYears);
    warnings = warnings.concat(safetyCheck.warnings);

    return {
      main: { label: "推荐剂量", value: singleDose.toFixed(2), unit: "mg/次" },
      details: [
        { label: "药物名称", value: drugInfo.name },
        { label: "患者信息", value: `${weight}kg, ${ageInYears}岁` },
        { label: "日总剂量", value: adjustedDosage.toFixed(2), unit: "mg/day" },
        { label: "单次剂量", value: singleDose.toFixed(2), unit: "mg/次" },
        { label: "给药频次", value: this.getFrequencyName(frequency) },
        { label: "调整因子", value: adjustmentFactor.toFixed(2) },
        { label: "安全等级", value: safetyCheck.level }
      ],
      explanation: `根据患者体重${weight}kg和年龄${ageInYears}岁，推荐${drugInfo.name}单次剂量为${singleDose.toFixed(2)}mg。`,
      tips: [
        "本计算结果仅供参考",
        "实际用药请遵医嘱",
        "注意观察不良反应",
        "定期监测相关指标"
      ],
      warnings: warnings,
      drugInfo: drugInfo
    };
  },

  getDrugInfo(drugName, customDrugName, standardDose) {
    const drugDatabase = {
      paracetamol: {
        name: '对乙酰氨基酚',
        adultDose: 15, // mg/kg/day
        pediatricDose: 15, // mg/kg/day
        maxDailyDose: 4000, // mg/day
        minAge: 0.25, // years
        contraindications: ['肝功能不全']
      },
      ibuprofen: {
        name: '布洛芬',
        adultDose: 20,
        pediatricDose: 10,
        maxDailyDose: 2400,
        minAge: 0.5,
        contraindications: ['肾功能不全', '消化道溃疡']
      },
      amoxicillin: {
        name: '阿莫西林',
        adultDose: 25,
        pediatricDose: 40,
        maxDailyDose: 3000,
        minAge: 0,
        contraindications: ['青霉素过敏']
      },
      cephalexin: {
        name: '头孢氨苄',
        adultDose: 25,
        pediatricDose: 50,
        maxDailyDose: 4000,
        minAge: 0,
        contraindications: ['头孢菌素过敏']
      },
      prednisolone: {
        name: '泼尼松龙',
        adultDose: 1,
        pediatricDose: 2,
        maxDailyDose: 80,
        minAge: 0,
        contraindications: ['严重感染', '糖尿病']
      }
    };

    if (drugName === 'custom') {
      return {
        name: customDrugName || '自定义药物',
        adultDose: parseFloat(standardDose) || 10,
        pediatricDose: parseFloat(standardDose) || 10,
        maxDailyDose: parseFloat(standardDose) * 10 || 100,
        minAge: 0,
        contraindications: []
      };
    }

    return drugDatabase[drugName] || drugDatabase.paracetamol;
  },

  convertAgeToYears(age, unit) {
    switch (unit) {
      case 'months':
        return age / 12;
      case 'days':
        return age / 365;
      default:
        return age;
    }
  },

  calculatePediatricDose(drugInfo, weight, age) {
    if (age < drugInfo.minAge) {
      throw new Error(`该药物不适用于${drugInfo.minAge}岁以下儿童`);
    }
    
    // 儿童剂量通常按体重计算
    return drugInfo.pediatricDose * weight;
  },

  calculateAdultDose(drugInfo, weight) {
    // 成人剂量
    if (weight < 50) {
      // 体重较轻的成人按体重计算
      return drugInfo.adultDose * weight;
    } else {
      // 标准体重成人使用标准剂量
      return drugInfo.adultDose * 70; // 假设标准体重70kg
    }
  },

  calculateElderlyDose(drugInfo, weight, age) {
    // 老年人剂量，通常需要减量
    let dose = this.calculateAdultDose(drugInfo, weight);
    
    if (age >= 65) {
      dose *= 0.75; // 65岁以上减量25%
    }
    if (age >= 80) {
      dose *= 0.8; // 80岁以上再减量20%
    }
    
    return dose;
  },

  calculateCreatinineClearance(creatinine, age, weight, gender) {
    // Cockcroft-Gault公式计算肌酐清除率
    const genderFactor = gender === 'female' ? 0.85 : 1;
    return ((140 - age) * weight * genderFactor) / (72 * (creatinine / 88.4)); // 转换μmol/L到mg/dL
  },

  getRenalAdjustmentFactor(crCl) {
    if (crCl >= 50) return 1.0;      // 正常
    if (crCl >= 30) return 0.75;     // 轻度不全
    if (crCl >= 15) return 0.5;      // 中度不全
    return 0.25;                     // 重度不全
  },

  getFrequencyFactor(frequency) {
    const factors = {
      qd: 1,
      bid: 2,
      tid: 3,
      qid: 4,
      q6h: 4,
      q8h: 3,
      q12h: 2
    };
    return factors[frequency] || 2;
  },

  getFrequencyName(frequency) {
    const names = {
      qd: '每日1次',
      bid: '每日2次',
      tid: '每日3次',
      qid: '每日4次',
      q6h: '每6小时1次',
      q8h: '每8小时1次',
      q12h: '每12小时1次'
    };
    return names[frequency] || '每日2次';
  },

  performSafetyCheck(drugInfo, dosage, weight, age) {
    const warnings = [];
    let level = '安全';

    // 检查最大剂量
    if (dosage > drugInfo.maxDailyDose) {
      warnings.push(`超过最大日剂量${drugInfo.maxDailyDose}mg`);
      level = '危险';
    } else if (dosage > drugInfo.maxDailyDose * 0.8) {
      warnings.push('接近最大剂量，需密切监测');
      level = '注意';
    }

    // 检查年龄
    if (age < drugInfo.minAge) {
      warnings.push(`年龄低于推荐最小年龄${drugInfo.minAge}岁`);
      level = '危险';
    }

    // 检查体重
    if (weight < 3) {
      warnings.push('体重过轻，需要特别注意');
      level = '注意';
    }

    return { warnings, level };
  },

  calculateInfusionRate(drugInfo, weight, formData) {
    const { standardDose } = formData;
    const totalDose = parseFloat(standardDose) * weight;
    const infusionTime = 4; // 假设4小时输液
    const rate = totalDose / infusionTime;

    return {
      main: { label: "输液速度", value: rate.toFixed(2), unit: "mg/h" },
      details: [
        { label: "总剂量", value: totalDose.toFixed(2), unit: "mg" },
        { label: "输液时间", value: infusionTime.toString(), unit: "小时" },
        { label: "输液速度", value: rate.toFixed(2), unit: "mg/h" },
        { label: "每分钟", value: (rate / 60).toFixed(3), unit: "mg/min" }
      ],
      explanation: `总剂量${totalDose.toFixed(2)}mg，建议${infusionTime}小时内输完。`,
      tips: [
        "输液速度需根据患者情况调整",
        "密切观察输液反应",
        "保持输液管道通畅",
        "注意输液部位护理"
      ]
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('药物剂量计算完成:', result);
    
    // 显示警告信息
    if (result.warnings && result.warnings.length > 0) {
      wx.showModal({
        title: '用药提醒',
        content: result.warnings.join('\n'),
        showCancel: false
      });
    }
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/drug-dosage-calculator/index`,
      imageUrl: '/images/share/drug-dosage-calculator.png'
    };
  }
});
