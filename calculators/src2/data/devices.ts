import { Device } from '../types';

export const devices: Device[] = [
  // 家用设备 - 制冷
  {
    id: 'air_conditioner_fixed',
    name: '空调（定频）',
    category: 'home',
    subcategory: 'cooling',
    icon: '❄️',
    required: [
      { key: 'rated_power', label: '额定制冷功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'outdoor_temp', label: '室外温度', unit: '℃', type: 'number', default: 35 },
      { key: 'indoor_temp', label: '设定温度', unit: '℃', type: 'number', default: 26 },
      { key: 'room_area', label: '房间面积', unit: 'm²', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 2.5, max: 5.0, default: 3.2 },
    ],
    formula: '(rated_power * usage_hours * (1 + (outdoor_temp - 35) * 0.02) * (1 + (26 - indoor_temp) * 0.05)) / 1000',
  },
  {
    id: 'air_conditioner_inverter',
    name: '空调（变频）',
    category: 'home',
    subcategory: 'cooling',
    icon: '❄️',
    required: [
      { key: 'rated_power', label: '额定制冷功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'outdoor_temp', label: '室外温度', unit: '℃', type: 'number', default: 35 },
      { key: 'indoor_temp', label: '设定温度', unit: '℃', type: 'number', default: 26 },
      { key: 'room_area', label: '房间面积', unit: 'm²', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 2.5, max: 5.0, default: 3.5 },
      { key: 'inverter_factor', label: '变频修正系数', unit: '', type: 'slider', min: 0.5, max: 0.8, default: 0.65 },
    ],
    formula: '(rated_power * usage_hours * inverter_factor * (1 + (outdoor_temp - 35) * 0.02) * (1 + (26 - indoor_temp) * 0.05)) / 1000',
  },
  {
    id: 'refrigerator',
    name: '冰箱',
    category: 'home',
    subcategory: 'cooling',
    icon: '🧊',
    required: [
      { key: 'daily_consumption', label: '24小时耗电量', unit: 'kWh', type: 'number' },
    ],
    optional: [
      { key: 'ambient_temp', label: '环境温度', unit: '℃', type: 'number', default: 25 },
      { key: 'door_opens', label: '每日开门次数', unit: '次', type: 'number', default: 15 },
      { key: 'energy_class', label: '能效等级', unit: '', type: 'select', default: '3', 
        options: [
          { value: '1', label: '一级能效' },
          { value: '2', label: '二级能效' },
          { value: '3', label: '三级能效' },
        ]
      },
    ],
    formula: 'daily_consumption * (1 + (ambient_temp - 25) * 0.01) * (1 + (door_opens - 15) * 0.002)',
  },
  {
    id: 'electric_fan',
    name: '电风扇',
    category: 'home',
    subcategory: 'cooling',
    icon: '🌀',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'speed_level', label: '风速档位', unit: '', type: 'slider', min: 1, max: 5, default: 3 },
    ],
    formula: '(rated_power * usage_hours * (0.4 + speed_level * 0.15)) / 1000',
  },

  // 家用设备 - 制热
  {
    id: 'electric_heater',
    name: '电暖器',
    category: 'home',
    subcategory: 'heating',
    icon: '🔥',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'room_area', label: '房间面积', unit: 'm²', type: 'number' },
      { key: 'outdoor_temp', label: '室外温度', unit: '℃', type: 'number', default: 5 },
      { key: 'indoor_temp', label: '设定温度', unit: '℃', type: 'number', default: 22 },
    ],
    formula: '(rated_power * usage_hours * (1 + (22 - outdoor_temp) * 0.02)) / 1000',
  },
  {
    id: 'electric_blanket',
    name: '电热毯',
    category: 'home',
    subcategory: 'heating',
    icon: '🛏️',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'temperature_level', label: '温度档位', unit: '', type: 'slider', min: 1, max: 6, default: 3 },
    ],
    formula: '(rated_power * usage_hours * (0.3 + temperature_level * 0.12)) / 1000',
  },
  {
    id: 'water_heater',
    name: '即热式热水器',
    category: 'home',
    subcategory: 'heating',
    icon: '🚿',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'water_temp', label: '出水温度', unit: '℃', type: 'number', default: 42 },
      { key: 'inlet_temp', label: '进水温度', unit: '℃', type: 'number', default: 15 },
    ],
    formula: '(rated_power * usage_hours * (1 + (water_temp - 42) * 0.03)) / 1000',
  },

  // 家用设备 - 厨房
  {
    id: 'rice_cooker',
    name: '电饭煲',
    category: 'home',
    subcategory: 'kitchen',
    icon: '🍚',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'cooking_time', label: '烹饪时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'keep_warm_power', label: '保温功率', unit: 'W', type: 'number', default: 50 },
      { key: 'keep_warm_time', label: '保温时长', unit: 'h', type: 'number', default: 2 },
    ],
    formula: '(rated_power * cooking_time + keep_warm_power * keep_warm_time) / 1000',
  },
  {
    id: 'induction_cooker',
    name: '电磁炉',
    category: 'home',
    subcategory: 'kitchen',
    icon: '🔥',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'power_level', label: '功率档位系数', unit: '', type: 'slider', min: 0.3, max: 1.0, default: 0.8 },
    ],
    formula: '(rated_power * usage_hours * power_level) / 1000',
  },
  {
    id: 'microwave',
    name: '微波炉',
    category: 'home',
    subcategory: 'kitchen',
    icon: '📺',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [],
    formula: '(rated_power * usage_hours) / 1000',
  },
  {
    id: 'electric_oven',
    name: '电烤箱',
    category: 'home',
    subcategory: 'kitchen',
    icon: '🔥',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '烹饪时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'preheat_time', label: '预热时长', unit: 'h', type: 'number', default: 0.2 },
      { key: 'temperature_factor', label: '温控系数', unit: '', type: 'slider', min: 0.9, max: 1.1, default: 1.0 },
    ],
    formula: '(rated_power * (usage_hours + preheat_time) * temperature_factor) / 1000',
  },

  // 家用设备 - 清洁
  {
    id: 'washing_machine',
    name: '洗衣机',
    category: 'home',
    subcategory: 'cleaning',
    icon: '👕',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'cycle_time', label: '单次洗涤时长', unit: 'h', type: 'number' },
      { key: 'daily_cycles', label: '每日使用次数', unit: '次', type: 'number' },
    ],
    optional: [
      { key: 'water_temp', label: '洗涤水温', unit: '℃', type: 'number', default: 40 },
      { key: 'heating_efficiency', label: '加热效率', unit: '%', type: 'slider', min: 80, max: 95, default: 85 },
    ],
    formula: '(rated_power * cycle_time * daily_cycles * (1 + (water_temp - 20) * 0.01)) / 1000',
  },
  {
    id: 'vacuum_cleaner',
    name: '吸尘器',
    category: 'home',
    subcategory: 'cleaning',
    icon: '🧹',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'suction_level', label: '吸力档位', unit: '', type: 'slider', min: 1, max: 3, default: 2 },
    ],
    formula: '(rated_power * usage_hours * (0.6 + suction_level * 0.2)) / 1000',
  },
  {
    id: 'robot_vacuum',
    name: '扫地机器人',
    category: 'home',
    subcategory: 'cleaning',
    icon: '🤖',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'cleaning_time', label: '清扫时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'charging_time', label: '充电时长', unit: 'h', type: 'number', default: 4 },
      { key: 'charging_power', label: '充电功率', unit: 'W', type: 'number', default: 30 },
    ],
    formula: '(rated_power * cleaning_time + charging_power * charging_time) / 1000',
  },

  // 家用设备 - 娱乐
  {
    id: 'television',
    name: '电视',
    category: 'home',
    subcategory: 'entertainment',
    icon: '📺',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'brightness', label: '亮度', unit: '%', type: 'slider', min: 30, max: 100, default: 70 },
      { key: 'standby_power', label: '待机功耗', unit: 'W', type: 'number', default: 1 },
      { key: 'standby_hours', label: '待机时长', unit: 'h', type: 'number', default: 18 },
    ],
    formula: '(rated_power * usage_hours * brightness / 100 + standby_power * standby_hours) / 1000',
  },
  {
    id: 'computer',
    name: '台式电脑',
    category: 'home',
    subcategory: 'entertainment',
    icon: '🖥️',
    required: [
      { key: 'rated_power', label: '电源额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'load_factor', label: '实际负载', unit: '%', type: 'slider', min: 30, max: 90, default: 60 },
      { key: 'idle_power', label: '空闲功耗', unit: 'W', type: 'number', default: 100 },
      { key: 'idle_hours', label: '空闲时长', unit: 'h', type: 'number', default: 2 },
    ],
    formula: '(rated_power * load_factor / 100 * usage_hours + idle_power * idle_hours) / 1000',
  },
  {
    id: 'laptop',
    name: '笔记本电脑',
    category: 'home',
    subcategory: 'entertainment',
    icon: '💻',
    required: [
      { key: 'rated_power', label: '电源额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'load_factor', label: '实际负载', unit: '%', type: 'slider', min: 40, max: 85, default: 65 },
      { key: 'sleep_power', label: '睡眠功耗', unit: 'W', type: 'number', default: 3 },
      { key: 'sleep_hours', label: '睡眠时长', unit: 'h', type: 'number', default: 16 },
    ],
    formula: '(rated_power * load_factor / 100 * usage_hours + sleep_power * sleep_hours) / 1000',
  },
  {
    id: 'router',
    name: '路由器',
    category: 'home',
    subcategory: 'entertainment',
    icon: '📡',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
    ],
    optional: [
      { key: 'daily_hours', label: '每日运行时长', unit: 'h', type: 'number', default: 24 },
    ],
    formula: '(rated_power * daily_hours) / 1000',
  },

  // 交通 - 电动
  {
    id: 'electric_car',
    name: '电动汽车',
    category: 'transportation',
    subcategory: 'electric',
    icon: '🚗',
    required: [
      { key: 'battery_capacity', label: '电池容量', unit: 'kWh', type: 'number' },
      { key: 'consumption_per_100km', label: '百公里电耗', unit: 'kWh', type: 'number' },
      { key: 'distance', label: '行驶里程', unit: 'km', type: 'number' },
    ],
    optional: [
      { key: 'ambient_temp', label: '气温', unit: '℃', type: 'number', default: 20 },
      { key: 'ac_usage', label: '空调开启', unit: '', type: 'switch', default: false },
      { key: 'load_weight', label: '载重', unit: 'kg', type: 'number', default: 150 },
    ],
    formula: 'distance * consumption_per_100km / 100 * (1 + (20 - ambient_temp) * 0.01) * (ac_usage ? 1.15 : 1) * (1 + load_weight / 1000 * 0.05)',
  },
  {
    id: 'electric_bike',
    name: '电动自行车',
    category: 'transportation',
    subcategory: 'electric',
    icon: '🚲',
    required: [
      { key: 'battery_capacity', label: '电池容量', unit: 'kWh', type: 'number' },
      { key: 'consumption_per_100km', label: '百公里电耗', unit: 'Wh', type: 'number' },
      { key: 'distance', label: '行驶里程', unit: 'km', type: 'number' },
    ],
    optional: [
      { key: 'assist_level', label: '助力档位', unit: '', type: 'slider', min: 1, max: 5, default: 3 },
      { key: 'rider_weight', label: '骑行者体重', unit: 'kg', type: 'number', default: 70 },
    ],
    formula: 'distance * consumption_per_100km / 100000 * (0.6 + assist_level * 0.1) * (1 + (rider_weight - 70) / 100 * 0.05)',
  },
  {
    id: 'electric_scooter',
    name: '电动滑板车',
    category: 'transportation',
    subcategory: 'electric',
    icon: '🛴',
    required: [
      { key: 'battery_capacity', label: '电池容量', unit: 'Wh', type: 'number' },
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'speed_mode', label: '速度模式', unit: '', type: 'select', default: 'normal',
        options: [
          { value: 'eco', label: '节能模式' },
          { value: 'normal', label: '标准模式' },
          { value: 'sport', label: '运动模式' },
        ]
      },
    ],
    formula: 'rated_power * usage_hours * (speed_mode === "eco" ? 0.7 : speed_mode === "sport" ? 1.2 : 1) / 1000',
  },

  // 交通 - 充电
  {
    id: 'home_charger',
    name: '家用充电桩',
    category: 'transportation',
    subcategory: 'charging',
    icon: '🔌',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'kW', type: 'number' },
      { key: 'charging_time', label: '充电时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'efficiency', label: '充电效率', unit: '%', type: 'slider', min: 85, max: 95, default: 90 },
      { key: 'standby_power', label: '待机功耗', unit: 'W', type: 'number', default: 5 },
      { key: 'standby_hours', label: '待机时长', unit: 'h', type: 'number', default: 20 },
    ],
    formula: 'rated_power * charging_time / (efficiency / 100) + standby_power * standby_hours / 1000',
  },
  {
    id: 'fast_charger',
    name: '快充桩',
    category: 'transportation',
    subcategory: 'charging',
    icon: '⚡',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'kW', type: 'number' },
      { key: 'charging_time', label: '充电时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'efficiency', label: '充电效率', unit: '%', type: 'slider', min: 88, max: 96, default: 92 },
      { key: 'cooling_power', label: '冷却系统功耗', unit: 'kW', type: 'number', default: 2 },
    ],
    formula: 'rated_power * charging_time / (efficiency / 100) + cooling_power * charging_time',
  },

  // 商用 - 照明
  {
    id: 'led_tube',
    name: 'LED灯管',
    category: 'commercial',
    subcategory: 'lighting',
    icon: '💡',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'quantity', label: '灯管数量', unit: '支', type: 'number', default: 1 },
      { key: 'dimming_factor', label: '调光系数', unit: '', type: 'slider', min: 0.3, max: 1.0, default: 1.0 },
    ],
    formula: '(rated_power * usage_hours * quantity * dimming_factor) / 1000',
  },
  {
    id: 'led_downlight',
    name: 'LED筒灯',
    category: 'commercial',
    subcategory: 'lighting',
    icon: '💡',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'quantity', label: '筒灯数量', unit: '个', type: 'number', default: 1 },
    ],
    formula: '(rated_power * usage_hours * quantity) / 1000',
  },
  {
    id: 'led_spotlight',
    name: 'LED射灯',
    category: 'commercial',
    subcategory: 'lighting',
    icon: '🔦',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'quantity', label: '射灯数量', unit: '个', type: 'number', default: 1 },
      { key: 'beam_angle', label: '光束角度', unit: '°', type: 'select', default: '24',
        options: [
          { value: '15', label: '15° 窄光束' },
          { value: '24', label: '24° 中光束' },
          { value: '40', label: '40° 宽光束' },
        ]
      },
    ],
    formula: '(rated_power * usage_hours * quantity * (beam_angle === "15" ? 1.1 : beam_angle === "40" ? 0.9 : 1)) / 1000',
  },

  // 商用 - 空调
  {
    id: 'central_air',
    name: '中央空调',
    category: 'commercial',
    subcategory: 'hvac',
    icon: '🏢',
    required: [
      { key: 'cooling_capacity', label: '制冷量', unit: 'kW', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 2.8, max: 4.5, default: 3.5 },
    ],
    optional: [
      { key: 'load_factor', label: '负荷率', unit: '%', type: 'slider', min: 50, max: 100, default: 75 },
      { key: 'ambient_temp', label: '环境温度', unit: '℃', type: 'number', default: 35 },
    ],
    formula: 'cooling_capacity * usage_hours * (load_factor / 100) / eer * (1 + (ambient_temp - 35) * 0.02)',
  },
  {
    id: 'vrf_system',
    name: '多联机',
    category: 'commercial',
    subcategory: 'hvac',
    icon: '🔧',
    required: [
      { key: 'cooling_capacity', label: '制冷量', unit: 'kW', type: 'number' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 3.0, max: 5.0, default: 4.0 },
    ],
    optional: [
      { key: 'load_factor', label: '负荷率', unit: '%', type: 'slider', min: 40, max: 100, default: 70 },
      { key: 'indoor_units', label: '内机开启数量', unit: '台', type: 'number', default: 3 },
      { key: 'total_indoor_units', label: '内机总数', unit: '台', type: 'number', default: 5 },
    ],
    formula: 'cooling_capacity * usage_hours * (load_factor / 100) / eer * (indoor_units / total_indoor_units)',
  },

  // 工业 - 动力
  {
    id: 'three_phase_motor',
    name: '三相电机',
    category: 'industrial',
    subcategory: 'power',
    icon: '⚙️',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'kW', type: 'number' },
      { key: 'load_factor', label: '负载率', unit: '%', type: 'slider', min: 25, max: 110, default: 75 },
      { key: 'running_hours', label: '运行时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'efficiency', label: '效率', unit: '%', type: 'slider', min: 85, max: 96, default: 90 },
      { key: 'power_factor', label: '功率因数', unit: '', type: 'slider', min: 0.7, max: 0.95, default: 0.85 },
    ],
    formula: 'rated_power * (load_factor / 100) * running_hours / (efficiency / 100)',
  },
  {
    id: 'welding_machine',
    name: '电焊机',
    category: 'industrial',
    subcategory: 'power',
    icon: '🔥',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'kW', type: 'number' },
      { key: 'working_hours', label: '焊接时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'duty_cycle', label: '负载持续率', unit: '%', type: 'slider', min: 60, max: 100, default: 80 },
      { key: 'welding_current', label: '焊接电流', unit: 'A', type: 'number', default: 200 },
      { key: 'rated_current', label: '额定电流', unit: 'A', type: 'number', default: 250 },
    ],
    formula: 'rated_power * working_hours * (duty_cycle / 100) * (welding_current / rated_current)',
  },
  {
    id: 'air_compressor',
    name: '空压机',
    category: 'industrial',
    subcategory: 'power',
    icon: '🌪️',
    required: [
      { key: 'rated_power', label: '额定功率', unit: 'kW', type: 'number' },
      { key: 'running_hours', label: '运行时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'load_factor', label: '负载率', unit: '%', type: 'slider', min: 60, max: 100, default: 80 },
      { key: 'efficiency', label: '效率', unit: '%', type: 'slider', min: 85, max: 95, default: 90 },
      { key: 'unload_power_ratio', label: '空载功耗比', unit: '%', type: 'slider', min: 15, max: 40, default: 25 },
    ],
    formula: 'rated_power * running_hours * ((load_factor / 100) + ((100 - load_factor) / 100) * (unload_power_ratio / 100)) / (efficiency / 100)',
  },

  // 数码产品
  {
    id: 'smartphone',
    name: '智能手机',
    category: 'digital',
    subcategory: 'mobile',
    icon: '📱',
    required: [
      { key: 'battery_capacity', label: '电池容量', unit: 'mAh', type: 'number' },
      { key: 'charge_power', label: '充电功率', unit: 'W', type: 'number' },
      { key: 'charge_time', label: '充电时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'efficiency', label: '快充效率', unit: '%', type: 'slider', min: 80, max: 95, default: 90 },
      { key: 'ambient_temp', label: '环境温度', unit: '℃', type: 'number', default: 25 },
      { key: 'screen_on', label: '边充边玩', unit: '', type: 'switch', default: false },
    ],
    formula: '(battery_capacity * 3.7 / 1000 / (efficiency / 100)) * charge_time * (screen_on ? 1.2 : 1) * (1 + Math.abs(ambient_temp - 25) * 0.01)',
  },
  {
    id: 'tablet',
    name: '平板电脑',
    category: 'digital',
    subcategory: 'mobile',
    icon: '📟',
    required: [
      { key: 'battery_capacity', label: '电池容量', unit: 'mAh', type: 'number' },
      { key: 'charge_power', label: '充电功率', unit: 'W', type: 'number' },
      { key: 'charge_time', label: '充电时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'efficiency', label: '充电效率', unit: '%', type: 'slider', min: 85, max: 95, default: 90 },
      { key: 'screen_on', label: '边充边用', unit: '', type: 'switch', default: false },
    ],
    formula: '(battery_capacity * 3.7 / 1000 / (efficiency / 100)) * charge_time * (screen_on ? 1.15 : 1)',
  }
];

// 设备分类数据
export const categories = [
  {
    id: 'all',
    name: '全部',
    icon: '🔍',
    subcategories: []
  },
  {
    id: 'home',
    name: '家用',
    icon: '🏠',
    subcategories: [
      { id: 'cooling', name: '制冷', devices: ['air_conditioner_fixed', 'air_conditioner_inverter', 'refrigerator', 'electric_fan'] },
      { id: 'heating', name: '制热', devices: ['electric_heater', 'electric_blanket', 'water_heater'] },
      { id: 'kitchen', name: '厨房', devices: ['rice_cooker', 'induction_cooker', 'microwave', 'electric_oven'] },
      { id: 'cleaning', name: '清洁', devices: ['washing_machine', 'vacuum_cleaner', 'robot_vacuum'] },
      { id: 'entertainment', name: '娱乐', devices: ['television', 'computer', 'laptop', 'router'] }
    ]
  },
  {
    id: 'commercial',
    name: '商用',
    icon: '🏢',
    subcategories: [
      { id: 'lighting', name: '照明', devices: ['led_tube', 'led_downlight', 'led_spotlight'] },
      { id: 'hvac', name: '空调', devices: ['central_air', 'vrf_system'] }
    ]
  },
  {
    id: 'transportation',
    name: '交通',
    icon: '🚗',
    subcategories: [
      { id: 'electric', name: '电动', devices: ['electric_car', 'electric_bike', 'electric_scooter'] },
      { id: 'charging', name: '充电', devices: ['home_charger', 'fast_charger'] }
    ]
  },
  {
    id: 'industrial',
    name: '工业',
    icon: '⚙️',
    subcategories: [
      { id: 'power', name: '动力', devices: ['three_phase_motor', 'welding_machine', 'air_compressor'] }
    ]
  },
  {
    id: 'digital',
    name: '数码',
    icon: '📱',
    subcategories: [
      { id: 'mobile', name: '移动设备', devices: ['smartphone', 'tablet'] }
    ]
  }
];