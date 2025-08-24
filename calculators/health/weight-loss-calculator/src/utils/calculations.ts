import { UserProfile, HealthMetrics } from '../types';

export const calculateHealthMetrics = (profile: UserProfile): HealthMetrics => {
  const { height, weight, age, gender, activityLevel } = profile;
  
  // BMR 计算 (Mifflin-St Jeor Equation)
  const baseBMR = gender === 'male' 
    ? 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
    : 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    
  // TDEE 计算
  const activityMultiplier = {
    light: 1.375,
    moderate: 1.55,
    heavy: 1.725,
    extreme: 1.9
  };
  
  const tdee = baseBMR * activityMultiplier[activityLevel];
  
  // BMI 计算
  const heightInM = height / 100;
  const bmi = weight / (heightInM * heightInM);
  
  // 理想体重计算 (根据BMI 22)
  const idealWeight = 22 * heightInM * heightInM;
  
  // 体脂率估算 (根据BMI和年龄)
  const bodyFatRate = gender === 'male' 
    ? (1.20 * bmi) + (0.23 * age) - 16.2
    : (1.20 * bmi) + (0.23 * age) - 5.4;
    
  // 瘦体重
  const leanBodyMass = weight * (1 - bodyFatRate / 100);
  
  // 肌肉量估算
  const muscleRate = leanBodyMass / weight * 100;
  
  // 代谢年龄估算
  const metabolicAge = Math.round((baseBMR - 1200) / 10 + age);
  
  // 身体年龄估算
  const bodyAge = Math.round(age + (bmi - 22) * 0.5);
  
  // 内脏脂肪等级
  const visceralFatLevel = Math.max(1, Math.min(59, Math.round((bodyFatRate - 10) / 2)));

  return {
    bmr: Math.round(baseBMR),
    tdee: Math.round(tdee),
    bmi: Math.round(bmi * 10) / 10,
    bodyFatRate: Math.max(5, Math.min(50, Math.round(bodyFatRate * 10) / 10)),
    waterPercentage: Math.round(65 - bodyFatRate / 2),
    idealWeight: Math.round(idealWeight * 10) / 10,
    leanBodyMass: Math.round(leanBodyMass * 10) / 10,
    muscleRate: Math.round(muscleRate * 10) / 10,
    metabolicAge: Math.max(18, Math.min(80, metabolicAge)),
    bodyAge: Math.max(18, Math.min(80, bodyAge)),
    visceralFatLevel
  };
};

export const getHealthAdvice = (metrics: HealthMetrics, profile: UserProfile): string[] => {
  const advice: string[] = [];
  
  if (metrics.bmi < 18.5) {
    advice.push('您的BMI偏低，建议增加营养摄入，适当进行力量训练');
  } else if (metrics.bmi > 25) {
    advice.push('建议控制热量摄入，增加有氧运动，将BMI控制在正常范围');
  }
  
  if (metrics.bodyFatRate && metrics.bodyFatRate > 25) {
    advice.push('体脂率偏高，建议结合有氧运动和力量训练，控制饮食热量');
  }
  
  if (metrics.metabolicAge && metrics.metabolicAge > profile.age + 5) {
    advice.push('代谢年龄偏高，建议增加运动量，提高基础代谢率');
  }
  
  advice.push('保持规律作息，每日饮水量不少于8杯');
  advice.push('建议每周进行150分钟中等强度有氧运动');
  
  return advice.slice(0, 5);
};