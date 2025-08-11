# Design Document

## Overview

This design addresses three critical UI issues in the math tools calculator: incorrect development notices, malformed picker components, and button text alignment. The solution involves targeted fixes to WXML templates, JavaScript event handlers, and CSS styling.

## Architecture

The fixes will be implemented across three layers:
- **Template Layer (WXML)**: Conditional rendering logic and picker component structure
- **Logic Layer (JavaScript)**: Event handlers for picker interactions and data management
- **Presentation Layer (WXSS)**: Button styling for proper text alignment

## Components and Interfaces

### 1. Development Notice Component
**Location**: `pages/calculator/calculator.wxml` (line ~2650)
**Current Issue**: The condition excludes specific calculator types but doesn't include 'math'
**Solution**: Add 'math' to the exclusion condition

### 2. Base Converter Picker Components
**Location**: `pages/calculator/calculator.wxml` (lines ~2942-2962)
**Current Issue**: 
- Picker range uses numeric array `[2,8,10,16]` but value binds to string properties
- Event handlers use generic `onPickerChange` which may cause conflicts
**Solution**:
- Use string array for picker range: `['2进制','8进制','10进制','16进制']`
- Create specific event handlers: `onFromBaseChange` and `onToBaseChange`
- Add index tracking properties for proper picker state management

### 3. Button Text Alignment
**Location**: `pages/calculator/calculator.wxss`
**Current Issue**: Button text appears vertically misaligned (too high)
**Solution**: Apply flexbox centering properties to `.calculate-btn` class

## Data Models

### FormData Structure for Base Converter
```javascript
formData: {
  inputValue: '',        // User input value
  fromBase: 10,         // Source base (2, 8, 10, 16)
  toBase: 2,            // Target base (2, 8, 10, 16)
  fromBaseIndex: 2,     // Index in picker array for source base
  toBaseIndex: 0,       // Index in picker array for target base
  result: ''            // Conversion result
}
```

### Base Mapping
```javascript
const bases = [2, 8, 10, 16];
const baseLabels = ['2进制', '8进制', '10进制', '16进制'];
```

## Error Handling

### Picker Event Handling
- Validate picker index bounds before accessing base array
- Fallback to default values if invalid selection occurs
- Maintain consistency between base value and display index

### CSS Fallbacks
- Ensure button remains functional if flexbox is not supported
- Maintain minimum button height for touch accessibility

## Testing Strategy

### Unit Tests
- Test picker event handlers with various index values
- Verify base conversion logic with different input combinations
- Test CSS class application and button styling

### Integration Tests
- Test complete user flow: select bases → input value → convert → view result
- Verify UI state consistency across different calculator types
- Test responsive behavior on different screen sizes

### Visual Regression Tests
- Compare button text alignment before and after fixes
- Verify picker component appearance and behavior
- Ensure development notice appears/disappears correctly

## Implementation Details

### WXML Changes
1. **Development Notice Fix**:
   ```xml
   <view wx:if="{{calculatorType !== 'tax' && calculatorType !== 'medical-insurance' && calculatorType !== 'pension-calculator' && calculatorType !== 'lifestyle' && calculatorType !== 'datetime' && calculatorType !== 'math'}}" class="other-calculator">
   ```

2. **Picker Component Fix**:
   ```xml
   <picker class="picker-field" mode="selector" 
           range="{{['2进制','8进制','10进制','16进制']}}" 
           value="{{formData.fromBaseIndex}}" 
           bindchange="onFromBaseChange">
   ```

### JavaScript Changes
1. **Event Handlers**:
   ```javascript
   onFromBaseChange(e) {
     const bases = [2, 8, 10, 16];
     const selectedBase = bases[e.detail.value];
     this.setData({
       'formData.fromBase': selectedBase,
       'formData.fromBaseIndex': e.detail.value
     });
   }
   ```

2. **Initialization**:
   ```javascript
   formData: {
     // ... other properties
     fromBaseIndex: 2, // Default to 10进制
     toBaseIndex: 0    // Default to 2进制
   }
   ```

### CSS Changes
```css
.calculate-btn {
  /* ... existing properties */
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
```