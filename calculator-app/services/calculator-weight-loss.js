/**
 * 文件名: services/calculator-weight-loss.js
 * 文件功能描述: 减肥计算器和建议系统服务，提供减肥计算和个性化建议功能
 * 创建日期: 2025/7/22
 * 最后修改日期: 2025/7/22
 * 主要依赖: calculator.js, recommendation.js, config-manager.js
 * 关联文件: /config/recommendations/health_advice/weight_loss_plans.json, /config/recommendations/health_advice/nutrition_recommendations.json
 */

// 获取应用实例
const app = (function() {
  try {
    return (typeof getApp !== 'undefined' && typeof getApp === 'function') ? getApp() : null;
  } catch (e) {
    return null;
  }
})() || {
  getUserInfo: function() {
    return {
      settings: {},
      version: '1.0.0'
    };
  }
};
const recommendationEngine = require('./recommendation');

/**
 * 减肥计算器服务
 * 
 * 本模块实现了减肥计算器核心算法和个性化建议系统，包括：
 * 1. 基础代谢率(BMR)计算 - 使用多种科学公式计算基础能量消耗
 * 2. 每日总能量消耗(TDEE)计算 - 考虑活动水平的总能量消耗
 * 3. 能量平衡计算 - 基于能量缺口的减肥速度和时间预测
 * 4. 个性化减肥方案生成 - 根据用户特征定制减肥计划
 * 5. 饮食和运动建议 - 提供科学的饮食和运动指导
 * 6. 健康风险评估 - 识别潜在健康风险并提供警示
 */
const weightLossCalculator = {
  // 必填参数
  requiredParams: ['gender', 'age', 'height', 'weight', 'targetWeight', 'activityLevel'],

  // 参数验证规则
  paramValidations: {
    gender: {
      type: 'string',
      validator: function (value) {
        return ['male', 'female'].includes(value) || '性别必须是男(male)或女(female)';
      }
    },
    age: {
      type: 'number',
      min: 18,
      max: 80
    },
    height: {
      type: 'number',
      min: 140,
      max: 220
    },
    weight: {
      type: 'number',
      min: 40,
      max: 200
    },
    targetWeight: {
      type: 'number',
      min: 40,
      max: 150
    },
    activityLevel: {
      type: 'string',
      validator: function (value) {
        return ['sedentary', 'lightlyActive', 'moderatelyActive', 'veryActive', 'extraActive'].includes(value) || '活动水平不正确';
      }
    },
    weightLossRate: {
      type: 'string',
      validator: function (value) {
        return ['slow', 'moderate', 'fast'].includes(value) || '减重速度不正确';
      }
    },
    dietPreference: {
      type: 'string',
      validator: function (value) {
        return ['balanced', 'low_carb', 'high_protein', 'mediterranean'].includes(value) || '饮食偏好不正确';
      }
    },
    healthConditions: {
      type: 'array'
    },
    exercisePreference: {
      type: 'string',
      validator: function (value) {
        return ['cardio', 'strength', 'mixed', 'lowImpact'].includes(value) || '运动偏好不正确';
      }
    }
  },

  // 计算过程记录
  _process: [],

  /**
   * 执行计算
   * @param {Object} params - 计算参数
   * @returns {Object} 计算结果
   */
  calculate: function (params) {
    // 清空上次计算过程
    this._process = [];

    // 获取参数
    const gender = params.gender;
    const age = params.age;
    const height = params.height;
    const weight = params.weight;
    const targetWeight = params.targetWeight;
    const activityLevel = params.activityLevel;
    const weightLossRate = params.weightLossRate || 'moderate';
    const dietPreference = params.dietPreference || 'balanced';
    const healthConditions = params.healthConditions || [];
    const exercisePreference = params.exercisePreference || 'mixed';

    // 记录计算步骤
    this._process.push(`性别: ${gender === 'male' ? '男' : '女'}`);
    this._process.push(`年龄: ${age} 岁`);
    this._process.push(`身高: ${height} cm`);
    this._process.push(`当前体重: ${weight} kg`);
    this._process.push(`目标体重: ${targetWeight} kg`);
    this._process.push(`活动水平: ${this.getActivityLevelName(activityLevel)}`);
    this._process.push(`减重速度: ${this.getWeightLossRateName(weightLossRate)}`);
    this._process.push(`饮食偏好: ${this.getDietPreferenceName(dietPreference)}`);

    if (healthConditions.length > 0) {
      this._process.push(`健康状况: ${healthConditions.map(c => this.getHealthConditionName(c)).join(', ')}`);
    }

    this._process.push(`运动偏好: ${this.getExercisePreferenceName(exercisePreference)}`);

    // 使用Promise处理配置数据获取
    return new Promise((resolve, reject) => {
      // 获取健康计算配置
      app.getConfigData('lifestyle.health')
        .then(config => {
          try {
            // 计算BMI
            const bmi = this.calculateBMI(height, weight);
            this._process.push(`BMI: ${bmi.toFixed(2)}`);

            // 计算基础代谢率(BMR)
            const bmr = this.calculateBMR(gender, age, height, weight, config);
            this._process.push(`基础代谢率(BMR): ${bmr.toFixed(0)} 千卡/天`);

            // 计算每日总能量消耗(TDEE)
            const tdee = this.calculateTDEE(bmr, activityLevel, config);
            this._process.push(`每日总能量消耗(TDEE): ${tdee.toFixed(0)} 千卡/天`);

            // 计算减重目标
            const weightLossGoal = weight - targetWeight;
            this._process.push(`减重目标: ${weightLossGoal.toFixed(1)} kg`);

            // 计算每日能量缺口
            const calorieDeficit = this.calculateCalorieDeficit(weightLossRate);
            this._process.push(`每日能量缺口: ${calorieDeficit} 千卡`);

            // 计算每日推荐摄入热量
            const dailyCalories = Math.max(1200, Math.round(tdee - calorieDeficit));
            this._process.push(`每日推荐摄入热量: ${dailyCalories} 千卡`);

            // 计算预计达成目标时间
            const daysToGoal = this.calculateDaysToGoal(weightLossGoal, calorieDeficit);
            const targetDate = this.calculateTargetDate(daysToGoal);
            this._process.push(`预计达成目标时间: ${daysToGoal} 天 (${this.formatDate(targetDate)})`);

            // 计算宏量营养素分配
            const macronutrients = this.calculateMacronutrients(dailyCalories, weight, dietPreference);
            this._process.push(`蛋白质: ${macronutrients.protein}g (${macronutrients.proteinPercentage}%)`);
            this._process.push(`碳水化合物: ${macronutrients.carbs}g (${macronutrients.carbsPercentage}%)`);
            this._process.push(`脂肪: ${macronutrients.fat}g (${macronutrients.fatPercentage}%)`);

            // 评估健康风险
            const healthRisks = this.assessHealthRisks(bmi, age, weightLossRate, healthConditions);
            if (healthRisks.length > 0) {
              this._process.push(`健康风险评估: ${healthRisks.join(', ')}`);
            }

            // 构建结果对象
            const result = {
              bmi: bmi.toFixed(2),
              bmr: Math.round(bmr),
              tdee: Math.round(tdee),
              weightLossGoal: weightLossGoal.toFixed(1),
              dailyCalories: dailyCalories,
              daysToGoal: daysToGoal,
              targetDate: targetDate,
              weeklyLossRate: this.getWeeklyLossRate(weightLossRate),
              macronutrients: macronutrients,
              healthRisks: healthRisks,
              gender: gender,
              age: age,
              height: height,
              weight: weight,
              targetWeight: targetWeight,
              activityLevel: activityLevel,
              weightLossRate: weightLossRate,
              dietPreference: dietPreference,
              exercisePreference: exercisePreference
            };

            // 获取减肥建议
            this.getWeightLossRecommendations(result)
              .then(recommendations => {
                result.recommendations = recommendations;
                resolve({
                  result: result,
                  process: this._process
                });
              })
              .catch(error => {
                console.error('获取减肥建议失败', error);
                // 即使获取建议失败，也返回基本计算结果
                resolve({
                  result: result,
                  process: this._process
                });
              });
          } catch (error) {
            console.error('减肥计算失败', error);
            reject(error);
          }
        })
        .catch(error => {
          console.error('获取健康计算配置失败', error);
          reject(error);
        });
    });
  },

  /**
   * 计算BMI
   * 
   * @param {Number} height - 身高(cm)
   * @param {Number} weight - 体重(kg)
   * @returns {Number} BMI值
   */
  calculateBMI: function (height, weight) {
    // BMI计算公式：体重(kg) / 身高(m)²
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

    this._process.push(`BMI计算公式: 体重(kg) / 身高(m)²`);
    this._process.push(`BMI = ${weight} / (${heightInMeters.toFixed(2)} × ${heightInMeters.toFixed(2)}) = ${bmi.toFixed(2)}`);

    return bmi;
  },

  /**
   * 计算基础代谢率(BMR)
   * 使用Mifflin-St Jeor公式，这是目前最准确的BMR计算公式之一
   * 
   * @param {String} gender - 性别
   * @param {Number} age - 年龄
   * @param {Number} height - 身高(cm)
   * @param {Number} weight - 体重(kg)
   * @param {Object} config - 健康计算配置
   * @returns {Number} 基础代谢率(千卡/天)
   */
  calculateBMR: function (gender, age, height, weight, config) {
    // 使用Mifflin-St Jeor公式计算BMR
    let bmr = 0;
    let formulaText = '';

    if (gender === 'male') {
      // 男性: BMR = (10 × 体重kg) + (6.25 × 身高cm) - (5 × 年龄) + 5
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
      formulaText = `(10 × ${weight}) + (6.25 × ${height}) - (5 × ${age}) + 5`;
    } else {
      // 女性: BMR = (10 × 体重kg) + (6.25 × 身高cm) - (5 × 年龄) - 161
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
      formulaText = `(10 × ${weight}) + (6.25 × ${height}) - (5 × ${age}) - 161`;
    }

    this._process.push(`BMR计算公式(Mifflin-St Jeor): ${formulaText}`);
    this._process.push(`BMR = ${bmr.toFixed(2)} 千卡/天`);

    return bmr;
  },

  /**
   * 计算每日总能量消耗(TDEE)
   * TDEE = BMR × 活动系数
   * 
   * @param {Number} bmr - 基础代谢率
   * @param {String} activityLevel - 活动水平
   * @param {Object} config - 健康计算配置
   * @returns {Number} 每日总能量消耗(千卡/天)
   */
  calculateTDEE: function (bmr, activityLevel, config) {
    // 获取活动系数
    const activityFactors = config.data.activityFactors;
    const activityFactor = activityFactors.find(item => item.level === activityLevel).factor;
    const activityLevelName = activityFactors.find(item => item.level === activityLevel).name;

    this._process.push(`活动水平: ${activityLevelName}`);
    this._process.push(`活动系数: ${activityFactor}`);

    // 计算TDEE
    const tdee = bmr * activityFactor;

    this._process.push(`TDEE计算公式: BMR × 活动系数`);
    this._process.push(`TDEE = ${bmr.toFixed(2)} × ${activityFactor} = ${tdee.toFixed(2)} 千卡/天`);

    return tdee;
  },

  /**
   * 计算每日能量缺口
   * 根据减重速度确定每日能量缺口
   * 
   * @param {String} weightLossRate - 减重速度
   * @returns {Number} 每日能量缺口(千卡)
   */
  calculateCalorieDeficit: function (weightLossRate) {
    // 根据减重速度确定每日能量缺口
    // 慢速: 每日缺口300-400千卡，每周减重约0.3-0.4kg
    // 中速: 每日缺口500-600千卡，每周减重约0.5-0.6kg
    // 快速: 每日缺口750-1000千卡，每周减重约0.75-1kg
    let deficit = 0;

    switch (weightLossRate) {
      case 'slow':
        deficit = 350; // 平均值
        break;
      case 'moderate':
        deficit = 550; // 平均值
        break;
      case 'fast':
        deficit = 850; // 平均值
        break;
      default:
        deficit = 550; // 默认中速
    }

    this._process.push(`减重速度: ${this.getWeightLossRateName(weightLossRate)}`);
    this._process.push(`每日能量缺口: ${deficit} 千卡`);

    return deficit;
  },

  /**
   * 计算达成目标所需天数
   * 基于能量平衡原理：减少7700千卡≈减重1kg
   * 
   * @param {Number} weightLossGoal - 减重目标(kg)
   * @param {Number} calorieDeficit - 每日能量缺口(千卡)
   * @returns {Number} 所需天数
   */
  calculateDaysToGoal: function (weightLossGoal, calorieDeficit) {
    // 能量平衡原理：减少7700千卡≈减重1kg
    const caloriesPerKg = 7700;
    const totalCaloriesNeeded = weightLossGoal * caloriesPerKg;
    const daysToGoal = Math.ceil(totalCaloriesNeeded / calorieDeficit);

    this._process.push(`能量平衡原理: 减少7700千卡 ≈ 减重1kg`);
    this._process.push(`总能量缺口需求: ${weightLossGoal} × 7700 = ${totalCaloriesNeeded.toFixed(0)} 千卡`);
    this._process.push(`达成目标所需天数: ${totalCaloriesNeeded.toFixed(0)} ÷ ${calorieDeficit} = ${daysToGoal} 天`);

    return daysToGoal;
  },

  /**
   * 计算目标达成日期
   * 
   * @param {Number} daysToGoal - 所需天数
   * @returns {Date} 目标达成日期
   */
  calculateTargetDate: function (daysToGoal) {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysToGoal);

    this._process.push(`目标达成日期: ${this.formatDate(targetDate)}`);

    return targetDate;
  },

  /**
   * 计算宏量营养素分配
   * 根据总热量、体重和饮食偏好计算蛋白质、碳水化合物和脂肪的摄入量
   * 
   * @param {Number} calories - 每日总热量
   * @param {Number} weight - 体重(kg)
   * @param {String} dietPreference - 饮食偏好
   * @returns {Object} 宏量营养素分配
   */
  calculateMacronutrients: function (calories, weight, dietPreference) {
    // 蛋白质、碳水化合物和脂肪的热量转换系数
    const proteinCaloriesPerGram = 4;
    const carbsCaloriesPerGram = 4;
    const fatCaloriesPerGram = 9;

    // 根据饮食偏好设置宏量营养素比例
    let proteinPercentage = 0;
    let carbsPercentage = 0;
    let fatPercentage = 0;

    switch (dietPreference) {
      case 'balanced':
        // 均衡饮食: 蛋白质30%，碳水45%，脂肪25%
        proteinPercentage = 0.30;
        carbsPercentage = 0.45;
        fatPercentage = 0.25;
        break;
      case 'low_carb':
        // 低碳水饮食: 蛋白质35%，碳水25%，脂肪40%
        proteinPercentage = 0.35;
        carbsPercentage = 0.25;
        fatPercentage = 0.40;
        break;
      case 'high_protein':
        // 高蛋白饮食: 蛋白质40%，碳水35%，脂肪25%
        proteinPercentage = 0.40;
        carbsPercentage = 0.35;
        fatPercentage = 0.25;
        break;
      case 'mediterranean':
        // 地中海饮食: 蛋白质25%，碳水50%，脂肪25%
        proteinPercentage = 0.25;
        carbsPercentage = 0.50;
        fatPercentage = 0.25;
        break;
      default:
        // 默认均衡饮食
        proteinPercentage = 0.30;
        carbsPercentage = 0.45;
        fatPercentage = 0.25;
    }

    // 计算各宏量营养素的热量
    const proteinCalories = calories * proteinPercentage;
    const carbsCalories = calories * carbsPercentage;
    const fatCalories = calories * fatPercentage;

    // 计算各宏量营养素的克数
    const proteinGrams = Math.round(proteinCalories / proteinCaloriesPerGram);
    const carbsGrams = Math.round(carbsCalories / carbsCaloriesPerGram);
    const fatGrams = Math.round(fatCalories / fatCaloriesPerGram);

    // 计算蛋白质每公斤体重的摄入量
    const proteinPerKg = (proteinGrams / weight).toFixed(1);

    this._process.push(`宏量营养素分配(${this.getDietPreferenceName(dietPreference)}):`);
    this._process.push(`- 蛋白质: ${proteinGrams}g (${Math.round(proteinPercentage * 100)}% 总热量，${proteinPerKg}g/kg体重)`);
    this._process.push(`- 碳水化合物: ${carbsGrams}g (${Math.round(carbsPercentage * 100)}% 总热量)`);
    this._process.push(`- 脂肪: ${fatGrams}g (${Math.round(fatPercentage * 100)}% 总热量)`);

    return {
      protein: proteinGrams,
      carbs: carbsGrams,
      fat: fatGrams,
      proteinPercentage: Math.round(proteinPercentage * 100),
      carbsPercentage: Math.round(carbsPercentage * 100),
      fatPercentage: Math.round(fatPercentage * 100),
      proteinPerKg: proteinPerKg
    };
  },

  /**
   * 评估健康风险
   * 根据BMI、年龄、减重速度和健康状况评估潜在健康风险
   * 
   * @param {Number} bmi - BMI值
   * @param {Number} age - 年龄
   * @param {String} weightLossRate - 减重速度
   * @param {Array} healthConditions - 健康状况
   * @returns {Array} 健康风险列表
   */
  assessHealthRisks: function (bmi, age, weightLossRate, healthConditions) {
    const risks = [];

    // 根据BMI评估风险
    if (bmi < 18.5) {
      risks.push('BMI过低，不建议减重');
    } else if (bmi >= 40) {
      risks.push('BMI过高，建议在医生指导下减重');
    }

    // 根据年龄评估风险
    if (age > 65) {
      risks.push('年龄较大，减重过程中需注意肌肉流失风险');
    }

    // 根据减重速度评估风险
    if (weightLossRate === 'fast' && bmi < 30) {
      risks.push('快速减重可能导致营养不良和肌肉流失');
    }

    // 根据健康状况评估风险
    if (healthConditions.includes('diabetes')) {
      risks.push('糖尿病患者需在医生指导下调整饮食和运动');
    }

    if (healthConditions.includes('hypertension')) {
      risks.push('高血压患者需控制钠摄入，定期监测血压');
    }

    if (healthConditions.includes('heart_disease')) {
      risks.push('心脏病患者需在医生指导下进行适当运动');
    }

    if (healthConditions.includes('kidney_disease')) {
      risks.push('肾脏疾病患者需控制蛋白质摄入，咨询医生建议');
    }

    if (healthConditions.includes('pregnancy')) {
      risks.push('孕期不建议减重，应咨询医生制定合理的营养计划');
    }

    if (healthConditions.includes('eating_disorder')) {
      risks.push('有进食障碍史者应在专业人士指导下制定饮食计划');
    }

    return risks;
  },

  /**
   * 获取减肥建议
   * 使用推荐引擎生成个性化减肥建议
   * 
   * @param {Object} result - 计算结果
   * @returns {Promise<Array>} 建议列表
   */
  getWeightLossRecommendations: function (result) {
    return new Promise((resolve, reject) => {
      // 使用推荐引擎获取建议
      recommendationEngine.getRecommendations('weight_loss', result)
        .then(recommendations => {
          resolve(recommendations);
        })
        .catch(error => {
          console.error('获取减肥建议失败', error);
          reject(error);
        });
    });
  },

  /**
   * 获取每周减重速度
   * 
   * @param {String} weightLossRate - 减重速度
   * @returns {Number} 每周减重公斤数
   */
  getWeeklyLossRate: function (weightLossRate) {
    switch (weightLossRate) {
      case 'slow':
        return 0.35; // 每周约0.35kg
      case 'moderate':
        return 0.55; // 每周约0.55kg
      case 'fast':
        return 0.85; // 每周约0.85kg
      default:
        return 0.55; // 默认中速
    }
  },

  /**
   * 格式化日期
   * 
   * @param {Date} date - 日期对象
   * @returns {String} 格式化的日期字符串
   */
  formatDate: function (date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}年${month}月${day}日`;
  },

  /**
   * 获取活动水平名称
   * 
   * @param {String} level - 活动水平代码
   * @returns {String} 活动水平名称
   */
  getActivityLevelName: function (level) {
    const levelNames = {
      'sedentary': '久坐不动',
      'lightlyActive': '轻度活动',
      'moderatelyActive': '中度活动',
      'veryActive': '高度活动',
      'extraActive': '极高活动'
    };

    return levelNames[level] || level;
  },

  /**
   * 获取减重速度名称
   * 
   * @param {String} rate - 减重速度代码
   * @returns {String} 减重速度名称
   */
  getWeightLossRateName: function (rate) {
    const rateNames = {
      'slow': '慢速(每周约0.35kg)',
      'moderate': '中速(每周约0.55kg)',
      'fast': '快速(每周约0.85kg)'
    };

    return rateNames[rate] || rate;
  },

  /**
   * 获取饮食偏好名称
   * 
   * @param {String} preference - 饮食偏好代码
   * @returns {String} 饮食偏好名称
   */
  getDietPreferenceName: function (preference) {
    const preferenceNames = {
      'balanced': '均衡饮食',
      'low_carb': '低碳水饮食',
      'high_protein': '高蛋白饮食',
      'mediterranean': '地中海饮食'
    };

    return preferenceNames[preference] || preference;
  },

  /**
   * 获取健康状况名称
   * 
   * @param {String} condition - 健康状况代码
   * @returns {String} 健康状况名称
   */
  getHealthConditionName: function (condition) {
    const conditionNames = {
      'diabetes': '糖尿病',
      'hypertension': '高血压',
      'heart_disease': '心脏病',
      'kidney_disease': '肾脏疾病',
      'pregnancy': '怀孕',
      'eating_disorder': '进食障碍史',
      'thyroid': '甲状腺问题',
      'joint_pain': '关节疼痛'
    };

    return conditionNames[condition] || condition;
  },

  /**
   * 获取运动偏好名称
   * 
   * @param {String} preference - 运动偏好代码
   * @returns {String} 运动偏好名称
   */
  getExercisePreferenceName: function (preference) {
    const preferenceNames = {
      'cardio': '有氧运动',
      'strength': '力量训练',
      'mixed': '混合训练',
      'lowImpact': '低冲击运动'
    };

    return preferenceNames[preference] || preference;
  },

  /**
   * 获取计算过程
   * @returns {Array} 计算过程步骤数组
   */
  getCalculationProcess: function () {
    return this._process;
  }
};

module.exports = weightLossCalculator;