# 退休金计算器功能改进设计文档

## 设计概述
本文档描述了退休金计算器功能改进的技术设计方案，重点解决预测功能错误、参数影响逻辑、地区支持扩展和用户体验改进等问题。

## 架构设计

### 1. 错误修复架构

#### 1.1 预测功能错误修复
```javascript
// 修复前的问题代码
const finalSocialSalary = salaryProjection[salaryProjection.length - 1].socialSalary;

// 修复后的安全访问
const finalSocialSalary = salaryProjection.length > 0 
  ? salaryProjection[salaryProjection.length - 1].socialSalary 
  : currentSocialSalary;
```

#### 1.2 参数验证增强
```javascript
_validatePredictionParams(params) {
  const required = ['currentAge', 'retirementAge', 'currentSalary', 'region'];
  const missing = required.filter(field => !params[field]);
  
  if (missing.length > 0) {
    throw new Error(`缺少必要参数: ${missing.join(', ')}`);
  }
  
  if (params.currentAge >= params.retirementAge) {
    throw new Error('当前年龄必须小于退休年龄');
  }
}
```

### 2. 参数影响逻辑设计

#### 2.1 当前月薪影响链
```
当前月薪 → 个人账户缴费基数 → 个人账户累积余额 → 个人账户养老金 → 总退休金
```

#### 2.2 当前年龄影响链
```
当前年龄 → 缴费年限 → 基础养老金 + 个人账户累积时间 → 总退休金
```

#### 2.3 参数关联计算
```javascript
calculateParameterImpact(params) {
  const paymentYears = params.retirementAge - params.currentAge;
  const monthlyContribution = params.currentSalary * 0.08; // 个人缴费比例
  const personalAccountBalance = this.calculatePersonalAccountBalance({
    currentAge: params.currentAge,
    retirementAge: params.retirementAge,
    paymentBase: params.currentSalary,
    personalContributionRate: 0.08,
    annualInterestRate: 0.06
  });
  
  return {
    paymentYears,
    monthlyContribution,
    personalAccountBalance: personalAccountBalance.totalBalance
  };
}
```

### 3. 地区支持扩展设计

#### 3.1 地区数据结构
```javascript
const extendedRegions = {
  // 一线城市
  beijing: { tier: 1, name: '北京市', social_average_salary: { '2023': 11518 } },
  shanghai: { tier: 1, name: '上海市', social_average_salary: { '2023': 12183 } },
  guangzhou: { tier: 1, name: '广州市', social_average_salary: { '2023': 9974 } },
  shenzhen: { tier: 1, name: '深圳市', social_average_salary: { '2023': 12964 } },
  
  // 新一线城市
  hangzhou: { tier: 2, name: '杭州市', social_average_salary: { '2023': 10500 } },
  nanjing: { tier: 2, name: '南京市', social_average_salary: { '2023': 9800 } },
  wuhan: { tier: 2, name: '武汉市', social_average_salary: { '2023': 8500 } },
  chengdu: { tier: 2, name: '成都市', social_average_salary: { '2023': 8200 } },
  xian: { tier: 2, name: '西安市', social_average_salary: { '2023': 7800 } },
  suzhou: { tier: 2, name: '苏州市', social_average_salary: { '2023': 9200 } },
  
  // 全国平均
  national: { tier: 0, name: '全国平均', social_average_salary: { '2023': 8500 } }
};
```

#### 3.2 地区选择逻辑
```javascript
getSupportedRegions() {
  return [
    { code: 'national', name: '全国平均', description: '适用于未列出的其他地区' },
    ...Object.entries(extendedRegions)
      .filter(([code]) => code !== 'national')
      .map(([code, data]) => ({
        code,
        name: data.name,
        tier: data.tier,
        description: this.getRegionDescription(code)
      }))
      .sort((a, b) => a.tier - b.tier)
  ];
}
```

### 4. 帮助系统设计

#### 4.1 参数帮助数据结构
```javascript
const parameterHelp = {
  currentAge: {
    title: '当前年龄',
    description: '您现在的实际年龄，用于计算到退休的缴费年限',
    impact: '影响缴费年限和个人账户累积时间',
    example: '如果您现在30岁，计划60岁退休，缴费年限为30年'
  },
  currentSalary: {
    title: '当前月薪',
    description: '您目前的月工资收入，作为养老保险缴费基数',
    impact: '直接影响个人账户累积余额和最终退休金',
    example: '月薪10000元，个人缴费800元/月，30年累积约50万元'
  },
  paymentYears: {
    title: '缴费年限',
    description: '参加养老保险的累计缴费时间',
    impact: '缴费满15年可享受基础养老金，年限越长退休金越高',
    formula: '基础养老金 = (社平工资 + 个人指数化工资) ÷ 2 × 缴费年限 × 1%'
  }
};
```

#### 4.2 地区政策帮助
```javascript
const regionPolicies = {
  beijing: {
    title: '北京市养老保险政策',
    highlights: [
      '2023年社会平均工资：11518元/月',
      '缴费基数上限：34554元/月',
      '缴费基数下限：5869元/月',
      '个人缴费比例：8%',
      '单位缴费比例：16%'
    ],
    specialPolicies: [
      '北京户籍人员可享受地方补贴',
      '延迟退休每年增发8%',
      '最低养老金保障：1000元/月'
    ],
    updateTime: '2024年1月'
  }
  // ... 其他地区
};
```

### 5. 用户界面设计

#### 5.1 参数输入增强
```xml
<!-- 带帮助按钮的输入框 -->
<view class="form-item-with-help">
  <view class="form-label-container">
    <text class="form-label">当前月薪（元）</text>
    <view class="help-button" bindtap="showParameterHelp" data-param="currentSalary">
      <text class="help-icon">?</text>
    </view>
  </view>
  <input class="form-input" type="number" placeholder="请输入当前月薪" 
         value="{{pensionData.currentSalary}}" 
         data-field="currentSalary" bindinput="onPensionInput" />
  <view class="param-impact">
    <text class="impact-text">影响个人账户累积和最终退休金</text>
  </view>
</view>
```

#### 5.2 地区选择增强
```xml
<!-- 地区选择器 -->
<view class="region-selector-enhanced">
  <view class="region-header">
    <text class="region-label">所在地区</text>
    <view class="region-help" bindtap="showRegionHelp">
      <text class="help-icon">?</text>
    </view>
  </view>
  <picker range="{{pensionData.regions}}" range-key="name" 
          value="{{pensionData.regionIndex}}" bindchange="onRegionChange">
    <view class="region-display">
      <text class="region-name">{{pensionData.regions[pensionData.regionIndex].name}}</text>
      <text class="region-description">{{pensionData.regions[pensionData.regionIndex].description}}</text>
    </view>
  </picker>
</view>
```

### 6. 计算逻辑优化

#### 6.1 参数影响可视化
```javascript
calculateParameterImpacts(params) {
  const baseResult = this.calculateTotalPension(params);
  
  // 计算各参数的影响
  const impacts = {
    currentSalary: this.calculateSalaryImpact(params),
    currentAge: this.calculateAgeImpact(params),
    paymentYears: this.calculatePaymentYearsImpact(params),
    region: this.calculateRegionImpact(params)
  };
  
  return {
    baseResult,
    impacts,
    recommendations: this.generateParameterRecommendations(impacts)
  };
}
```

#### 6.2 智能默认值
```javascript
getSmartDefaults(params) {
  const defaults = {};
  
  // 根据地区设置默认社会平均工资
  if (params.region && !params.socialAverageSalary) {
    const regionData = this.getRegionalData(params.region);
    defaults.socialAverageSalary = regionData.social_average_salary['2023'];
  }
  
  // 根据当前年龄和退休年龄计算缴费年限
  if (params.currentAge && params.retirementAge && !params.paymentYears) {
    defaults.paymentYears = params.retirementAge - params.currentAge;
  }
  
  // 根据当前月薪设置指数化工资
  if (params.currentSalary && !params.averageIndexedSalary) {
    defaults.averageIndexedSalary = params.currentSalary;
  }
  
  return defaults;
}
```

## 数据流设计

### 1. 计算数据流
```
用户输入 → 参数验证 → 智能默认值 → 地区数据加载 → 计算执行 → 结果格式化 → 影响分析 → 用户展示
```

### 2. 错误处理流
```
参数验证失败 → 错误提示 → 用户修正
计算异常 → 降级处理 → 默认值计算 → 警告提示
数据缺失 → 智能补全 → 继续计算 → 数据来源说明
```

### 3. 帮助系统流
```
用户点击帮助 → 获取帮助数据 → 显示帮助弹窗 → 用户理解 → 正确输入
```

## 性能优化

### 1. 计算缓存
```javascript
// 使用参数哈希作为缓存键
const cacheKey = this.generateCacheKey(params);
if (this.calculationCache.has(cacheKey)) {
  return this.calculationCache.get(cacheKey);
}
```

### 2. 懒加载帮助数据
```javascript
// 按需加载帮助文档
async loadHelpData(type, key) {
  if (!this.helpCache[type]) {
    this.helpCache[type] = await this.loadHelpConfig(type);
  }
  return this.helpCache[type][key];
}
```

## 测试策略

### 1. 单元测试
- 参数验证逻辑测试
- 计算公式准确性测试
- 错误处理测试

### 2. 集成测试
- 完整计算流程测试
- 地区数据加载测试
- 帮助系统测试

### 3. 用户体验测试
- 界面交互测试
- 错误提示测试
- 帮助系统可用性测试

## 部署考虑

### 1. 配置管理
- 地区数据配置化
- 帮助文档配置化
- 计算参数配置化

### 2. 版本兼容
- 保持API向后兼容
- 渐进式功能升级
- 数据迁移策略

### 3. 监控告警
- 计算错误监控
- 性能指标监控
- 用户行为分析