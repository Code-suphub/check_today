/**
 * 健康指标计算服务
 * 基于原有calculateMetabolism方法的增强版本
 */

/**
 * 计算健康指标
 * @param {Object} profile 用户档案
 * @param {number} profile.height 身高(cm)
 * @param {number} profile.weight 体重(kg)
 * @param {number} profile.age 年龄
 * @param {string} profile.gender 性别 'male'|'female'
 * @param {string} profile.activityLevel 活动水平 'light'|'moderate'|'heavy'|'extreme'
 * @returns {Object} 健康指标
 */
function calculateHealthMetrics(profile) {
  const { height, weight, age, gender, activityLevel } = profile;
  
  if (!height || !weight || !age) {
    throw new Error('身高、体重、年龄不能为空');
  }

  const h = parseFloat(height);
  const w = parseFloat(weight);
  const a = parseInt(age);

  // 改进的BMR计算 - 结合多种公式提高准确性
  let bmr;
  let bmrMifflin, bmrHarrisBenedict;
  
  // Mifflin-St Jeor方程（最准确）
  if (gender === 'male') {
    bmrMifflin = 10 * w + 6.25 * h - 5 * a + 5;
  } else {
    bmrMifflin = 10 * w + 6.25 * h - 5 * a - 161;
  }
  
  // Harris-Benedict方程（修正版）
  if (gender === 'male') {
    bmrHarrisBenedict = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
  } else {
    bmrHarrisBenedict = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
  }
  
  // 综合BMR（权重：Mifflin 70%, Harris-Benedict 30%）
  bmr = bmrMifflin * 0.7 + bmrHarrisBenedict * 0.3;

  // 改进的TDEE计算 - 考虑年龄和性别差异
  const activityMultipliers = {
    light: gender === 'male' ? 1.375 : 1.35,
    moderate: gender === 'male' ? 1.55 : 1.5,
    heavy: gender === 'male' ? 1.725 : 1.7,
    extreme: gender === 'male' ? 1.9 : 1.85
  };
  
  // 年龄调整因子
  let ageAdjustment = 1;
  if (a > 60) ageAdjustment = 0.95;
  else if (a > 50) ageAdjustment = 0.97;
  else if (a < 25) ageAdjustment = 1.02;
  
  const tdee = bmr * (activityMultipliers[activityLevel] || 1.55) * ageAdjustment;

  // 计算BMI
  const bmi = w / Math.pow(h / 100, 2);

  // 改进的BMI分类（考虑亚洲人群标准）
  let bmiCategory;
  if (bmi < 18.5) bmiCategory = '偏瘦';
  else if (bmi < 23) bmiCategory = '正常';  // 亚洲标准
  else if (bmi < 25) bmiCategory = '偏重';
  else if (bmi < 30) bmiCategory = '超重';
  else bmiCategory = '肥胖';

  // 改进的体脂率计算 (结合多种公式)
  let bodyFat;
  
  // Deurenberg公式
  const deurenbergBF = gender === 'male' ?
    (1.20 * bmi) + (0.23 * a) - 16.2 :
    (1.20 * bmi) + (0.23 * a) - 5.4;
  
  // Jackson-Pollock公式简化版
  const jacksonBF = gender === 'male' ?
    (1.1 * bmi) + (0.23 * a) - 15.8 :
    (1.1 * bmi) + (0.23 * a) - 4.2;
  
  // 综合体脂率
  bodyFat = (deurenbergBF * 0.6 + jacksonBF * 0.4);
  bodyFat = Math.max(3, Math.min(50, bodyFat)); // 限制在合理范围内

  // 更精确的体脂率分类
  let bodyFatCategory;
  if (gender === 'male') {
    if (a < 30) {
      if (bodyFat < 8) bodyFatCategory = '极低';
      else if (bodyFat < 15) bodyFatCategory = '优秀';
      else if (bodyFat < 20) bodyFatCategory = '良好';
      else if (bodyFat < 25) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    } else if (a < 50) {
      if (bodyFat < 10) bodyFatCategory = '极低';
      else if (bodyFat < 17) bodyFatCategory = '优秀';
      else if (bodyFat < 22) bodyFatCategory = '良好';
      else if (bodyFat < 27) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    } else {
      if (bodyFat < 12) bodyFatCategory = '极低';
      else if (bodyFat < 20) bodyFatCategory = '优秀';
      else if (bodyFat < 25) bodyFatCategory = '良好';
      else if (bodyFat < 30) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    }
  } else {
    if (a < 30) {
      if (bodyFat < 16) bodyFatCategory = '极低';
      else if (bodyFat < 22) bodyFatCategory = '优秀';
      else if (bodyFat < 28) bodyFatCategory = '良好';
      else if (bodyFat < 35) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    } else if (a < 50) {
      if (bodyFat < 18) bodyFatCategory = '极低';
      else if (bodyFat < 24) bodyFatCategory = '优秀';
      else if (bodyFat < 30) bodyFatCategory = '良好';
      else if (bodyFat < 37) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    } else {
      if (bodyFat < 20) bodyFatCategory = '极低';
      else if (bodyFat < 27) bodyFatCategory = '优秀';
      else if (bodyFat < 33) bodyFatCategory = '良好';
      else if (bodyFat < 40) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    }
  }

  // 改进的水分含量计算
  const waterContent = gender === 'male' ?
    Math.max(50, Math.min(70, 73 - (bodyFat * 0.7) - (a * 0.1))) :
    Math.max(45, Math.min(65, 68 - (bodyFat * 0.6) - (a * 0.08)));

  // 改进的理想体重计算 (Devine公式 + BMI调整)
  let idealWeight;
  const devineWeight = gender === 'male' ?
    50 + 2.3 * ((h / 2.54) - 60) :
    45.5 + 2.3 * ((h / 2.54) - 60);
  
  // BMI调整（目标BMI 22）
  const targetBMI = 22;
  const bmiIdealWeight = targetBMI * Math.pow(h / 100, 2);
  
  // 综合理想体重
  idealWeight = (devineWeight * 0.6 + bmiIdealWeight * 0.4);
  idealWeight = Math.max(h / 100 * h / 100 * 18.5, Math.min(h / 100 * h / 100 * 25, idealWeight));

  // 计算瘦体重 (Lean Body Mass)
  const leanBodyMass = w * (1 - bodyFat / 100);

  // 估算肌肉量
  const muscleMass = leanBodyMass * (gender === 'male' ? 0.85 : 0.8);

  // 估算骨量
  const boneMass = leanBodyMass * (gender === 'male' ? 0.15 : 0.12);

  // 估算内脏脂肪等级
  const visceralFat = Math.max(1, Math.min(20, 
    (bodyFat - (gender === 'male' ? 10 : 15)) * 0.8 + (bmi - 22) * 0.5
  ));

  // 改进的代谢年龄计算 - 基于BMI、体脂率和BMR综合评估
  let metabolicAge = a; // 从实际年龄开始
  
  // BMI影响（±10岁）
  if (bmi < 18.5) {
    metabolicAge += 2; // 过轻增加2岁
  } else if (bmi >= 25 && bmi < 30) {
    metabolicAge += 3; // 超重增加3岁
  } else if (bmi >= 30 && bmi < 35) {
    metabolicAge += 6; // 肥胖增加6岁
  } else if (bmi >= 35) {
    metabolicAge += 10; // 重度肥胖增加10岁
  }
  
  // 体脂率影响（±8岁）
  const healthyBodyFat = gender === 'male' ? 15 : 25;
  const bodyFatDiff = bodyFat - healthyBodyFat;
  if (bodyFatDiff > 10) {
    metabolicAge += 8; // 体脂过高
  } else if (bodyFatDiff > 5) {
    metabolicAge += 4; // 体脂偏高
  } else if (bodyFatDiff < -5) {
    metabolicAge -= 3; // 体脂很低
  } else if (bodyFatDiff < -2) {
    metabolicAge -= 1; // 体脂良好
  }
  
  // BMR效率影响（±5岁）
  const expectedBmrForWeight = gender === 'male' ? 
    (10 * w + 6.25 * 175 - 5 * 25 + 5) : // 标准男性（175cm, 25岁）
    (10 * w + 6.25 * 165 - 5 * 25 - 161); // 标准女性（165cm, 25岁）
  
  const bmrEfficiency = bmr / expectedBmrForWeight;
  if (bmrEfficiency < 0.9) {
    metabolicAge += 5; // 代谢效率低
  } else if (bmrEfficiency < 0.95) {
    metabolicAge += 2; // 代谢效率偏低
  } else if (bmrEfficiency > 1.1) {
    metabolicAge -= 3; // 代谢效率高
  } else if (bmrEfficiency > 1.05) {
    metabolicAge -= 1; // 代谢效率良好
  }
  
  // 限制在合理范围内
  metabolicAge = Math.max(18, Math.min(80, Math.round(metabolicAge)));

  // 身体年龄计算（综合指标）
  const bodyAge = Math.round((metabolicAge * 0.4 + 
    (bodyFat > (gender === 'male' ? 20 : 30) ? a + 5 : a - 2) * 0.3 +
    (bmi > 25 ? a + 3 : a - 1) * 0.3));

  // 肌肉率计算
  const muscleRate = leanBodyMass / w * 100;
  
  // 蛋白质需求计算
  const proteinNeeds = w * (activityLevel === 'heavy' || activityLevel === 'extreme' ? 1.6 : 1.2);
  
  // 健康评分综合计算
  let healthScore = 100;
  if (bmi < 18.5 || bmi > 25) healthScore -= 15;
  if (bodyFat > (gender === 'male' ? 25 : 32)) healthScore -= 10;
  if (metabolicAge > a + 5) healthScore -= 10;
  if (visceralFat > 10) healthScore -= 15;
  healthScore = Math.max(0, Math.min(100, healthScore));

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    bmi: parseFloat(bmi.toFixed(1)),
    bmiCategory,
    bodyFatRate: parseFloat(bodyFat.toFixed(1)),
    bodyFatCategory,
    waterPercentage: parseFloat(waterContent.toFixed(1)),
    idealWeight: Math.round(idealWeight),
    leanBodyMass: parseFloat(leanBodyMass.toFixed(1)),
    muscleRate: parseFloat(muscleRate.toFixed(1)),
    boneMass: parseFloat(boneMass.toFixed(1)),
    metabolicAge: Math.round(metabolicAge),
    bodyAge: Math.max(18, Math.min(100, bodyAge)),
    visceralFatLevel: Math.round(visceralFat),
    proteinNeeds: Math.round(proteinNeeds),
    healthScore: Math.round(healthScore)
  };
}

/**
 * 获取健康建议
 * @param {Object} metrics 健康指标
 * @param {Object} profile 用户档案
 * @returns {Array} 建议列表
 */
function getHealthAdvice(metrics, profile) {
  const advice = [];
  
  // BMI建议
  if (metrics.bmi < 18.5) {
    advice.push('您的BMI偏低，建议增加营养摄入，适当进行力量训练增加肌肉量');
  } else if (metrics.bmi > 25) {
    advice.push('建议控制热量摄入，增加有氧运动，将BMI控制在正常范围(18.5-24.9)');
  } else if (metrics.bmi > 23) {
    advice.push('BMI略偏高，建议适度控制饮食，增加运动量');
  }
  
  // 体脂率建议
  if (metrics.bodyFatRate > (profile.gender === 'male' ? 25 : 32)) {
    advice.push('体脂率偏高，建议结合有氧运动和力量训练，控制饮食热量');
  } else if (metrics.bodyFatRate < (profile.gender === 'male' ? 8 : 16)) {
    advice.push('体脂率偏低，注意营养均衡，避免过度减脂');
  }
  
  // 代谢年龄建议
  if (metrics.metabolicAge > profile.age + 5) {
    advice.push('代谢年龄偏高，建议增加运动量，提高基础代谢率，多做力量训练');
  } else if (metrics.metabolicAge < profile.age - 5) {
    advice.push('代谢年龄很好，继续保持现有的运动和饮食习惯');
  }
  
  // 内脏脂肪建议
  if (metrics.visceralFatLevel > 10) {
    advice.push('内脏脂肪偏高，建议减少精制糖摄入，增加有氧运动');
  }
  
  // 基础建议
  if (advice.length < 3) {
    advice.push('保持规律作息，每日饮水量不少于8杯水(约2升)');
    advice.push('建议每周进行150分钟中等强度有氧运动');
    advice.push('饮食要均衡，多吃蔬菜水果，控制油盐糖摄入');
  }
  
  // 根据活动水平给建议
  if (profile.activityLevel === 'light') {
    advice.push('您的活动量较少，建议增加日常运动，如快走、爬楼梯等');
  }
  
  return advice.slice(0, 5); // 最多返回5条建议
}

/**
 * 计算热量需求
 * @param {Object} metrics 健康指标
 * @param {string} goal 目标 'lose'|'maintain'|'gain'
 * @returns {Object} 热量需求
 */
function calculateCalorieNeeds(metrics, goal = 'maintain') {
  const { tdee } = metrics;
  
  let targetCalories;
  let weeklyWeightChange;
  
  switch (goal) {
    case 'lose':
      targetCalories = Math.round(tdee - 500); // 每日减少500卡
      weeklyWeightChange = -0.5; // 每周减重0.5kg
      break;
    case 'gain':
      targetCalories = Math.round(tdee + 300); // 每日增加300卡
      weeklyWeightChange = 0.3; // 每周增重0.3kg
      break;
    default:
      targetCalories = Math.round(tdee);
      weeklyWeightChange = 0;
  }
  
  return {
    maintenance: Math.round(tdee),
    target: targetCalories,
    weeklyWeightChange,
    carbsRange: [Math.round(targetCalories * 0.45 / 4), Math.round(targetCalories * 0.65 / 4)], // 碳水45-65%
    proteinRange: [Math.round(targetCalories * 0.15 / 4), Math.round(targetCalories * 0.25 / 4)], // 蛋白质15-25%
    fatRange: [Math.round(targetCalories * 0.20 / 9), Math.round(targetCalories * 0.35 / 9)] // 脂肪20-35%
  };
}

/**
 * 验证用户档案数据
 * @param {Object} profile 用户档案
 * @returns {Object} 验证结果
 */
function validateProfile(profile) {
  const errors = [];
  
  if (!profile.height || profile.height < 100 || profile.height > 250) {
    errors.push('身高应在100-250cm之间');
  }
  
  if (!profile.weight || profile.weight < 20 || profile.weight > 300) {
    errors.push('体重应在20-300kg之间');
  }
  
  if (!profile.age || profile.age < 10 || profile.age > 120) {
    errors.push('年龄应在10-120岁之间');
  }
  
  if (!['male', 'female'].includes(profile.gender)) {
    errors.push('性别必须选择');
  }
  
  if (!['light', 'moderate', 'heavy', 'extreme'].includes(profile.activityLevel)) {
    errors.push('活动水平必须选择');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  calculateHealthMetrics,
  getHealthAdvice,
  calculateCalorieNeeds,
  validateProfile
};