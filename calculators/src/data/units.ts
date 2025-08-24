export interface Unit {
  id: string;
  category: string;
  name: string;
  symbol: string;
  toBase: number;
  fromBase: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  units: Unit[];
}

export const unitsData: Category[] = [
  {
    id: 'length',
    name: '长度',
    icon: '📏',
    units: [
      { id: 'length_km', category: 'length', name: '千米', symbol: 'km', toBase: 1000, fromBase: 0.001 },
      { id: 'length_m', category: 'length', name: '米', symbol: 'm', toBase: 1, fromBase: 1 },
      { id: 'length_cm', category: 'length', name: '厘米', symbol: 'cm', toBase: 0.01, fromBase: 100 },
      { id: 'length_mm', category: 'length', name: '毫米', symbol: 'mm', toBase: 0.001, fromBase: 1000 },
      { id: 'length_um', category: 'length', name: '微米', symbol: 'μm', toBase: 0.000001, fromBase: 1000000 },
      { id: 'length_nm', category: 'length', name: '纳米', symbol: 'nm', toBase: 0.000000001, fromBase: 1000000000 },
      { id: 'length_in', category: 'length', name: '英寸', symbol: 'in', toBase: 0.0254, fromBase: 39.3701 },
      { id: 'length_ft', category: 'length', name: '英尺', symbol: 'ft', toBase: 0.3048, fromBase: 3.28084 },
      { id: 'length_yd', category: 'length', name: '码', symbol: 'yd', toBase: 0.9144, fromBase: 1.09361 },
      { id: 'length_mi', category: 'length', name: '英里', symbol: 'mi', toBase: 1609.34, fromBase: 0.000621371 },
    ]
  },
  {
    id: 'area',
    name: '面积',
    icon: '⬜',
    units: [
      { id: 'area_km2', category: 'area', name: '平方千米', symbol: 'km²', toBase: 1000000, fromBase: 0.000001 },
      { id: 'area_m2', category: 'area', name: '平方米', symbol: 'm²', toBase: 1, fromBase: 1 },
      { id: 'area_cm2', category: 'area', name: '平方厘米', symbol: 'cm²', toBase: 0.0001, fromBase: 10000 },
      { id: 'area_mm2', category: 'area', name: '平方毫米', symbol: 'mm²', toBase: 0.000001, fromBase: 1000000 },
      { id: 'area_ha', category: 'area', name: '公顷', symbol: 'ha', toBase: 10000, fromBase: 0.0001 },
      { id: 'area_ac', category: 'area', name: '英亩', symbol: 'ac', toBase: 4046.86, fromBase: 0.000247105 },
      { id: 'area_ft2', category: 'area', name: '平方英尺', symbol: 'ft²', toBase: 0.092903, fromBase: 10.7639 },
      { id: 'area_in2', category: 'area', name: '平方英寸', symbol: 'in²', toBase: 0.00064516, fromBase: 1550 },
    ]
  },
  {
    id: 'volume',
    name: '体积',
    icon: '🧊',
    units: [
      { id: 'volume_m3', category: 'volume', name: '立方米', symbol: 'm³', toBase: 1, fromBase: 1 },
      { id: 'volume_l', category: 'volume', name: '升', symbol: 'L', toBase: 0.001, fromBase: 1000 },
      { id: 'volume_ml', category: 'volume', name: '毫升', symbol: 'mL', toBase: 0.000001, fromBase: 1000000 },
      { id: 'volume_cm3', category: 'volume', name: '立方厘米', symbol: 'cm³', toBase: 0.000001, fromBase: 1000000 },
      { id: 'volume_mm3', category: 'volume', name: '立方毫米', symbol: 'mm³', toBase: 0.000000001, fromBase: 1000000000 },
      { id: 'volume_ft3', category: 'volume', name: '立方英尺', symbol: 'ft³', toBase: 0.0283168, fromBase: 35.3147 },
      { id: 'volume_in3', category: 'volume', name: '立方英寸', symbol: 'in³', toBase: 0.0000163871, fromBase: 61023.7 },
      { id: 'volume_gal_us', category: 'volume', name: '美制加仑', symbol: 'US gal', toBase: 0.00378541, fromBase: 264.172 },
      { id: 'volume_gal_uk', category: 'volume', name: '英制加仑', symbol: 'UK gal', toBase: 0.00454609, fromBase: 219.969 },
    ]
  },
  {
    id: 'temperature',
    name: '温度',
    icon: '🌡️',
    units: [
      { id: 'temp_c', category: 'temperature', name: '摄氏度', symbol: '°C', toBase: 1, fromBase: 1 },
      { id: 'temp_f', category: 'temperature', name: '华氏度', symbol: '°F', toBase: 1, fromBase: 1 },
      { id: 'temp_k', category: 'temperature', name: '开尔文', symbol: 'K', toBase: 1, fromBase: 1 },
      { id: 'temp_r', category: 'temperature', name: '兰氏度', symbol: '°R', toBase: 1, fromBase: 1 },
    ]
  },
  {
    id: 'weight',
    name: '重量',
    icon: '⚖️',
    units: [
      { id: 'weight_t', category: 'weight', name: '吨', symbol: 't', toBase: 1000, fromBase: 0.001 },
      { id: 'weight_kg', category: 'weight', name: '千克', symbol: 'kg', toBase: 1, fromBase: 1 },
      { id: 'weight_g', category: 'weight', name: '克', symbol: 'g', toBase: 0.001, fromBase: 1000 },
      { id: 'weight_mg', category: 'weight', name: '毫克', symbol: 'mg', toBase: 0.000001, fromBase: 1000000 },
      { id: 'weight_lb', category: 'weight', name: '磅', symbol: 'lb', toBase: 0.453592, fromBase: 2.20462 },
      { id: 'weight_oz', category: 'weight', name: '盎司', symbol: 'oz', toBase: 0.0283495, fromBase: 35.274 },
      { id: 'weight_ct', category: 'weight', name: '克拉', symbol: 'ct', toBase: 0.0002, fromBase: 5000 },
    ]
  },
  {
    id: 'time',
    name: '时间',
    icon: '⏰',
    units: [
      { id: 'time_ns', category: 'time', name: '纳秒', symbol: 'ns', toBase: 0.000000001, fromBase: 1000000000 },
      { id: 'time_us', category: 'time', name: '微秒', symbol: 'μs', toBase: 0.000001, fromBase: 1000000 },
      { id: 'time_ms', category: 'time', name: '毫秒', symbol: 'ms', toBase: 0.001, fromBase: 1000 },
      { id: 'time_s', category: 'time', name: '秒', symbol: 's', toBase: 1, fromBase: 1 },
      { id: 'time_min', category: 'time', name: '分钟', symbol: 'min', toBase: 60, fromBase: 0.0166667 },
      { id: 'time_h', category: 'time', name: '小时', symbol: 'h', toBase: 3600, fromBase: 0.000277778 },
      { id: 'time_day', category: 'time', name: '天', symbol: 'day', toBase: 86400, fromBase: 0.0000115741 },
      { id: 'time_week', category: 'time', name: '周', symbol: 'week', toBase: 604800, fromBase: 0.00000165344 },
      { id: 'time_month', category: 'time', name: '月', symbol: 'month', toBase: 2629746, fromBase: 0.000000380265 },
      { id: 'time_year', category: 'time', name: '年', symbol: 'year', toBase: 31556952, fromBase: 0.0000000316888 },
    ]
  },
  {
    id: 'speed',
    name: '速度',
    icon: '💨',
    units: [
      { id: 'speed_ms', category: 'speed', name: '米/秒', symbol: 'm/s', toBase: 1, fromBase: 1 },
      { id: 'speed_kmh', category: 'speed', name: '千米/时', symbol: 'km/h', toBase: 0.277778, fromBase: 3.6 },
      { id: 'speed_mph', category: 'speed', name: '英里/时', symbol: 'mph', toBase: 0.44704, fromBase: 2.23694 },
      { id: 'speed_knot', category: 'speed', name: '节', symbol: 'knot', toBase: 0.514444, fromBase: 1.94384 },
      { id: 'speed_fts', category: 'speed', name: '英尺/秒', symbol: 'ft/s', toBase: 0.3048, fromBase: 3.28084 },
    ]
  },
  {
    id: 'pressure',
    name: '压力',
    icon: '🌪️',
    units: [
      { id: 'pressure_pa', category: 'pressure', name: '帕斯卡', symbol: 'Pa', toBase: 1, fromBase: 1 },
      { id: 'pressure_kpa', category: 'pressure', name: '千帕', symbol: 'kPa', toBase: 1000, fromBase: 0.001 },
      { id: 'pressure_mpa', category: 'pressure', name: '兆帕', symbol: 'MPa', toBase: 1000000, fromBase: 0.000001 },
      { id: 'pressure_bar', category: 'pressure', name: '巴', symbol: 'bar', toBase: 100000, fromBase: 0.00001 },
      { id: 'pressure_atm', category: 'pressure', name: '标准大气压', symbol: 'atm', toBase: 101325, fromBase: 0.00000986923 },
      { id: 'pressure_psi', category: 'pressure', name: '磅/平方英寸', symbol: 'psi', toBase: 6894.76, fromBase: 0.000145038 },
      { id: 'pressure_mmhg', category: 'pressure', name: '毫米汞柱', symbol: 'mmHg', toBase: 133.322, fromBase: 0.007501 },
    ]
  },
  {
    id: 'energy',
    name: '能量',
    icon: '⚡',
    units: [
      { id: 'energy_j', category: 'energy', name: '焦耳', symbol: 'J', toBase: 1, fromBase: 1 },
      { id: 'energy_kj', category: 'energy', name: '千焦', symbol: 'kJ', toBase: 1000, fromBase: 0.001 },
      { id: 'energy_cal', category: 'energy', name: '卡路里', symbol: 'cal', toBase: 4.184, fromBase: 0.239006 },
      { id: 'energy_kcal', category: 'energy', name: '千卡', symbol: 'kcal', toBase: 4184, fromBase: 0.000239006 },
      { id: 'energy_wh', category: 'energy', name: '瓦时', symbol: 'Wh', toBase: 3600, fromBase: 0.000277778 },
      { id: 'energy_kwh', category: 'energy', name: '千瓦时', symbol: 'kWh', toBase: 3600000, fromBase: 2.77778e-7 },
      { id: 'energy_btu', category: 'energy', name: '英热单位', symbol: 'BTU', toBase: 1055.06, fromBase: 0.000947817 },
    ]
  },
  {
    id: 'power',
    name: '功率',
    icon: '⚙️',
    units: [
      { id: 'power_w', category: 'power', name: '瓦特', symbol: 'W', toBase: 1, fromBase: 1 },
      { id: 'power_kw', category: 'power', name: '千瓦', symbol: 'kW', toBase: 1000, fromBase: 0.001 },
      { id: 'power_mw', category: 'power', name: '兆瓦', symbol: 'MW', toBase: 1000000, fromBase: 0.000001 },
      { id: 'power_hp', category: 'power', name: '马力', symbol: 'hp', toBase: 745.7, fromBase: 0.00134102 },
      { id: 'power_btuh', category: 'power', name: '英热/时', symbol: 'BTU/h', toBase: 0.293071, fromBase: 3.41214 },
    ]
  },
  {
    id: 'data',
    name: '数据',
    icon: '💾',
    units: [
      { id: 'data_bit', category: 'data', name: '比特', symbol: 'bit', toBase: 1, fromBase: 1 },
      { id: 'data_byte', category: 'data', name: '字节', symbol: 'Byte', toBase: 8, fromBase: 0.125 },
      { id: 'data_kb', category: 'data', name: '千字节', symbol: 'KB', toBase: 8192, fromBase: 0.0001220703125 },
      { id: 'data_mb', category: 'data', name: '兆字节', symbol: 'MB', toBase: 8388608, fromBase: 1.19209289551e-7 },
      { id: 'data_gb', category: 'data', name: '吉字节', symbol: 'GB', toBase: 8589934592, fromBase: 1.16415321827e-10 },
      { id: 'data_tb', category: 'data', name: '太字节', symbol: 'TB', toBase: 8796093022208, fromBase: 1.13686837722e-13 },
    ]
  }
];

export const allCategories = [
  { id: 'math', name: '数学', categories: ['length', 'area', 'volume'] },
  { id: 'life', name: '生活', categories: ['temperature', 'weight', 'time', 'speed'] },
  { id: 'engineering', name: '工程&科学', categories: ['pressure', 'energy', 'power', 'data'] }
];

export const getAllUnits = (): Unit[] => {
  return unitsData.reduce((acc, category) => [...acc, ...category.units], [] as Unit[]);
};

export const getUnitsByCategory = (categoryId: string): Unit[] => {
  const category = unitsData.find(cat => cat.id === categoryId);
  return category ? category.units : [];
};

export const findUnitById = (unitId: string): Unit | undefined => {
  return getAllUnits().find(unit => unit.id === unitId);
};

// 温度转换特殊处理
export const convertTemperature = (value: number, fromUnit: string, toUnit: string): number => {
  // 先转换为摄氏度
  let celsius = value;
  switch (fromUnit) {
    case '°F':
      celsius = (value - 32) * 5 / 9;
      break;
    case 'K':
      celsius = value - 273.15;
      break;
    case '°R':
      celsius = (value - 491.67) * 5 / 9;
      break;
  }
  
  // 从摄氏度转换为目标单位
  switch (toUnit) {
    case '°C':
      return celsius;
    case '°F':
      return celsius * 9 / 5 + 32;
    case 'K':
      return celsius + 273.15;
    case '°R':
      return celsius * 9 / 5 + 491.67;
    default:
      return celsius;
  }
};