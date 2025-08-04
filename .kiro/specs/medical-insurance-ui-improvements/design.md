# 医疗保险计算器界面改进设计文档

## 设计概述

本设计文档详细说明如何实现医疗保险计算器的界面和功能改进，包括界面样式优化、地区覆盖扩展、药品分类帮助文档和地区政策数据准确性提升。

## 架构设计

### 整体架构
```
医疗保险计算器改进
├── 界面层 (UI Layer)
│   ├── 选择器组件优化
│   ├── 帮助文档组件
│   └── 地区选择器增强
├── 数据层 (Data Layer)
│   ├── 地区政策配置扩展
│   ├── 药品分类说明数据
│   └── 界面样式配置
└── 服务层 (Service Layer)
    ├── 地区政策服务增强
    ├── 帮助文档服务
    └── 界面交互服务
```

## 组件设计

### 1. 选择器组件优化

#### 设计目标
- 移除边框或使用更美观的边框设计
- 确保文字垂直居中对齐
- 提供清晰的视觉反馈

#### 技术实现
```css
/* 优化后的选择器样式 */
.picker-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 20rpx;
  background-color: #f8f9fa;
  border-radius: 12rpx;
  border: none; /* 移除边框 */
  min-height: 88rpx;
  transition: all 0.2s ease;
}

.picker-selector:active {
  background-color: #e9ecef;
  transform: scale(0.98);
}

.picker-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.2;
  flex: 1;
}
```

#### 组件结构
```xml
<view class="form-item">
  <text class="form-label">{{label}}</text>
  <view class="picker-selector-enhanced" bindtap="{{onTap}}">
    <text class="picker-text-centered">{{selectedText}}</text>
    <text class="picker-arrow">▼</text>
  </view>
</view>
```

### 2. 地区选择器增强

#### 设计目标
- 支持全国主要城市（20+个）
- 按省份或重要程度分组
- 提供"其他地区"选项

#### 数据结构设计
```javascript
const regionConfig = {
  groups: [
    {
      name: "直辖市",
      regions: [
        { code: "beijing", name: "北京", deductible: 1800 },
        { code: "shanghai", name: "上海", deductible: 1500 },
        { code: "tianjin", name: "天津", deductible: 1600 },
        { code: "chongqing", name: "重庆", deductible: 1400 }
      ]
    },
    {
      name: "省会城市",
      regions: [
        { code: "guangzhou", name: "广州", deductible: 1600 },
        { code: "shenzhen", name: "深圳", deductible: 1600 },
        { code: "hangzhou", name: "杭州", deductible: 1500 },
        { code: "nanjing", name: "南京", deductible: 1500 },
        // ... 更多城市
      ]
    },
    {
      name: "其他地区",
      regions: [
        { code: "other", name: "其他地区", deductible: 1500, isDefault: true }
      ]
    }
  ]
};
```

#### 界面设计
```xml
<view class="region-picker-popup">
  <view class="popup-header">
    <text class="popup-title">选择所在地区</text>
    <text class="popup-close" bindtap="closeRegionPicker">×</text>
  </view>
  <scroll-view class="region-list" scroll-y>
    <view wx:for="{{regionGroups}}" wx:key="name" class="region-group">
      <text class="group-title">{{item.name}}</text>
      <view class="region-items">
        <view wx:for="{{item.regions}}" wx:for-item="region" wx:key="code" 
              class="region-item {{selectedRegion === region.code ? 'selected' : ''}}"
              data-region="{{region}}" bindtap="selectRegion">
          <text class="region-name">{{region.name}}</text>
          <text wx:if="{{region.isDefault}}" class="region-note">使用通用政策</text>
        </view>
      </view>
    </view>
  </scroll-view>
</view>
```

### 3. 药品分类帮助组件

#### 设计目标
- 在每个药品分类旁添加帮助按钮
- 提供详细的分类说明弹窗
- 显示简要的内联说明

#### 帮助内容数据结构
```javascript
const drugCategoryHelp = {
  categoryA: {
    name: "甲类药品",
    description: "临床治疗必需、使用广泛、疗效确切、同类药品中价格较低的药品",
    reimbursementRate: "100%",
    personalPayment: "0%",
    examples: ["阿司匹林", "青霉素", "胰岛素等基础药物"],
    note: "完全纳入医保报销范围，个人无需承担"
  },
  categoryB: {
    name: "乙类药品", 
    description: "临床治疗必需、疗效确切，但价格相对较高或有更便宜替代品的药品",
    reimbursementRate: "80-95%",
    personalPayment: "5-20%",
    examples: ["某些抗生素", "进口药品", "新型治疗药物"],
    note: "个人需先承担一定比例，剩余部分纳入报销"
  },
  categoryC: {
    name: "丙类药品",
    description: "不在医保目录内的药品，包括营养滋补类、美容类等非治疗必需药品",
    reimbursementRate: "0%",
    personalPayment: "100%",
    examples: ["保健品", "美容药品", "高端进口药"],
    note: "完全由个人承担，不纳入医保报销"
  }
};
```

#### 帮助弹窗设计
```xml
<view class="drug-help-popup" wx:if="{{showDrugHelp}}">
  <view class="popup-mask" bindtap="closeDrugHelp"></view>
  <view class="popup-content">
    <view class="popup-header">
      <text class="popup-title">{{currentDrugHelp.name}}说明</text>
      <text class="popup-close" bindtap="closeDrugHelp">×</text>
    </view>
    <view class="popup-body">
      <view class="help-section">
        <text class="help-label">定义</text>
        <text class="help-text">{{currentDrugHelp.description}}</text>
      </view>
      <view class="help-section">
        <text class="help-label">报销比例</text>
        <text class="help-text">{{currentDrugHelp.reimbursementRate}}</text>
      </view>
      <view class="help-section">
        <text class="help-label">个人承担</text>
        <text class="help-text">{{currentDrugHelp.personalPayment}}</text>
      </view>
      <view class="help-section">
        <text class="help-label">常见示例</text>
        <view class="help-examples">
          <text wx:for="{{currentDrugHelp.examples}}" wx:key="*this" class="example-item">{{item}}</text>
        </view>
      </view>
      <view class="help-note">
        <text class="note-text">{{currentDrugHelp.note}}</text>
      </view>
    </view>
  </view>
</view>
```

#### 内联帮助设计
```xml
<view class="form-item drug-category-item">
  <view class="form-label-with-help">
    <text class="form-label">{{item.name}}类药品（元）</text>
    <view class="help-button" data-category="{{item.type}}" bindtap="showDrugHelp">
      <text class="help-icon">?</text>
    </view>
  </view>
  <input class="form-input" type="number" placeholder="{{item.placeholder}}" 
         value="{{item.amount}}" data-type="{{item.type}}" bindinput="onDrugAmountInput" />
  <text class="form-note-enhanced">{{item.shortDescription}}</text>
</view>
```

### 4. 地区政策数据服务

#### 设计目标
- 准确的各地区政策数据
- 灵活的配置更新机制
- 数据版本管理

#### 数据配置结构
```javascript
const medicalPolicyConfig = {
  version: "2024.1",
  lastUpdated: "2024-08-02",
  regions: {
    beijing: {
      name: "北京",
      employee: {
        outpatient: {
          deductible: 1800,
          reimbursementRates: {
            tertiary: 0.70,
            secondary: 0.80,
            primary: 0.90
          },
          maxLimit: 20000
        },
        inpatient: {
          deductible: 1300,
          reimbursementRates: [
            { min: 0, max: 30000, rate: 0.85 },
            { min: 30000, max: 40000, rate: 0.90 },
            { min: 40000, max: Infinity, rate: 0.95 }
          ],
          maxLimit: 500000
        }
      },
      resident: {
        // 居民医保配置
      }
    },
    shanghai: {
      name: "上海",
      employee: {
        outpatient: {
          deductible: 1500,
          reimbursementRates: {
            tertiary: 0.70,
            secondary: 0.80,
            primary: 0.90
          },
          maxLimit: 20000
        }
        // ... 其他配置
      }
    },
    // ... 其他地区
    default: {
      name: "其他地区",
      note: "使用全国通用政策标准",
      employee: {
        outpatient: {
          deductible: 1500,
          reimbursementRates: {
            tertiary: 0.70,
            secondary: 0.80,
            primary: 0.90
          },
          maxLimit: 20000
        }
      }
    }
  }
};
```

#### 政策服务接口
```javascript
class MedicalPolicyService {
  constructor() {
    this.config = medicalPolicyConfig;
  }

  getRegionPolicy(regionCode) {
    return this.config.regions[regionCode] || this.config.regions.default;
  }

  getDeductible(regionCode, insuranceType, treatmentType) {
    const policy = this.getRegionPolicy(regionCode);
    return policy[insuranceType][treatmentType].deductible;
  }

  getReimbursementRate(regionCode, insuranceType, treatmentType, hospitalLevel, amount = 0) {
    const policy = this.getRegionPolicy(regionCode);
    const rates = policy[insuranceType][treatmentType].reimbursementRates;
    
    if (typeof rates === 'object' && !Array.isArray(rates)) {
      return rates[hospitalLevel] || rates.tertiary;
    }
    
    if (Array.isArray(rates)) {
      for (const tier of rates) {
        if (amount >= tier.min && amount < tier.max) {
          return tier.rate;
        }
      }
    }
    
    return 0.70; // 默认报销比例
  }

  getPolicyVersion() {
    return {
      version: this.config.version,
      lastUpdated: this.config.lastUpdated
    };
  }
}
```

## 数据模型

### 地区配置模型
```javascript
interface RegionConfig {
  code: string;
  name: string;
  group: string;
  deductible: number;
  isDefault?: boolean;
  policy: {
    employee: InsurancePolicy;
    resident: InsurancePolicy;
  };
}

interface InsurancePolicy {
  outpatient: TreatmentPolicy;
  inpatient: TreatmentPolicy;
  emergency: TreatmentPolicy;
}

interface TreatmentPolicy {
  deductible: number;
  reimbursementRates: ReimbursementRates;
  maxLimit: number;
}
```

### 药品帮助模型
```javascript
interface DrugCategoryHelp {
  name: string;
  description: string;
  reimbursementRate: string;
  personalPayment: string;
  examples: string[];
  note: string;
  shortDescription: string;
}
```

## 错误处理

### 数据加载错误
- 地区政策数据加载失败时使用默认配置
- 帮助文档加载失败时显示基础说明
- 网络错误时提供离线缓存数据

### 用户交互错误
- 选择器操作失败时保持当前选择
- 帮助弹窗显示异常时提供重试机制
- 数据输入错误时提供清晰的错误提示

## 测试策略

### 界面测试
- 不同设备尺寸的选择器显示测试
- 文字对齐和视觉效果测试
- 交互响应性能测试

### 功能测试
- 所有地区的政策数据准确性测试
- 帮助文档内容完整性测试
- 计算结果准确性回归测试

### 用户体验测试
- A/B测试对比界面改进效果
- 用户满意度调研
- 易用性测试

## 性能优化

### 数据加载优化
- 地区配置数据懒加载
- 帮助文档内容按需加载
- 政策数据本地缓存

### 界面渲染优化
- 选择器组件虚拟化
- 帮助弹窗延迟渲染
- 样式计算优化

## 兼容性考虑

### 小程序平台兼容
- 遵循小程序界面设计规范
- 适配不同版本的小程序基础库
- 考虑iOS和Android平台差异

### 数据格式兼容
- 保持向后兼容的数据结构
- 支持渐进式配置更新
- 处理旧版本数据迁移