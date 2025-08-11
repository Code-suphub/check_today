# Design Document

## Overview

This design addresses critical issues in math calculator picker components, specifically focusing on the sequence calculator's missing geometric sequence parameters and incorrect picker value handling. The solution involves updating WXML templates, JavaScript event handlers, and ensuring consistent Chinese text display across all math calculators.

## Architecture

The fixes will be implemented across three layers:
- **Template Layer (WXML)**: Add missing parameter sections and fix picker configurations
- **Logic Layer (JavaScript)**: Implement proper event handlers and value mapping
- **Data Layer**: Ensure consistent initialization and state management

## Components and Interfaces

### 1. Sequence Calculator Picker Component
**Location**: `pages/calculator/calculator.wxml` (sequence calculator section)
**Current Issues**: 
- Picker uses Chinese array but conditions check English values
- Missing geometric sequence parameter inputs
- Incorrect value mapping between picker index and sequence type

**Solution**:
- Add dedicated event handler for sequence type selection
- Implement index-to-value mapping
- Add missing geometric sequence parameter section

### 2. Missing Geometric Sequence Parameters
**Location**: `pages/calculator/calculator.wxml` (after arithmetic sequence section)
**Current Issue**: No parameter inputs for geometric sequences
**Solution**: Add complete parameter input section with first term, common ratio, and term number

### 3. Math Calculator Event Handlers
**Location**: `pages/calculator/calculator.js`
**Current Issue**: Generic `onPickerChange` doesn't handle sequence type mapping
**Solution**: Create dedicated `onSequenceTypeChange` handler

## Data Models

### Sequence Calculator FormData Structure
```javascript
formData: {
  sequenceType: 'arithmetic',     // Internal value: arithmetic, geometric, fibonacci
  sequenceTypeIndex: 0,          // Picker index: 0, 1, 2
  sequenceTypeDisplay: '等差数列', // Display value for UI
  parameters: {
    firstTerm: '',               // 首项
    commonDiff: '',              // 公差 (arithmetic only)
    commonRatio: '',             // 公比 (geometric only)
    n: ''                        // 项数
  },
  result: ''
}
```

### Sequence Type Mapping
```javascript
const sequenceTypes = [
  { value: 'arithmetic', display: '等差数列' },
  { value: 'geometric', display: '等比数列' },
  { value: 'fibonacci', display: '斐波那契数列' }
];
```

## Error Handling

### Picker Event Handling
- Validate picker index bounds before accessing sequence type array
- Fallback to default sequence type if invalid selection
- Clear parameters when switching sequence types to prevent data confusion

### Parameter Validation
- Ensure numeric inputs for all sequence parameters
- Validate that common ratio is not zero for geometric sequences
- Check that term number is positive integer

## Testing Strategy

### Unit Tests
- Test sequence type picker with all three options
- Verify parameter visibility for each sequence type
- Test parameter input and storage for geometric sequences

### Integration Tests
- Test complete user flow: select sequence type → input parameters → calculate
- Verify UI state consistency when switching between sequence types
- Test calculation accuracy for all sequence types

## Implementation Details

### WXML Changes

1. **Sequence Type Picker Fix**:
```xml
<picker class="picker-field" mode="selector" 
        range="{{['等差数列','等比数列','斐波那契数列']}}" 
        value="{{formData.sequenceTypeIndex}}" 
        bindchange="onSequenceTypeChange">
  <view class="picker-text">{{formData.sequenceTypeDisplay}}</view>
</picker>
```

2. **Add Geometric Sequence Parameters**:
```xml
<!-- 等比数列参数 -->
<view wx:elif="{{formData.sequenceType === 'geometric'}}">
  <view class="input-group">
    <text class="input-label">首项</text>
    <input class="input-field" type="number" placeholder="请输入首项" 
           value="{{formData.parameters.firstTerm}}" bindinput="onParameterChange" data-param="firstTerm"/>
  </view>
  <view class="input-group">
    <text class="input-label">公比</text>
    <input class="input-field" type="number" placeholder="请输入公比" 
           value="{{formData.parameters.commonRatio}}" bindinput="onParameterChange" data-param="commonRatio"/>
  </view>
  <view class="input-group">
    <text class="input-label">项数</text>
    <input class="input-field" type="number" placeholder="请输入项数" 
           value="{{formData.parameters.n}}" bindinput="onParameterChange" data-param="n"/>
  </view>
</view>
```

### JavaScript Changes

1. **Sequence Calculator Initialization**:
```javascript
initSequenceCalculator() {
  this.setData({
    calculatorType: 'math',
    calculatorTitle: '数列计算器',
    mathType: 'sequence',
    formData: {
      sequenceType: 'arithmetic',
      sequenceTypeIndex: 0,
      sequenceTypeDisplay: '等差数列',
      parameters: {},
      result: ''
    }
  });
}
```

2. **Dedicated Event Handler**:
```javascript
onSequenceTypeChange(e) {
  const { value } = e.detail;
  const sequenceTypes = [
    { value: 'arithmetic', display: '等差数列' },
    { value: 'geometric', display: '等比数列' },
    { value: 'fibonacci', display: '斐波那契数列' }
  ];
  
  const selectedType = sequenceTypes[value];
  this.setData({
    'formData.sequenceType': selectedType.value,
    'formData.sequenceTypeIndex': value,
    'formData.sequenceTypeDisplay': selectedType.display,
    'formData.parameters': {} // Clear parameters when switching types
  });
}
```

### Similar Fixes for Other Math Calculators

Apply the same pattern to:
- Unit converter type selection
- Geometry shape selection  
- Statistics calculation type selection

Each should have:
- Dedicated event handlers
- Proper index-to-value mapping
- Chinese display text
- Consistent state management