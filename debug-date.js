const dateUtil = require('./utils/date-util');

const baseDate = new Date('2024-02-29'); // 闰年
console.log('Base date:', baseDate);
console.log('Add 1 year:', dateUtil.addYears(baseDate, 1));
console.log('Expected:', new Date(2025, 1, 28));

// Check what day of month we get
const result = dateUtil.addYears(baseDate, 1);
console.log('Result month:', result.getMonth());
console.log('Result date:', result.getDate());
console.log('Expected month:', 1);
console.log('Expected date:', 28);