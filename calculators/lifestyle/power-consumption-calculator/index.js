/**
 * 功耗计算器页面 - 仿照src2设计的微信版本
 */

// 设备数据
const devices = [
  // 家用设备 - 制冷
  {
    id: 'air_conditioner_fixed',
    name: '空调（定频）',
    category: 'home',
    subcategory: 'cooling',
    icon: '❄️',
    required: [
      { key: 'mode', label: '运行模式', unit: '', type: 'select', default: 'cooling',
        options: [
          { value: 'cooling', label: '制冷模式' },
          { value: 'heating', label: '制热模式' }
        ]
      },
      { key: 'rated_power', label: '额定功率', unit: 'W', type: 'number', help: '定频空调的额定制冷/制热功率' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'outdoor_temp', label: '室外温度', unit: '℃', type: 'number', default: 35 },
      { key: 'indoor_temp', label: '设定温度', unit: '℃', type: 'number', default: 26 },
      { key: 'room_area', label: '房间面积', unit: 'm²', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 2.5, max: 5.0, default: 3.2 },
    ],
    formula: 'mode === "cooling" ? (rated_power * usage_hours * (1 + (outdoor_temp - 35) * 0.02) * (1 + (26 - indoor_temp) * 0.05)) / 1000 : (rated_power * usage_hours * (1 + (indoor_temp - 20) * 0.03) * (1 + (20 - outdoor_temp) * 0.02)) / 1000',
  },
  {
    id: 'air_conditioner_inverter',
    name: '空调（变频）',
    category: 'home',
    subcategory: 'cooling',
    icon: '❄️',
    required: [
      { key: 'mode', label: '运行模式', unit: '', type: 'select', default: 'cooling',
        options: [
          { value: 'cooling', label: '制冷模式' },
          { value: 'heating', label: '制热模式' }
        ]
      },
      { key: 'rated_power', label: '最大功率', unit: 'W', type: 'number', help: '变频空调的最大制冷/制热功率，实际运行功率由变频系数调节' },
      { key: 'usage_hours', label: '使用时长', unit: 'h', type: 'number' },
    ],
    optional: [
      { key: 'outdoor_temp', label: '室外温度', unit: '℃', type: 'number', default: 35 },
      { key: 'indoor_temp', label: '设定温度', unit: '℃', type: 'number', default: 26 },
      { key: 'room_area', label: '房间面积', unit: 'm²', type: 'number' },
      { key: 'eer', label: '能效比', unit: '', type: 'slider', min: 2.5, max: 5.0, default: 3.5 },
      { key: 'inverter_factor', label: '平均载荷率', unit: '', type: 'slider', min: 0.3, max: 0.9, default: 0.65, help: '变频空调的平均运行功率比例，考虑变频调节特性' },
    ],
    formula: 'mode === "cooling" ? (rated_power * usage_hours * inverter_factor * (1 + (outdoor_temp - 35) * 0.02) * (1 + (26 - indoor_temp) * 0.05)) / 1000 : (rated_power * usage_hours * inverter_factor * (1 + (indoor_temp - 20) * 0.03) * (1 + (20 - outdoor_temp) * 0.02)) / 1000',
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
  
  // Additional home devices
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

  // Transportation devices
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
  
  // Commercial devices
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
  
  // Industrial devices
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
  
  // Digital devices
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

// 分类数据
const categories = [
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
    id: 'transportation',
    name: '交通',
    icon: '🚗',
    subcategories: [
      { id: 'electric', name: '电动车辆', devices: ['electric_car', 'electric_bike', 'electric_scooter'] },
      { id: 'charging', name: '充电设备', devices: ['home_charger', 'fast_charger'] }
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

Page({
  data: {
    // 页面状态
    currentPage: 'calculate', // calculate, favorites, settings
    
    // 设备相关
    devices: devices,
    categories: categories,
    filteredDevices: devices,
    selectedDevice: null,
    processedDevice: null, // 处理后的设备显示数据
    
    // 筛选相关
    activeCategory: 'all',
    searchQuery: '',
    
    // 表单相关
    showParameterForm: false,
    showAdvanced: false,
    currentParameters: {},
    
    // 计算结果
    calculationResult: null,
    processedCalculationResult: null, // 处理后的计算结果显示数据
    isResultFavorited: false,
    
    // 历史和收藏
    favoriteDevices: [],
    favoriteResults: [],
    processedFavoriteResults: [], // 处理后的收藏结果显示数据
    
    // 设置
    electricityPrice: 0.6,
    carbonFactor: 0.5839,
    
    // UI相关
    loading: false
  },

  onLoad() {
    this.loadLocalData();
    this.filterDevices();
  },

  // 加载本地存储的数据
  loadLocalData() {
    try {
      const favorites = wx.getStorageSync('power_calc_favorites') || [];
      const favoriteResults = wx.getStorageSync('power_calc_result_favorites') || [];
      const settings = wx.getStorageSync('power_calc_settings') || {};
      
      // 为收藏项格式化时间戳
      const formattedFavorites = favorites.map(item => ({
        ...item,
        timestampFormatted: new Date(item.timestamp).toLocaleString('zh-CN')
      }));
      
      // 为收藏结果格式化时间戳（如果需要）
      const formattedFavoriteResults = favoriteResults.map(item => ({
        ...item,
        favoriteTimestampFormatted: item.favoriteTimestampFormatted || new Date(item.favoriteTimestamp || item.timestamp).toLocaleString('zh-CN')
      }));
      
      // 处理收藏结果显示数据
      const processedFavoriteResults = this.processFavoriteResultsData(formattedFavoriteResults);
      
      this.setData({
        favoriteDevices: formattedFavorites,
        favoriteResults: formattedFavoriteResults,
        processedFavoriteResults: processedFavoriteResults,
        electricityPrice: settings.electricityPrice || 0.6,
        carbonFactor: settings.carbonFactor || 0.5839
      });
      
      // 刷新设备列表以显示收藏状态
      this.filterDevices();
    } catch (error) {
      console.error('加载本地数据失败:', error);
    }
  },

  // 搜索框输入
  onSearchInput(e) {
    const searchQuery = e.detail.value;
    this.setData({ searchQuery }, () => {
      this.filterDevices();
    });
  },

  // 分类筛选
  onCategoryChange(e) {
    const activeCategory = e.currentTarget.dataset.category;
    this.setData({ activeCategory }, () => {
      this.filterDevices();
    });
  },

  // 过滤设备
  filterDevices() {
    const { devices, activeCategory, searchQuery, favoriteDevices } = this.data;
    
    let filtered = devices.filter(device => {
      const matchesCategory = activeCategory === 'all' || device.category === activeCategory;
      const matchesSearch = searchQuery === '' || 
        device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.category.includes(searchQuery.toLowerCase()) ||
        device.subcategory.includes(searchQuery.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });
    
    // 为每个设备添加收藏状态和功率范围
    filtered = filtered.map(device => ({
      ...device,
      isFavorited: favoriteDevices.some(f => f.deviceId === device.id),
      powerRangeText: this.getPowerRange(device.id)
    }));
    
    this.setData({ filteredDevices: filtered });
  },

  // 选择设备
  onDeviceClick(e) {
    const deviceId = e.currentTarget.dataset.deviceId;
    const device = this.data.devices.find(d => d.id === deviceId);
    
    if (device) {
      // 初始化参数，设置默认值
      const initialParams = {};
      
      // 先处理必填参数
      device.required.forEach(field => {
        if (field.default !== undefined) {
          initialParams[field.key] = field.default;
        } else if (field.type === 'select' && field.options && field.options.length > 0) {
          // 如果是select类型且有选项，使用第一个选项作为默认值
          initialParams[field.key] = field.options[0].value;
        }
      });
      
      // 再处理可选参数
      device.optional.forEach(field => {
        if (field.default !== undefined) {
          initialParams[field.key] = field.default;
        } else if (field.type === 'select' && field.options && field.options.length > 0) {
          // 对于可选的select字段，也设置默认值
          initialParams[field.key] = field.options[0].value;
        }
      });
      
      // 处理显示数据
      const processedDevice = this.processParameterDisplayData(device, initialParams);
      
      this.setData({
        selectedDevice: device,
        processedDevice: processedDevice,
        currentParameters: initialParams,
        showParameterForm: true,
        showAdvanced: false,
        calculationResult: null
      });
    }
  },

  // 关闭参数表单
  onCloseParameterForm() {
    this.setData({
      showParameterForm: false,
      selectedDevice: null,
      calculationResult: null
    });
  },

  // 切换高级选项
  onToggleAdvanced() {
    this.setData({
      showAdvanced: !this.data.showAdvanced
    });
  },

  // 参数输入
  onParameterInput(e) {
    const { field, key } = e.currentTarget.dataset;
    let value = e.detail.value;
    
    // 根据字段类型处理值
    if (field.type === 'number' || field.type === 'slider') {
      value = parseFloat(value) || 0;
      
      // 应用min/max限制
      if (field.min !== undefined) {
        value = Math.max(field.min, value);
      }
      if (field.max !== undefined) {
        value = Math.min(field.max, value);
      }
    } else if (field.type === 'switch') {
      value = Boolean(value);
    }
    
    const updatedParameters = {
      ...this.data.currentParameters,
      [key]: value
    };
    
    // 更新处理显示数据
    const processedDevice = this.processParameterDisplayData(this.data.selectedDevice, updatedParameters);
    
    this.setData({
      [`currentParameters.${key}`]: value,
      processedDevice: processedDevice
    });
    
    // 只有非模式参数才触发实时计算
    if (key !== 'mode') {
      this.calculatePowerConsumption();
    }
  },

  // 选择器变化
  onPickerChange(e) {
    const { field, key } = e.currentTarget.dataset;
    const index = parseInt(e.detail.value);
    const selectedOption = field.options[index];
    
    if (selectedOption) {
      const updatedParameters = {
        ...this.data.currentParameters,
        [key]: selectedOption.value
      };
      
      // 重新处理显示数据
      const processedDevice = this.processParameterDisplayData(this.data.selectedDevice, updatedParameters);
      
      this.setData({
        [`currentParameters.${key}`]: selectedOption.value,
        processedDevice: processedDevice
      }, () => {
        // 只有非模式参数才触发实时计算
        if (key !== 'mode') {
          this.calculatePowerConsumption();
        }
      });
    }
  },

  // 处理计算结果显示数据
  processCalculationResultData(result) {
    if (!result) return null;
    
    return {
      ...result,
      formattedPowerConsumption: this.formatPowerConsumption(result.powerConsumption),
      formattedCost: this.formatCost(result.cost),
      formattedCarbonFootprint: this.formatCarbonFootprint(result.carbonFootprint)
    };
  },

  // 处理设备显示数据（为设备列表添加功率范围）
  processDeviceListData(devices) {
    return devices.map(device => ({
      ...device,
      powerRangeText: this.getPowerRange(device.id)
    }));
  },

  // 处理收藏结果显示数据
  processFavoriteResultsData(results) {
    return results.map(result => ({
      ...result,
      formattedPowerConsumption: this.formatPowerConsumption(result.powerConsumption),
      formattedCost: this.formatCost(result.cost),
      formattedCarbonFootprint: this.formatCarbonFootprint(result.carbonFootprint)
    }));
  },
  processParameterDisplayData(device, parameters) {
    const processedRequired = device.required.map(field => {
      const processed = { ...field };
      if (field.type === 'select') {
        processed.currentLabel = this.getPickerLabel(parameters[field.key], field.options);
        processed.currentIndex = this.getPickerIndex(parameters[field.key], field.options);
      }
      return processed;
    });
    
    const processedOptional = device.optional.map(field => {
      const processed = { ...field };
      if (field.type === 'select') {
        processed.currentLabel = this.getPickerLabel(parameters[field.key], field.options);
        processed.currentIndex = this.getPickerIndex(parameters[field.key], field.options);
      }
      return processed;
    });
    
    return {
      ...device,
      required: processedRequired,
      optional: processedOptional
    };
  },

  // 获取选择器索引
  getPickerIndex(value, options) {
    if (!options || !value) {
      return 0;
    }
    const index = options.findIndex(option => option.value === value);
    return Math.max(0, index);
  },

  // 获取选择器标签
  getPickerLabel(value, options) {
    if (!options || options.length === 0) {
      return '请选择';
    }

    // 空字符串、null、undefined 都视为未选
    if (value === undefined || value === null || value === '') {
      return '请选择';
    }

    const option = options.find(opt => opt.value === value);
    return option ? option.label : '请选择';
  },

  // 开关切换
  onSwitchChange(e) {
    const { key } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    const updatedParameters = {
      ...this.data.currentParameters,
      [key]: value
    };
    
    const processedDevice = this.processParameterDisplayData(this.data.selectedDevice, updatedParameters);
    
    this.setData({
      [`currentParameters.${key}`]: value,
      processedDevice: processedDevice
    });
    
    this.calculatePowerConsumption();
  },

  // 滑块变化
  onSliderChange(e) {
    const { key } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    const updatedParameters = {
      ...this.data.currentParameters,
      [key]: value
    };
    
    const processedDevice = this.processParameterDisplayData(this.data.selectedDevice, updatedParameters);
    
    this.setData({
      [`currentParameters.${key}`]: value,
      processedDevice: processedDevice
    });
    
    this.calculatePowerConsumption();
  },

  // 计算按钮点击
  onCalculate() {
    // 先计算结果
    this.calculatePowerConsumption();
    
    // 延迟一点时间确保计算完成，然后关闭表单
    setTimeout(() => {
      if (this.data.calculationResult) {
        this.setData({ 
          showParameterForm: false 
        });
      }
    }, 200);
  },

  // 计算功耗
  calculatePowerConsumption() {
    const { selectedDevice, currentParameters } = this.data;
    
    if (!selectedDevice) {
      return;
    }
    
    try {
      const powerConsumption = this.evaluateFormula(selectedDevice, currentParameters);
      const cost = this.calculateCost(powerConsumption);
      const carbonFootprint = this.calculateCarbonFootprint(powerConsumption);
      
      const result = {
        id: Date.now().toString(),
        deviceId: selectedDevice.id,
        deviceName: selectedDevice.name,
        parameters: { ...currentParameters },
        powerConsumption: Math.max(0, powerConsumption),
        cost: cost,
        carbonFootprint: carbonFootprint,
        timestamp: Date.now(),
        timestampFormatted: new Date().toLocaleString('zh-CN')
      };
      
      // 处理显示数据
      const processedResult = this.processCalculationResultData(result);
      
      // 确保数据更新完成后再进行后续操作
      this.setData({ 
        calculationResult: result,
        processedCalculationResult: processedResult
      }, () => {
        // 检查是否已收藏
        this.checkResultFavorited();
      });
      
    } catch (error) {
      console.error('计算失败:', error);
    }
  },

  // 检查计算结果是否已收藏
  checkResultFavorited() {
    const { calculationResult, favoriteResults } = this.data;
    if (!calculationResult) return;
    
    const isFavorited = favoriteResults.some(fav => {
      return fav.deviceId === calculationResult.deviceId &&
             JSON.stringify(fav.parameters) === JSON.stringify(calculationResult.parameters);
    });
    
    // 更新计算结果对象的收藏状态
    this.setData({
      'calculationResult.isFavorited': isFavorited
    });
  },

  // 公式计算
  evaluateFormula(device, parameters) {
    let formula = device.formula;
    
    // 处理所有参数，包括必填和可选
    const allFields = [...device.required, ...device.optional];
    
    allFields.forEach(field => {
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
      // 处理三元运算符
      formula = this.evaluateConditionalExpressions(formula);
      
      // 处理比较运算符
      formula = formula.replace(/===\s*"([^"]+)"/g, '==="$1"');
      formula = formula.replace(/!==\s*"([^"]+)"/g, '!=="$1"');
      
      // 使用安全的数学表达式计算
      return this.evaluateMathExpression(formula);
    } catch (error) {
      console.error('公式计算错误:', error, '公式:', formula);
      return 0;
    }
  },

  // 处理条件表达式（三元运算符）
  evaluateConditionalExpressions(formula) {
    // 处理三元运算符：condition ? valueIfTrue : valueIfFalse
    while (formula.includes('?') && formula.includes(':')) {
      const ternaryMatch = formula.match(/([^?]+)\s*\?\s*([^:]+)\s*:\s*(.+)/);
      if (!ternaryMatch) break;
      
      const [fullMatch, condition, trueValue, falseValue] = ternaryMatch;
      
      // 评估条件
      const conditionResult = this.evaluateCondition(condition.trim());
      
      // 选择正确的值
      const selectedValue = conditionResult ? trueValue.trim() : falseValue.trim();
      
      // 替换整个三元表达式
      formula = formula.replace(fullMatch, selectedValue);
    }
    
    return formula;
  },

  // 评估条件表达式
  evaluateCondition(condition) {
    // 处理字符串比较
    if (condition.includes('===')) {
      const [left, right] = condition.split('===').map(s => s.trim());
      const leftValue = left.replace(/"/g, '');
      const rightValue = right.replace(/"/g, '');
      return leftValue === rightValue;
    }
    
    if (condition.includes('!==')) {
      const [left, right] = condition.split('!==').map(s => s.trim());
      const leftValue = left.replace(/"/g, '');
      const rightValue = right.replace(/"/g, '');
      return leftValue !== rightValue;
    }
    
    // 处理数值比较
    if (condition.includes('>=')) {
      const [left, right] = condition.split('>=').map(s => parseFloat(s.trim()));
      return left >= right;
    }
    
    if (condition.includes('<=')) {
      const [left, right] = condition.split('<=').map(s => parseFloat(s.trim()));
      return left <= right;
    }
    
    if (condition.includes('>')) {
      const [left, right] = condition.split('>').map(s => parseFloat(s.trim()));
      return left > right;
    }
    
    if (condition.includes('<')) {
      const [left, right] = condition.split('<').map(s => parseFloat(s.trim()));
      return left < right;
    }
    
    if (condition.includes('==')) {
      const [left, right] = condition.split('==').map(s => parseFloat(s.trim()));
      return left == right;
    }
    
    // 默认返回false
    return false;
  },

  // 安全的数学表达式计算
  evaluateMathExpression(expression) {
    try {
      // 移除空格并转换为字符串
      expression = String(expression).replace(/\s/g, '');
      
      // 使用安全的表达式计算器
      return this.safeEvaluateExpression(expression);
    } catch (error) {
      console.error('数学表达式计算错误:', error, '表达式:', expression);
      return 0;
    }
  },

  // 安全的表达式计算器（完全避免eval和Function）
  safeEvaluateExpression(expr) {
    if (!expr || typeof expr !== 'string') {
      return 0;
    }

    // 移除所有空格
    expr = expr.replace(/\s/g, '');
    
    // 如果是纯数字，直接返回
    if (/^-?\d+(\.\d+)?$/.test(expr)) {
      return parseFloat(expr);
    }

    // 处理除法为0的情况
    if (expr.includes('/0')) {
      return 0;
    }

    // 预处理：替换Math函数为计算结果
    expr = this.replaceMathFunctions(expr);
    
    // 计算最终表达式
    return this.calculateArithmetic(expr);
  },

  // 替换Math函数
  replaceMathFunctions(expr) {
    // 处理Math.abs
    while (expr.includes('Math.abs(')) {
      const match = expr.match(/Math\.abs\(([^()]+|\([^)]*\))\)/);
      if (!match) break;
      const innerExpr = match[1];
      const result = Math.abs(this.calculateArithmetic(innerExpr));
      expr = expr.replace(match[0], result.toString());
    }
    
    // 处理Math.pow
    while (expr.includes('Math.pow(')) {
      const match = expr.match(/Math\.pow\(([^,()]+|\([^)]*\)),([^,()]+|\([^)]*\))\)/);
      if (!match) break;
      const base = this.calculateArithmetic(match[1]);
      const exp = this.calculateArithmetic(match[2]);
      const result = Math.pow(base, exp);
      expr = expr.replace(match[0], result.toString());
    }
    
    // 处理Math.sqrt
    while (expr.includes('Math.sqrt(')) {
      const match = expr.match(/Math\.sqrt\(([^()]+|\([^)]*\))\)/);
      if (!match) break;
      const innerExpr = match[1];
      const result = Math.sqrt(this.calculateArithmetic(innerExpr));
      expr = expr.replace(match[0], result.toString());
    }
    
    return expr;
  },

  // 安全的算术计算（支持括号和四则运算）
  calculateArithmetic(expr) {
    if (!expr || typeof expr !== 'string') {
      return 0;
    }
    
    expr = expr.replace(/\s/g, '');
    
    // 如果是纯数字，直接返回
    if (/^-?\d+(\.\d+)?$/.test(expr)) {
      return parseFloat(expr);
    }
    
    // 处理括号——从内到外
    while (expr.includes('(')) {
      let start = -1;
      let count = 0;
      
      // 找到最内层的括号
      for (let i = 0; i < expr.length; i++) {
        if (expr[i] === '(') {
          if (count === 0) {
            start = i;
          }
          count++;
        } else if (expr[i] === ')') {
          count--;
          if (count === 0 && start !== -1) {
            const innerExpr = expr.substring(start + 1, i);
            const result = this.calculateArithmetic(innerExpr);
            expr = expr.substring(0, start) + result + expr.substring(i + 1);
            break;
          }
        }
      }
      
      // 如果没有找到匹配的括号，退出循环
      if (count !== 0) {
        break;
      }
    }
    
    // 处理负号
    expr = expr.replace(/^-/, '0-');
    expr = expr.replace(/([+\-*/])-/g, '$10-');
    
    // 解析表达式为tokens
    const tokens = [];
    let currentNumber = '';
    
    for (let i = 0; i < expr.length; i++) {
      const char = expr[i];
      
      if ('+-*/'.includes(char)) {
        if (currentNumber) {
          tokens.push(parseFloat(currentNumber));
          currentNumber = '';
        }
        tokens.push(char);
      } else {
        currentNumber += char;
      }
    }
    
    if (currentNumber) {
      tokens.push(parseFloat(currentNumber));
    }
    
    // 如果只有一个数字，直接返回
    if (tokens.length === 1) {
      return tokens[0];
    }
    
    // 先处理乘除法
    for (let i = 1; i < tokens.length; i += 2) {
      if (tokens[i] === '*') {
        const result = tokens[i-1] * tokens[i+1];
        tokens.splice(i-1, 3, result);
        i -= 2;
      } else if (tokens[i] === '/') {
        const result = tokens[i+1] === 0 ? 0 : tokens[i-1] / tokens[i+1];
        tokens.splice(i-1, 3, result);
        i -= 2;
      }
    }
    
    // 再处理加减法
    for (let i = 1; i < tokens.length; i += 2) {
      if (tokens[i] === '+') {
        const result = tokens[i-1] + tokens[i+1];
        tokens.splice(i-1, 3, result);
        i -= 2;
      } else if (tokens[i] === '-') {
        const result = tokens[i-1] - tokens[i+1];
        tokens.splice(i-1, 3, result);
        i -= 2;
      }
    }
    
    return tokens[0] || 0;
  },

  // 计算电费
  calculateCost(powerConsumption) {
    return powerConsumption * this.data.electricityPrice;
  },

  // 计算碳排放
  calculateCarbonFootprint(powerConsumption) {
    return powerConsumption * this.data.carbonFactor;
  },

  // 格式化功耗显示
  formatPowerConsumption(value) {
    if (value >= 1) {
      return `${value.toFixed(2)} kWh`;
    } else {
      return `${(value * 1000).toFixed(0)} Wh`;
    }
  },

  // 格式化电费显示
  formatCost(value) {
    return `¥${value.toFixed(2)}`;
  },

  // 格式化碳排放显示
  formatCarbonFootprint(value) {
    if (value >= 1) {
      return `${value.toFixed(2)} kg CO₂`;
    } else {
      return `${(value * 1000).toFixed(0)} g CO₂`;
    }
  },

  // 正式计算
  onCalculate() {
    console.log('点击计算按钮');
    // 先进行计算
    this.calculatePowerConsumption();
    
    // 延迟关闭参数表单，确保计算结果已设置
    setTimeout(() => {
      console.log('关闭表单，当前计算结果:', this.data.calculationResult);
      this.setData({ 
        showParameterForm: false 
      });
    }, 100);
  },

  // 使用收藏的计算结果
  onUseFavoriteResult(e) {
    const favoriteId = e.currentTarget.dataset.favoriteId;
    const favorite = this.data.favoriteResults.find(f => f.id === favoriteId);
    
    if (favorite) {
      const device = this.data.devices.find(d => d.id === favorite.deviceId);
      if (device) {
        this.setData({
          currentPage: 'calculate',
          selectedDevice: device,
          currentParameters: favorite.parameters,
          showParameterForm: true,
          calculationResult: {
            ...favorite,
            timestamp: Date.now(),
            timestampFormatted: new Date().toLocaleString('zh-CN')
          }
        });
      }
    }
  },

  // 删除收藏的计算结果
  onDeleteFavoriteResult(e) {
    const favoriteId = e.currentTarget.dataset.favoriteId;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个收藏的计算结果吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            let favoriteResults = this.data.favoriteResults.filter(f => f.id !== favoriteId);
            wx.setStorageSync('power_calc_result_favorites', favoriteResults);
            this.setData({ favoriteResults });
            
            wx.showToast({
              title: '已删除',
              icon: 'success'
            });
          } catch (error) {
            console.error('删除收藏失败:', error);
          }
        }
      }
    });
  },

  // 清空所有收藏的计算结果
  onClearFavoriteResults() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有收藏的计算结果吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.setStorageSync('power_calc_result_favorites', []);
            this.setData({ favoriteResults: [] });
            
            wx.showToast({
              title: '已清空',
              icon: 'success'
            });
          } catch (error) {
            console.error('清空收藏失败:', error);
          }
        }
      }
    });
  },

  // 收藏/取消收藏计算结果
  onSaveToFavorites() {
    const { calculationResult } = this.data;
    if (!calculationResult) {
      wx.showToast({
        title: '请先进行计算',
        icon: 'none'
      });
      return;
    }
    
    try {
      let favoriteResults = wx.getStorageSync('power_calc_result_favorites') || [];
      
      // 检查是否已经收藏过这个计算结果（根据设备ID和参数匹配）
      const existingIndex = favoriteResults.findIndex(f => 
        f.deviceId === calculationResult.deviceId && 
        JSON.stringify(f.parameters) === JSON.stringify(calculationResult.parameters)
      );
      
      if (existingIndex !== -1) {
        // 已收藏，则取消收藏
        favoriteResults.splice(existingIndex, 1);
        
        // 处理显示数据
        const processedFavoriteResults = this.processFavoriteResultsData(favoriteResults);
        
        wx.setStorageSync('power_calc_result_favorites', favoriteResults);
        this.setData({ 
          favoriteResults,
          processedFavoriteResults,
          'calculationResult.isFavorited': false
        });
        
        wx.showToast({
          title: '已取消收藏',
          icon: 'success'
        });
      } else {
        // 未收藏，则添加收藏
        const currentTime = Date.now();
        const favorite = {
          id: currentTime.toString(),
          ...calculationResult,
          favoriteTimestamp: currentTime,
          favoriteTimestampFormatted: new Date(currentTime).toLocaleString('zh-CN')
        };
        
        favoriteResults.unshift(favorite);
        
        // 限制收藏数量
        if (favoriteResults.length > 50) {
          favoriteResults = favoriteResults.slice(0, 50);
        }
        
        // 处理显示数据
        const processedFavoriteResults = this.processFavoriteResultsData(favoriteResults);
        
        wx.setStorageSync('power_calc_result_favorites', favoriteResults);
        this.setData({ 
          favoriteResults,
          processedFavoriteResults,
          'calculationResult.isFavorited': true
        });
        
        wx.showToast({
          title: '计算结果已收藏',
          icon: 'success'
        });
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  },

  // 导出图片
  onExportImage() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  // 重新选择设备
  onSelectNewDevice() {
    this.setData({
      calculationResult: null,
      selectedDevice: null,
      showParameterForm: false
    });
  },

  // 页面切换
  onPageChange(e) {
    const page = e.currentTarget.dataset.page;
    this.setData({ currentPage: page });
  },

  // 使用收藏的设备
  onUseFavoriteDevice(e) {
    const favoriteId = e.currentTarget.dataset.favoriteId;
    const favorite = this.data.favoriteDevices.find(f => f.id === favoriteId);
    
    if (favorite) {
      const device = this.data.devices.find(d => d.id === favorite.deviceId);
      if (device) {
        this.setData({
          currentPage: 'calculate',
          selectedDevice: device,
          currentParameters: favorite.parameters,
          showParameterForm: true,
          calculationResult: null
        });
        
        // 触发计算
        setTimeout(() => {
          this.calculatePowerConsumption();
        }, 100);
      }
    }
  },

  // 删除设备收藏
  onDeleteFavorite(e) {
    const favoriteId = e.currentTarget.dataset.favoriteId;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个收藏吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            let favorites = this.data.favoriteDevices.filter(f => f.id !== favoriteId);
            wx.setStorageSync('power_calc_favorites', favorites);
            this.setData({ favoriteDevices: favorites });
            
            wx.showToast({
              title: '已删除',
              icon: 'success'
            });
          } catch (error) {
            console.error('删除收藏失败:', error);
          }
        }
      }
    });
  },

  // 设置修改
  onSettingChange(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [type]: parseFloat(value) || 0
    });
    
    // 保存设置
    this.saveSettings();
  },

  // 从设备卡片直接收藏/取消收藏设备（使用默认参数）
  onFavoriteDevice(e) {
    // 阻止冒泡，避免触发设备点击
    // 在WeChat小程序中，不能使用e.stopPropagation()，需要在WXML中设置catchtap
    const deviceId = e.currentTarget.dataset.deviceId;
    const device = this.data.devices.find(d => d.id === deviceId);
    
    if (!device) return;
    
    try {
      let favorites = wx.getStorageSync('power_calc_favorites') || [];
      
      // 检查是否已经收藏过该设备
      const existingIndex = favorites.findIndex(f => f.deviceId === deviceId);
      
      if (existingIndex !== -1) {
        // 已收藏，则取消收藏
        favorites.splice(existingIndex, 1);
        wx.setStorageSync('power_calc_favorites', favorites);
        this.setData({ favoriteDevices: favorites });
        
        // 刷新设备列表以更新收藏状态
        this.filterDevices();
        
        wx.showToast({
          title: '已取消收藏',
          icon: 'success'
        });
      } else {
        // 未收藏，则添加收藏
        // 使用设备的默认参数
        const defaultParams = {};
        [...device.required, ...device.optional].forEach(field => {
          if (field.default !== undefined) {
            defaultParams[field.key] = field.default;
          }
        });
        
        const currentTime = Date.now();
        const favorite = {
          id: currentTime.toString(),
          deviceId: device.id,
          deviceName: device.name,
          parameters: defaultParams,
          timestamp: currentTime,
          timestampFormatted: new Date(currentTime).toLocaleString('zh-CN')
        };
        
        favorites.unshift(favorite);
        
        // 限制收藏数量
        if (favorites.length > 50) {
          favorites = favorites.slice(0, 50);
        }
        
        wx.setStorageSync('power_calc_favorites', favorites);
        this.setData({ favoriteDevices: favorites });
        
        // 刷新设备列表以更新收藏状态
        this.filterDevices();
        
        wx.showToast({
          title: '已收藏',
          icon: 'success'
        });
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  },

  // 检查设备是否已收藏
  isDeviceFavorited(deviceId) {
    return this.data.favoriteDevices.some(f => f.deviceId === deviceId);
  },

  // 保存设置
  saveSettings() {
    try {
      const settings = {
        electricityPrice: this.data.electricityPrice,
        carbonFactor: this.data.carbonFactor
      };
      
      wx.setStorageSync('power_calc_settings', settings);
    } catch (error) {
      console.error('保存设置失败:', error);
    }
  },

  // 获取功率范围提示
  getPowerRange(deviceId) {
    const powerRanges = {
      'air_conditioner_fixed': '1000-3500W',
      'air_conditioner_inverter': '800-3200W',
      'refrigerator': '0.5-1.2kWh/天',
      'electric_fan': '30-75W',
      'electric_heater': '800-2000W',
      'rice_cooker': '400-1200W',
      'washing_machine': '500-2000W',
      'television': '80-300W',
      'computer': '300-800W'
    };
    
    return powerRanges[deviceId] || '待定';
  }
});