/**
 * 数学计算工具测试
 * 测试覆盖：基础数学运算、统计计算、金融计算、几何计算
 */

const mathUtil = require('../../utils/math-util');

describe('数学计算工具测试', () => {
  
  describe('基础数学运算测试', () => {
    
    test('安全加法', () => {
      // 正常情况
      expect(mathUtil.safeAdd(1, 2)).toBe(3);
      expect(mathUtil.safeAdd(0.1, 0.2)).toBeCloseTo(0.3);
      expect(mathUtil.safeAdd(-1, 1)).toBe(0);
      expect(mathUtil.safeAdd(0, 0)).toBe(0);
      
      // 大数运算
      expect(mathUtil.safeAdd(999999999999999, 1)).toBe(1000000000000000);
      
      // 字符串数字
      expect(mathUtil.safeAdd('1', '2')).toBe(3);
      expect(mathUtil.safeAdd('0.1', '0.2')).toBeCloseTo(0.3);
      
      // 异常情况
      expect(mathUtil.safeAdd('abc', 1)).toBeNaN();
      expect(mathUtil.safeAdd(null, 1)).toBeNaN();
      expect(mathUtil.safeAdd(undefined, 1)).toBeNaN();
      expect(mathUtil.safeAdd(Infinity, 1)).toBe(Infinity);
      expect(mathUtil.safeAdd(-Infinity, 1)).toBe(-Infinity);
    });

    test('安全减法', () => {
      // 正常情况
      expect(mathUtil.safeSubtract(5, 3)).toBe(2);
      expect(mathUtil.safeSubtract(0.3, 0.1)).toBeCloseTo(0.2);
      expect(mathUtil.safeSubtract(-1, -1)).toBe(0);
      expect(mathUtil.safeSubtract(0, 0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.safeSubtract('5', '3')).toBe(2);
      expect(mathUtil.safeSubtract('0.3', '0.1')).toBeCloseTo(0.2);
      
      // 异常情况
      expect(mathUtil.safeSubtract('abc', 1)).toBeNaN();
      expect(mathUtil.safeSubtract(null, 1)).toBeNaN();
      expect(mathUtil.safeSubtract(undefined, 1)).toBeNaN();
    });

    test('安全乘法', () => {
      // 正常情况
      expect(mathUtil.safeMultiply(3, 4)).toBe(12);
      expect(mathUtil.safeMultiply(0.1, 0.2)).toBeCloseTo(0.02);
      expect(mathUtil.safeMultiply(-2, 3)).toBe(-6);
      expect(mathUtil.safeMultiply(0, 100)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.safeMultiply('3', '4')).toBe(12);
      expect(mathUtil.safeMultiply('0.1', '0.2')).toBeCloseTo(0.02);
      
      // 异常情况
      expect(mathUtil.safeMultiply('abc', 1)).toBeNaN();
      expect(mathUtil.safeMultiply(null, 1)).toBeNaN();
      expect(mathUtil.safeMultiply(undefined, 1)).toBeNaN();
      expect(mathUtil.safeMultiply(Infinity, 2)).toBe(Infinity);
    });

    test('安全除法', () => {
      // 正常情况
      expect(mathUtil.safeDivide(10, 2)).toBe(5);
      expect(mathUtil.safeDivide(1, 3)).toBeCloseTo(0.3333333333333333);
      expect(mathUtil.safeDivide(-6, 2)).toBe(-3);
      expect(mathUtil.safeDivide(0, 5)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.safeDivide('10', '2')).toBe(5);
      expect(mathUtil.safeDivide('1', '3')).toBeCloseTo(0.3333333333333333);
      
      // 除零情况
      expect(mathUtil.safeDivide(5, 0)).toBe(Infinity);
      expect(mathUtil.safeDivide(-5, 0)).toBe(-Infinity);
      expect(mathUtil.safeDivide(0, 0)).toBeNaN();
      
      // 异常情况
      expect(mathUtil.safeDivide('abc', 1)).toBeNaN();
      expect(mathUtil.safeDivide(null, 1)).toBeNaN();
      expect(mathUtil.safeDivide(undefined, 1)).toBeNaN();
    });

    test('幂运算', () => {
      // 正常情况
      expect(mathUtil.power(2, 3)).toBe(8);
      expect(mathUtil.power(5, 2)).toBe(25);
      expect(mathUtil.power(2, 0)).toBe(1);
      expect(mathUtil.power(0, 5)).toBe(0);
      expect(mathUtil.power(-2, 3)).toBe(-8);
      expect(mathUtil.power(-2, 2)).toBe(4);
      
      // 小数指数
      expect(mathUtil.power(4, 0.5)).toBe(2);
      expect(mathUtil.power(8, 1/3)).toBeCloseTo(2);
      
      // 字符串数字
      expect(mathUtil.power('2', '3')).toBe(8);
      
      // 异常情况
      expect(mathUtil.power('abc', 2)).toBeNaN();
      expect(mathUtil.power(2, 'abc')).toBeNaN();
      expect(mathUtil.power(null, 2)).toBeNaN();
    });

    test('开方运算', () => {
      // 正常情况
      expect(mathUtil.sqrt(4)).toBe(2);
      expect(mathUtil.sqrt(9)).toBe(3);
      expect(mathUtil.sqrt(0)).toBe(0);
      expect(mathUtil.sqrt(2)).toBeCloseTo(1.4142135623730951);
      
      // 字符串数字
      expect(mathUtil.sqrt('4')).toBe(2);
      expect(mathUtil.sqrt('9')).toBe(3);
      
      // 负数
      expect(mathUtil.sqrt(-4)).toBeNaN();
      
      // 异常情况
      expect(mathUtil.sqrt('abc')).toBeNaN();
      expect(mathUtil.sqrt(null)).toBeNaN();
      expect(mathUtil.sqrt(undefined)).toBeNaN();
    });

    test('绝对值', () => {
      // 正常情况
      expect(mathUtil.abs(5)).toBe(5);
      expect(mathUtil.abs(-5)).toBe(5);
      expect(mathUtil.abs(0)).toBe(0);
      expect(mathUtil.abs(-0.5)).toBe(0.5);
      
      // 字符串数字
      expect(mathUtil.abs('-5')).toBe(5);
      expect(mathUtil.abs('5')).toBe(5);
      
      // 异常情况
      expect(mathUtil.abs('abc')).toBeNaN();
      expect(mathUtil.abs(null)).toBeNaN();
      expect(mathUtil.abs(undefined)).toBeNaN();
    });

    test('四舍五入', () => {
      // 正常情况
      expect(mathUtil.round(4.6)).toBe(5);
      expect(mathUtil.round(4.4)).toBe(4);
      expect(mathUtil.round(4.5)).toBe(5);
      expect(mathUtil.round(-4.5)).toBe(-4);
      expect(mathUtil.round(-4.6)).toBe(-5);
      
      // 指定小数位数
      expect(mathUtil.round(4.567, 2)).toBe(4.57);
      expect(mathUtil.round(4.564, 2)).toBe(4.56);
      expect(mathUtil.round(4.565, 2)).toBe(4.57); // 银行家舍入法
      
      // 字符串数字
      expect(mathUtil.round('4.6')).toBe(5);
      expect(mathUtil.round('4.567', 2)).toBe(4.57);
      
      // 异常情况
      expect(mathUtil.round('abc')).toBeNaN();
      expect(mathUtil.round(null)).toBeNaN();
      expect(mathUtil.round(4.5, 'abc')).toBe(5); // 无效精度时使用默认值
    });
  });

  describe('统计计算测试', () => {
    
    test('求和', () => {
      // 正常情况
      expect(mathUtil.sum([1, 2, 3, 4, 5])).toBe(15);
      expect(mathUtil.sum([0.1, 0.2, 0.3])).toBeCloseTo(0.6);
      expect(mathUtil.sum([-1, 1, -2, 2])).toBe(0);
      expect(mathUtil.sum([0])).toBe(0);
      expect(mathUtil.sum([])).toBe(0);
      
      // 字符串数字
      expect(mathUtil.sum(['1', '2', '3'])).toBe(6);
      expect(mathUtil.sum(['0.1', '0.2', '0.3'])).toBeCloseTo(0.6);
      
      // 混合类型
      expect(mathUtil.sum([1, '2', 3])).toBe(6);
      
      // 包含无效值
      expect(mathUtil.sum([1, 2, 'abc', 4])).toBe(7); // 忽略无效值
      expect(mathUtil.sum([1, null, undefined, 4])).toBe(5);
      
      // 异常情况
      expect(mathUtil.sum(null)).toBe(0);
      expect(mathUtil.sum(undefined)).toBe(0);
      expect(mathUtil.sum('not array')).toBe(0);
    });

    test('平均值', () => {
      // 正常情况
      expect(mathUtil.average([1, 2, 3, 4, 5])).toBe(3);
      expect(mathUtil.average([0, 10])).toBe(5);
      expect(mathUtil.average([2.5, 3.5])).toBe(3);
      
      // 字符串数字
      expect(mathUtil.average(['1', '2', '3'])).toBe(2);
      
      // 包含无效值
      expect(mathUtil.average([1, 2, 'abc', 4])).toBeCloseTo(2.3333333333333335); // (1+2+4)/3
      
      // 异常情况
      expect(mathUtil.average([])).toBeNaN(); // 空数组
      expect(mathUtil.average(['abc', null])).toBeNaN(); // 全部无效值
      expect(mathUtil.average(null)).toBeNaN();
      expect(mathUtil.average(undefined)).toBeNaN();
    });

    test('中位数', () => {
      // 奇数个元素
      expect(mathUtil.median([1, 2, 3, 4, 5])).toBe(3);
      expect(mathUtil.median([5, 1, 3, 2, 4])).toBe(3); // 无序数组
      
      // 偶数个元素
      expect(mathUtil.median([1, 2, 3, 4])).toBe(2.5);
      expect(mathUtil.median([4, 1, 3, 2])).toBe(2.5); // 无序数组
      
      // 单个元素
      expect(mathUtil.median([5])).toBe(5);
      
      // 字符串数字
      expect(mathUtil.median(['1', '2', '3'])).toBe(2);
      
      // 包含无效值 - [1, 2, 4, 5] 排序后中位数是 (2+4)/2 = 3
      expect(mathUtil.median([1, 2, 'abc', 4, 5])).toBe(3); // 忽略无效值
      
      // 异常情况
      expect(mathUtil.median([])).toBeNaN();
      expect(mathUtil.median(['abc', null])).toBeNaN();
      expect(mathUtil.median(null)).toBeNaN();
    });

    test('最大值', () => {
      // 正常情况
      expect(mathUtil.max([1, 5, 3, 2, 4])).toBe(5);
      expect(mathUtil.max([-1, -5, -3])).toBe(-1);
      expect(mathUtil.max([0])).toBe(0);
      
      // 字符串数字
      expect(mathUtil.max(['1', '5', '3'])).toBe(5);
      
      // 包含无效值
      expect(mathUtil.max([1, 'abc', 5, null, 3])).toBe(5);
      
      // 异常情况
      expect(mathUtil.max([])).toBe(-Infinity);
      expect(mathUtil.max(['abc', null])).toBe(-Infinity);
      expect(mathUtil.max(null)).toBe(-Infinity);
    });

    test('最小值', () => {
      // 正常情况
      expect(mathUtil.min([1, 5, 3, 2, 4])).toBe(1);
      expect(mathUtil.min([-1, -5, -3])).toBe(-5);
      expect(mathUtil.min([0])).toBe(0);
      
      // 字符串数字
      expect(mathUtil.min(['1', '5', '3'])).toBe(1);
      
      // 包含无效值
      expect(mathUtil.min([1, 'abc', 5, null, 3])).toBe(1);
      
      // 异常情况
      expect(mathUtil.min([])).toBe(Infinity);
      expect(mathUtil.min(['abc', null])).toBe(Infinity);
      expect(mathUtil.min(null)).toBe(Infinity);
    });

    test('标准差', () => {
      // 正常情况 - 使用样本标准差公式
      expect(mathUtil.standardDeviation([1, 2, 3, 4, 5])).toBeCloseTo(1.5811388300841898);
      expect(mathUtil.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138089935299395);
      expect(mathUtil.standardDeviation([0, 0, 0])).toBe(0);
      
      // 单个元素
      expect(mathUtil.standardDeviation([5])).toBe(0);
      
      // 字符串数字 - [1,2,3] 样本标准差
      expect(mathUtil.standardDeviation(['1', '2', '3'])).toBeCloseTo(1);
      
      // 包含无效值 - [1,2,4] 样本标准差
      expect(mathUtil.standardDeviation([1, 2, 'abc', 4])).toBeCloseTo(1.5275252316519468);
      
      // 异常情况
      expect(mathUtil.standardDeviation([])).toBeNaN();
      expect(mathUtil.standardDeviation(['abc', null])).toBeNaN();
      expect(mathUtil.standardDeviation(null)).toBeNaN();
    });

    test('方差', () => {
      // 正常情况 - 使用样本方差公式 (n-1)
      expect(mathUtil.variance([1, 2, 3, 4, 5])).toBeCloseTo(2.5);
      expect(mathUtil.variance([0, 0, 0])).toBe(0);
      
      // 单个元素
      expect(mathUtil.variance([5])).toBe(0);
      
      // 字符串数字 - [1,2,3] 样本方差
      expect(mathUtil.variance(['1', '2', '3'])).toBe(1);
      
      // 异常情况
      expect(mathUtil.variance([])).toBeNaN();
      expect(mathUtil.variance(null)).toBeNaN();
    });
  });

  describe('金融计算测试', () => {
    
    test('复利计算', () => {
      // 正常情况
      expect(mathUtil.compoundInterest(1000, 0.05, 1, 10)).toBeCloseTo(1628.89);
      expect(mathUtil.compoundInterest(1000, 0.05, 12, 10)).toBeCloseTo(1647.01); // 月复利
      expect(mathUtil.compoundInterest(1000, 0.05, 365, 10)).toBeCloseTo(1648.66); // 日复利
      
      // 边界情况
      expect(mathUtil.compoundInterest(1000, 0, 1, 10)).toBe(1000); // 零利率
      expect(mathUtil.compoundInterest(1000, 0.05, 1, 0)).toBe(1000); // 零时间
      expect(mathUtil.compoundInterest(0, 0.05, 1, 10)).toBe(0); // 零本金
      
      // 字符串数字
      expect(mathUtil.compoundInterest('1000', '0.05', '1', '10')).toBeCloseTo(1628.89);
      
      // 异常情况
      expect(mathUtil.compoundInterest('abc', 0.05, 1, 10)).toBeNaN();
      expect(mathUtil.compoundInterest(1000, 'abc', 1, 10)).toBeNaN();
      expect(mathUtil.compoundInterest(1000, 0.05, 0, 10)).toBeNaN(); // 无效复利频率
      expect(mathUtil.compoundInterest(1000, 0.05, 1, -1)).toBeNaN(); // 负时间
    });

    test('现值计算', () => {
      // 正常情况
      expect(mathUtil.presentValue(1000, 0.05, 10)).toBeCloseTo(613.91);
      expect(mathUtil.presentValue(1000, 0.1, 5)).toBeCloseTo(620.92);
      
      // 边界情况
      expect(mathUtil.presentValue(1000, 0, 10)).toBe(1000); // 零利率
      expect(mathUtil.presentValue(1000, 0.05, 0)).toBe(1000); // 零时间
      expect(mathUtil.presentValue(0, 0.05, 10)).toBe(0); // 零未来值
      
      // 字符串数字
      expect(mathUtil.presentValue('1000', '0.05', '10')).toBeCloseTo(613.91);
      
      // 异常情况
      expect(mathUtil.presentValue('abc', 0.05, 10)).toBeNaN();
      expect(mathUtil.presentValue(1000, 'abc', 10)).toBeNaN();
      expect(mathUtil.presentValue(1000, 0.05, -1)).toBeNaN(); // 负时间
    });

    test('年金现值计算', () => {
      // 正常情况
      expect(mathUtil.annuityPresentValue(1000, 0.05, 10)).toBeCloseTo(7721.73);
      expect(mathUtil.annuityPresentValue(500, 0.08, 5)).toBeCloseTo(1996.36);
      
      // 边界情况
      expect(mathUtil.annuityPresentValue(1000, 0, 10)).toBe(10000); // 零利率
      expect(mathUtil.annuityPresentValue(1000, 0.05, 1)).toBeCloseTo(952.38); // 单期
      expect(mathUtil.annuityPresentValue(0, 0.05, 10)).toBe(0); // 零年金
      
      // 字符串数字
      expect(mathUtil.annuityPresentValue('1000', '0.05', '10')).toBeCloseTo(7721.73);
      
      // 异常情况
      expect(mathUtil.annuityPresentValue('abc', 0.05, 10)).toBeNaN();
      expect(mathUtil.annuityPresentValue(1000, 'abc', 10)).toBeNaN();
      expect(mathUtil.annuityPresentValue(1000, 0.05, 0)).toBeNaN(); // 零期数
      expect(mathUtil.annuityPresentValue(1000, 0.05, -1)).toBeNaN(); // 负期数
    });

    test('月供计算', () => {
      // 正常情况
      expect(mathUtil.monthlyPayment(100000, 0.05, 12, 10)).toBeCloseTo(1060.66);
      expect(mathUtil.monthlyPayment(200000, 0.04, 12, 20)).toBeCloseTo(1211.96);
      
      // 边界情况
      expect(mathUtil.monthlyPayment(100000, 0, 12, 10)).toBeCloseTo(833.33); // 零利率
      expect(mathUtil.monthlyPayment(0, 0.05, 12, 10)).toBe(0); // 零本金
      
      // 字符串数字
      expect(mathUtil.monthlyPayment('100000', '0.05', '12', '10')).toBeCloseTo(1060.66);
      
      // 异常情况
      expect(mathUtil.monthlyPayment('abc', 0.05, 12, 10)).toBeNaN();
      expect(mathUtil.monthlyPayment(100000, 'abc', 12, 10)).toBeNaN();
      expect(mathUtil.monthlyPayment(100000, 0.05, 0, 10)).toBeNaN(); // 零复利频率
      expect(mathUtil.monthlyPayment(100000, 0.05, 12, 0)).toBeNaN(); // 零年数
    });
  });

  describe('几何计算测试', () => {
    
    test('圆面积', () => {
      // 正常情况
      expect(mathUtil.circleArea(1)).toBeCloseTo(3.141592653589793);
      expect(mathUtil.circleArea(2)).toBeCloseTo(12.566370614359172);
      expect(mathUtil.circleArea(0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.circleArea('2')).toBeCloseTo(12.566370614359172);
      
      // 异常情况
      expect(mathUtil.circleArea(-1)).toBeNaN(); // 负半径
      expect(mathUtil.circleArea('abc')).toBeNaN();
      expect(mathUtil.circleArea(null)).toBeNaN();
    });

    test('圆周长', () => {
      // 正常情况
      expect(mathUtil.circlePerimeter(1)).toBeCloseTo(6.283185307179586);
      expect(mathUtil.circlePerimeter(2)).toBeCloseTo(12.566370614359172);
      expect(mathUtil.circlePerimeter(0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.circlePerimeter('2')).toBeCloseTo(12.566370614359172);
      
      // 异常情况
      expect(mathUtil.circlePerimeter(-1)).toBeNaN(); // 负半径
      expect(mathUtil.circlePerimeter('abc')).toBeNaN();
      expect(mathUtil.circlePerimeter(null)).toBeNaN();
    });

    test('矩形面积', () => {
      // 正常情况
      expect(mathUtil.rectangleArea(3, 4)).toBe(12);
      expect(mathUtil.rectangleArea(2.5, 3.5)).toBe(8.75);
      expect(mathUtil.rectangleArea(0, 5)).toBe(0);
      expect(mathUtil.rectangleArea(5, 0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.rectangleArea('3', '4')).toBe(12);
      
      // 异常情况
      expect(mathUtil.rectangleArea(-1, 4)).toBeNaN(); // 负长度
      expect(mathUtil.rectangleArea(3, -4)).toBeNaN(); // 负宽度
      expect(mathUtil.rectangleArea('abc', 4)).toBeNaN();
      expect(mathUtil.rectangleArea(null, 4)).toBeNaN();
    });

    test('矩形周长', () => {
      // 正常情况
      expect(mathUtil.rectanglePerimeter(3, 4)).toBe(14);
      expect(mathUtil.rectanglePerimeter(2.5, 3.5)).toBe(12);
      expect(mathUtil.rectanglePerimeter(0, 5)).toBe(10);
      expect(mathUtil.rectanglePerimeter(5, 0)).toBe(10);
      
      // 字符串数字
      expect(mathUtil.rectanglePerimeter('3', '4')).toBe(14);
      
      // 异常情况
      expect(mathUtil.rectanglePerimeter(-1, 4)).toBeNaN(); // 负长度
      expect(mathUtil.rectanglePerimeter(3, -4)).toBeNaN(); // 负宽度
      expect(mathUtil.rectanglePerimeter('abc', 4)).toBeNaN();
      expect(mathUtil.rectanglePerimeter(null, 4)).toBeNaN();
    });

    test('三角形面积', () => {
      // 正常情况
      expect(mathUtil.triangleArea(3, 4)).toBe(6);
      expect(mathUtil.triangleArea(5, 2.4)).toBe(6);
      expect(mathUtil.triangleArea(0, 5)).toBe(0);
      expect(mathUtil.triangleArea(5, 0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.triangleArea('3', '4')).toBe(6);
      
      // 异常情况
      expect(mathUtil.triangleArea(-1, 4)).toBeNaN(); // 负底边
      expect(mathUtil.triangleArea(3, -4)).toBeNaN(); // 负高
      expect(mathUtil.triangleArea('abc', 4)).toBeNaN();
      expect(mathUtil.triangleArea(null, 4)).toBeNaN();
    });

    test('球体积', () => {
      // 正常情况
      expect(mathUtil.sphereVolume(1)).toBeCloseTo(4.1887902047863905);
      expect(mathUtil.sphereVolume(2)).toBeCloseTo(33.510321638291124);
      expect(mathUtil.sphereVolume(0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.sphereVolume('2')).toBeCloseTo(33.510321638291124);
      
      // 异常情况
      expect(mathUtil.sphereVolume(-1)).toBeNaN(); // 负半径
      expect(mathUtil.sphereVolume('abc')).toBeNaN();
      expect(mathUtil.sphereVolume(null)).toBeNaN();
    });

    test('圆柱体积', () => {
      // 正常情况
      expect(mathUtil.cylinderVolume(1, 2)).toBeCloseTo(6.283185307179586);
      expect(mathUtil.cylinderVolume(2, 3)).toBeCloseTo(37.69911184307752);
      expect(mathUtil.cylinderVolume(0, 5)).toBe(0);
      expect(mathUtil.cylinderVolume(5, 0)).toBe(0);
      
      // 字符串数字
      expect(mathUtil.cylinderVolume('2', '3')).toBeCloseTo(37.69911184307752);
      
      // 异常情况
      expect(mathUtil.cylinderVolume(-1, 2)).toBeNaN(); // 负半径
      expect(mathUtil.cylinderVolume(1, -2)).toBeNaN(); // 负高度
      expect(mathUtil.cylinderVolume('abc', 2)).toBeNaN();
      expect(mathUtil.cylinderVolume(null, 2)).toBeNaN();
    });
  });

  describe('数值处理测试', () => {
    
    test('数值验证', () => {
      // 有效数值
      expect(mathUtil.isValidNumber(123)).toBe(true);
      expect(mathUtil.isValidNumber(-123)).toBe(true);
      expect(mathUtil.isValidNumber(0)).toBe(true);
      expect(mathUtil.isValidNumber(123.45)).toBe(true);
      expect(mathUtil.isValidNumber('123')).toBe(true);
      expect(mathUtil.isValidNumber('123.45')).toBe(true);
      expect(mathUtil.isValidNumber('-123.45')).toBe(true);
      
      // 无效数值
      expect(mathUtil.isValidNumber('abc')).toBe(false);
      expect(mathUtil.isValidNumber('')).toBe(false);
      expect(mathUtil.isValidNumber(null)).toBe(false);
      expect(mathUtil.isValidNumber(undefined)).toBe(false);
      expect(mathUtil.isValidNumber(NaN)).toBe(false);
      expect(mathUtil.isValidNumber(Infinity)).toBe(false);
      expect(mathUtil.isValidNumber(-Infinity)).toBe(false);
      expect(mathUtil.isValidNumber({})).toBe(false);
      expect(mathUtil.isValidNumber([])).toBe(false);
    });

    test('数值转换', () => {
      // 正常转换
      expect(mathUtil.toNumber(123)).toBe(123);
      expect(mathUtil.toNumber('123')).toBe(123);
      expect(mathUtil.toNumber('123.45')).toBe(123.45);
      expect(mathUtil.toNumber('-123.45')).toBe(-123.45);
      expect(mathUtil.toNumber(0)).toBe(0);
      expect(mathUtil.toNumber('0')).toBe(0);
      
      // 无效转换
      expect(mathUtil.toNumber('abc')).toBeNaN();
      expect(mathUtil.toNumber('')).toBeNaN();
      expect(mathUtil.toNumber(null)).toBeNaN();
      expect(mathUtil.toNumber(undefined)).toBeNaN();
      expect(mathUtil.toNumber({})).toBeNaN();
      expect(mathUtil.toNumber([])).toBeNaN();
      
      // 特殊值
      expect(mathUtil.toNumber(Infinity)).toBe(Infinity);
      expect(mathUtil.toNumber(-Infinity)).toBe(-Infinity);
      expect(mathUtil.toNumber('Infinity')).toBe(Infinity);
      expect(mathUtil.toNumber('-Infinity')).toBe(-Infinity);
    });

    test('范围限制', () => {
      // 正常情况
      expect(mathUtil.clamp(5, 1, 10)).toBe(5);
      expect(mathUtil.clamp(0, 1, 10)).toBe(1); // 小于最小值
      expect(mathUtil.clamp(15, 1, 10)).toBe(10); // 大于最大值
      expect(mathUtil.clamp(1, 1, 10)).toBe(1); // 等于最小值
      expect(mathUtil.clamp(10, 1, 10)).toBe(10); // 等于最大值
      
      // 字符串数字
      expect(mathUtil.clamp('5', '1', '10')).toBe(5);
      expect(mathUtil.clamp('0', '1', '10')).toBe(1);
      
      // 异常情况
      expect(mathUtil.clamp('abc', 1, 10)).toBeNaN();
      expect(mathUtil.clamp(5, 'abc', 10)).toBeNaN();
      expect(mathUtil.clamp(5, 1, 'abc')).toBeNaN();
      expect(mathUtil.clamp(5, 10, 1)).toBeNaN(); // min > max
    });

    test('随机数生成', () => {
      // 范围内随机数
      for (let i = 0; i < 100; i++) {
        const random = mathUtil.randomBetween(1, 10);
        expect(random).toBeGreaterThanOrEqual(1);
        expect(random).toBeLessThanOrEqual(10);
        expect(Number.isInteger(random)).toBe(true);
      }
      
      // 浮点随机数
      for (let i = 0; i < 100; i++) {
        const random = mathUtil.randomFloat(1, 10);
        expect(random).toBeGreaterThanOrEqual(1);
        expect(random).toBeLessThan(10);
      }
      
      // 边界情况
      expect(mathUtil.randomBetween(5, 5)).toBe(5);
      expect(mathUtil.randomFloat(5, 5)).toBe(5);
      
      // 异常情况
      expect(mathUtil.randomBetween('abc', 10)).toBeNaN();
      expect(mathUtil.randomBetween(1, 'abc')).toBeNaN();
      expect(mathUtil.randomBetween(10, 1)).toBeNaN(); // min > max
    });
  });

  describe('边界值和异常处理测试', () => {
    
    test('极大数值处理', () => {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      expect(mathUtil.safeAdd(largeNumber, 1)).toBe(largeNumber + 1);
      expect(mathUtil.isValidNumber(largeNumber)).toBe(true);
      expect(mathUtil.toNumber(largeNumber.toString())).toBe(largeNumber);
    });

    test('极小数值处理', () => {
      const smallNumber = Number.MIN_VALUE;
      expect(mathUtil.safeMultiply(smallNumber, 2)).toBe(smallNumber * 2);
      expect(mathUtil.isValidNumber(smallNumber)).toBe(true);
      expect(mathUtil.toNumber(smallNumber.toString())).toBe(smallNumber);
    });

    test('精度问题处理', () => {
      // JavaScript浮点数精度问题
      expect(mathUtil.safeAdd(0.1, 0.2)).toBeCloseTo(0.3);
      expect(mathUtil.safeSubtract(0.3, 0.1)).toBeCloseTo(0.2);
      expect(mathUtil.safeMultiply(0.1, 0.2)).toBeCloseTo(0.02);
      expect(mathUtil.safeDivide(0.3, 0.1)).toBeCloseTo(3);
    });

    test('空值和null处理', () => {
      // 所有数学函数都应该能正确处理空值
      const mathFunctions = [
        () => mathUtil.safeAdd(null, 1),
        () => mathUtil.sum(null),
        () => mathUtil.average(null),
        () => mathUtil.compoundInterest(null, 0.05, 1, 10),
        () => mathUtil.circleArea(null),
        () => mathUtil.isValidNumber(null),
        () => mathUtil.toNumber(null)
      ];
      
      mathFunctions.forEach(fn => {
        expect(() => fn()).not.toThrow();
      });
    });
  });

  describe('性能测试', () => {
    
    test('大量数据计算性能', () => {
      const startTime = Date.now();
      
      // 计算1000个数的统计值
      const largeArray = Array.from({length: 1000}, (_, i) => i + 1);
      
      for (let i = 0; i < 100; i++) {
        mathUtil.sum(largeArray);
        mathUtil.average(largeArray);
        mathUtil.median(largeArray);
        mathUtil.standardDeviation(largeArray);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能测试：应该在合理时间内完成（比如1秒）
      expect(duration).toBeLessThan(1000);
    });

    test('复杂计算性能', () => {
      const startTime = Date.now();
      
      // 执行1000次复利计算
      for (let i = 0; i < 1000; i++) {
        mathUtil.compoundInterest(1000 + i, 0.05 + i * 0.0001, 12, 10);
        mathUtil.monthlyPayment(100000 + i * 100, 0.04 + i * 0.0001, 12, 20);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能测试：应该在合理时间内完成
      expect(duration).toBeLessThan(1000);
    });
  });
});