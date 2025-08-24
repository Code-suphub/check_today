import { Device, FormField } from '../types';

export function calculatePowerConsumption(device: Device, parameters: Record<string, any>): number {
  // 将参数注入到公式中
  let formula = device.formula;
  
  // 处理所有参数，包括必填和可选
  const allFields = [...device.required, ...device.optional];
  
  allFields.forEach((field: FormField) => {
    let value = parameters[field.key];
    
    // 如果参数没有提供值，使用默认值
    if (value === undefined || value === null || value === '') {
      if (field.default !== undefined) {
        value = field.default;
      } else if (field.type === 'switch') {
        value = false;
      } else if (field.type === 'number' || field.type === 'slider') {
        value = 0;
      } else {
        value = '';
      }
    }
    
    // 处理不同类型的值
    if (field.type === 'switch') {
      value = value ? 1 : 0;
    } else if (field.type === 'select') {
      // 保持字符串值用于公式中的条件判断
    } else {
      // 确保数值类型
      value = parseFloat(value) || 0;
    }
    
    // 在公式中替换参数
    const regex = new RegExp(`\\b${field.key}\\b`, 'g');
    formula = formula.replace(regex, String(value));
  });
  
  try {
    // 处理三元运算符和比较运算符
    formula = formula.replace(/===\s*"([^"]+)"/g, '==="$1"');
    formula = formula.replace(/!==\s*"([^"]+)"/g, '!=="$1"');
    
    // 计算结果
    const result = eval(formula);
    return Math.max(0, result); // 确保结果不为负数
  } catch (error) {
    console.error('公式计算错误:', error, '公式:', formula);
    return 0;
  }
}

export function calculateCost(powerConsumption: number, electricityPrice: number = 0.6): number {
  return powerConsumption * electricityPrice;
}

export function calculateCarbonFootprint(powerConsumption: number, carbonFactor: number = 0.5839): number {
  return powerConsumption * carbonFactor; // kg CO2
}

export function formatPowerConsumption(value: number): string {
  if (value >= 1) {
    return `${value.toFixed(2)} kWh`;
  } else {
    return `${(value * 1000).toFixed(0)} Wh`;
  }
}

export function formatCost(value: number): string {
  return `¥${value.toFixed(2)}`;
}

export function formatCarbonFootprint(value: number): string {
  if (value >= 1) {
    return `${value.toFixed(2)} kg CO₂`;
  } else {
    return `${(value * 1000).toFixed(0)} g CO₂`;
  }
}