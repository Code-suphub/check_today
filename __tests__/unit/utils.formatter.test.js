/**
 * 数据格式化工具测试
 * 测试覆盖：数字格式化、货币格式化、日期格式化、文本格式化
 */

const formatter = require('../../utils/formatter');

describe('数据格式化工具测试', () => {
  
  describe('数字格式化测试', () => {
    
    test('千分位格式化', () => {
      // 正常情况
      expect(formatter.formatThousands(1234)).toBe('1,234');
      expect(formatter.formatThousands(1234567)).toBe('1,234,567');
      expect(formatter.formatThousands(1234567890)).toBe('1,234,567,890');
      expect(formatter.formatThousands(123)).toBe('123'); // 小于千位
      expect(formatter.formatThousands(0)).toBe('0');
      
      // 小数
      expect(formatter.formatThousands(1234.56)).toBe('1,234.56');
      expect(formatter.formatThousands(1234567.89)).toBe('1,234,567.89');
      
      // 负数
      expect(formatter.formatThousands(-1234)).toBe('-1,234');
      expect(formatter.formatThousands(-1234567.89)).toBe('-1,234,567.89');
      
      // 字符串数字
      expect(formatter.formatThousands('1234567')).toBe('1,234,567');
      expect(formatter.formatThousands('1234.56')).toBe('1,234.56');
      
      // 异常情况
      expect(formatter.formatThousands('abc')).toBe('abc'); // 非数字字符串保持原样
      expect(formatter.formatThousands(null)).toBe('');
      expect(formatter.formatThousands(undefined)).toBe('');
    });

    test('小数位格式化', () => {
      // 正常情况
      expect(formatter.formatDecimals(123.456, 2)).toBe('123.46'); // 四舍五入
      expect(formatter.formatDecimals(123.454, 2)).toBe('123.45');
      expect(formatter.formatDecimals(123, 2)).toBe('123.00'); // 补零
      expect(formatter.formatDecimals(123.4, 2)).toBe('123.40');
      
      // 不同精度
      expect(formatter.formatDecimals(123.456789, 0)).toBe('123');
      expect(formatter.formatDecimals(123.456789, 1)).toBe('123.5');
      expect(formatter.formatDecimals(123.456789, 3)).toBe('123.457');
      expect(formatter.formatDecimals(123.456789, 4)).toBe('123.4568');
      
      // 负数
      expect(formatter.formatDecimals(-123.456, 2)).toBe('-123.46');
      
      // 字符串数字
      expect(formatter.formatDecimals('123.456', 2)).toBe('123.46');
      
      // 异常情况
      expect(formatter.formatDecimals('abc', 2)).toBe('abc');
      expect(formatter.formatDecimals(null, 2)).toBe('');
      expect(formatter.formatDecimals(undefined, 2)).toBe('');
      expect(formatter.formatDecimals(123.456, -1)).toBe('123.456'); // 无效精度
    });

    test('百分比格式化', () => {
      // 正常情况
      expect(formatter.formatPercentage(0.1234)).toBe('12.34%');
      expect(formatter.formatPercentage(0.1)).toBe('10.00%');
      expect(formatter.formatPercentage(1)).toBe('100.00%');
      expect(formatter.formatPercentage(0)).toBe('0.00%');
      
      // 自定义精度
      expect(formatter.formatPercentage(0.1234, 1)).toBe('12.3%');
      expect(formatter.formatPercentage(0.1234, 0)).toBe('12%');
      expect(formatter.formatPercentage(0.1234, 3)).toBe('12.340%');
      
      // 大于100%
      expect(formatter.formatPercentage(1.5)).toBe('150.00%');
      expect(formatter.formatPercentage(2.5678, 1)).toBe('256.8%');
      
      // 负数
      expect(formatter.formatPercentage(-0.1234)).toBe('-12.34%');
      
      // 字符串数字
      expect(formatter.formatPercentage('0.1234')).toBe('12.34%');
      
      // 异常情况
      expect(formatter.formatPercentage('abc')).toBe('abc');
      expect(formatter.formatPercentage(null)).toBe('');
      expect(formatter.formatPercentage(undefined)).toBe('');
    });

    test('科学计数法格式化', () => {
      // 大数
      expect(formatter.formatScientific(1234567890)).toBe('1.23e+9');
      expect(formatter.formatScientific(123456789012345)).toBe('1.23e+14');
      
      // 小数
      expect(formatter.formatScientific(0.000123)).toBe('1.23e-4');
      expect(formatter.formatScientific(0.00000123)).toBe('1.23e-6');
      
      // 正常范围数字
      expect(formatter.formatScientific(123.45)).toBe('1.23e+2');
      expect(formatter.formatScientific(1.23)).toBe('1.23e+0');
      
      // 自定义精度
      expect(formatter.formatScientific(1234567890, 4)).toBe('1.2346e+9');
      expect(formatter.formatScientific(1234567890, 1)).toBe('1.2e+9');
      
      // 异常情况
      expect(formatter.formatScientific('abc')).toBe('abc');
      expect(formatter.formatScientific(null)).toBe('');
      expect(formatter.formatScientific(undefined)).toBe('');
    });
  });

  describe('货币格式化测试', () => {
    
    test('人民币格式化', () => {
      // 正常情况
      expect(formatter.formatCurrency(1234.56, 'CNY')).toBe('¥1,234.56');
      expect(formatter.formatCurrency(1234567.89, 'CNY')).toBe('¥1,234,567.89');
      expect(formatter.formatCurrency(0, 'CNY')).toBe('¥0.00');
      
      // 负数
      expect(formatter.formatCurrency(-1234.56, 'CNY')).toBe('-¥1,234.56');
      
      // 整数
      expect(formatter.formatCurrency(1234, 'CNY')).toBe('¥1,234.00');
      
      // 字符串数字
      expect(formatter.formatCurrency('1234.56', 'CNY')).toBe('¥1,234.56');
      
      // 大额
      expect(formatter.formatCurrency(1234567890.12, 'CNY')).toBe('¥1,234,567,890.12');
    });

    test('美元格式化', () => {
      // 正常情况
      expect(formatter.formatCurrency(1234.56, 'USD')).toBe('$1,234.56');
      expect(formatter.formatCurrency(1234567.89, 'USD')).toBe('$1,234,567.89');
      expect(formatter.formatCurrency(0, 'USD')).toBe('$0.00');
      
      // 负数
      expect(formatter.formatCurrency(-1234.56, 'USD')).toBe('-$1,234.56');
    });

    test('欧元格式化', () => {
      // 正常情况
      expect(formatter.formatCurrency(1234.56, 'EUR')).toBe('€1,234.56');
      expect(formatter.formatCurrency(1234567.89, 'EUR')).toBe('€1,234,567.89');
    });

    test('日元格式化', () => {
      // 日元通常没有小数位
      expect(formatter.formatCurrency(1234, 'JPY')).toBe('¥1,234');
      expect(formatter.formatCurrency(1234.56, 'JPY')).toBe('¥1,235'); // 四舍五入到整数
    });

    test('汇率转换', () => {
      // 人民币转美元（假设汇率7.2）
      expect(formatter.convertCurrency(720, 'CNY', 'USD', 7.2)).toBe('$100.00');
      expect(formatter.convertCurrency(1440, 'CNY', 'USD', 7.2)).toBe('$200.00');
      
      // 美元转人民币
      expect(formatter.convertCurrency(100, 'USD', 'CNY', 7.2)).toBe('¥720.00');
      
      // 相同货币
      expect(formatter.convertCurrency(100, 'USD', 'USD', 1)).toBe('$100.00');
      
      // 异常情况
      expect(formatter.convertCurrency('abc', 'CNY', 'USD', 7.2)).toBe('Invalid amount');
      expect(formatter.convertCurrency(100, 'CNY', 'USD', 'abc')).toBe('Invalid rate');
      expect(formatter.convertCurrency(100, 'CNY', 'USD', 0)).toBe('Invalid rate');
      expect(formatter.convertCurrency(null, 'CNY', 'USD', 7.2)).toBe('Invalid amount');
    });

    test('货币符号获取', () => {
      expect(formatter.getCurrencySymbol('CNY')).toBe('¥');
      expect(formatter.getCurrencySymbol('USD')).toBe('$');
      expect(formatter.getCurrencySymbol('EUR')).toBe('€');
      expect(formatter.getCurrencySymbol('JPY')).toBe('¥');
      expect(formatter.getCurrencySymbol('GBP')).toBe('£');
      
      // 未知货币
      expect(formatter.getCurrencySymbol('UNKNOWN')).toBe('');
      expect(formatter.getCurrencySymbol('')).toBe('');
      expect(formatter.getCurrencySymbol(null)).toBe('');
    });

    test('异常情况处理', () => {
      expect(formatter.formatCurrency('abc', 'CNY')).toBe('Invalid amount');
      expect(formatter.formatCurrency(null, 'CNY')).toBe('Invalid amount');
      expect(formatter.formatCurrency(undefined, 'CNY')).toBe('Invalid amount');
      expect(formatter.formatCurrency(1234.56, 'UNKNOWN')).toBe('1,234.56'); // 未知货币不显示符号
      expect(formatter.formatCurrency(1234.56, null)).toBe('1,234.56');
    });
  });

  describe('日期格式化测试', () => {
    
    test('标准日期格式化', () => {
      const date = new Date('2024-01-15T10:30:45');
      
      // 不同格式
      expect(formatter.formatDate(date, 'YYYY-MM-DD')).toBe('2024-01-15');
      expect(formatter.formatDate(date, 'YYYY/MM/DD')).toBe('2024/01/15');
      expect(formatter.formatDate(date, 'DD/MM/YYYY')).toBe('15/01/2024');
      expect(formatter.formatDate(date, 'MM-DD-YYYY')).toBe('01-15-2024');
      
      // 包含时间
      expect(formatter.formatDate(date, 'YYYY-MM-DD HH:mm:ss')).toBe('2024-01-15 10:30:45');
      expect(formatter.formatDate(date, 'YYYY-MM-DD HH:mm')).toBe('2024-01-15 10:30');
      expect(formatter.formatDate(date, 'HH:mm:ss')).toBe('10:30:45');
      
      // 中文格式
      expect(formatter.formatDate(date, 'YYYY年MM月DD日')).toBe('2024年01月15日');
      expect(formatter.formatDate(date, 'YYYY年MM月DD日 HH:mm')).toBe('2024年01月15日 10:30');
    });

    test('字符串日期格式化', () => {
      // ISO字符串
      expect(formatter.formatDate('2024-01-15T10:30:45', 'YYYY-MM-DD')).toBe('2024-01-15');
      expect(formatter.formatDate('2024-01-15', 'YYYY-MM-DD')).toBe('2024-01-15');
      
      // 其他格式字符串
      expect(formatter.formatDate('2024/01/15', 'YYYY-MM-DD')).toBe('2024-01-15');
      expect(formatter.formatDate('01/15/2024', 'YYYY-MM-DD')).toBe('2024-01-15');
    });

    test('时间戳格式化', () => {
      const timestamp = new Date('2024-01-15T10:30:45').getTime();
      
      expect(formatter.formatDate(timestamp, 'YYYY-MM-DD')).toBe('2024-01-15');
      expect(formatter.formatDate(timestamp, 'YYYY-MM-DD HH:mm:ss')).toBe('2024-01-15 10:30:45');
    });

    test('相对时间格式化', () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      expect(formatter.formatRelativeTime(now)).toBe('刚刚');
      expect(formatter.formatRelativeTime(oneHourAgo)).toBe('1小时前');
      expect(formatter.formatRelativeTime(oneDayAgo)).toBe('1天前');
      expect(formatter.formatRelativeTime(oneWeekAgo)).toBe('1周前');
      
      // 未来时间
      const oneHourLater = new Date(now.getTime() + 61 * 60 * 1000); // 61分钟确保超过1小时
      expect(formatter.formatRelativeTime(oneHourLater)).toBe('1小时后');
    });

    test('时区处理', () => {
      const date = new Date('2024-01-15T10:30:45Z'); // UTC时间
      
      // 默认本地时区
      expect(formatter.formatDate(date, 'YYYY-MM-DD HH:mm:ss')).toMatch(/2024-01-15 \d{2}:\d{2}:\d{2}/);
      
      // 指定时区（如果支持）
      expect(formatter.formatDate(date, 'YYYY-MM-DD HH:mm:ss', 'UTC')).toBe('2024-01-15 10:30:45');
    });

    test('异常情况处理', () => {
      expect(formatter.formatDate('invalid-date', 'YYYY-MM-DD')).toBe('Invalid Date');
      expect(formatter.formatDate(null, 'YYYY-MM-DD')).toBe('Invalid Date');
      expect(formatter.formatDate(undefined, 'YYYY-MM-DD')).toBe('Invalid Date');
      expect(formatter.formatDate(new Date(), '')).toBe('Invalid Format');
      expect(formatter.formatDate(new Date(), null)).toBe('Invalid Format');
    });

    test('边界日期处理', () => {
      // 闰年
      const leapYear = new Date('2024-02-29');
      expect(formatter.formatDate(leapYear, 'YYYY-MM-DD')).toBe('2024-02-29');
      
      // 年初年末
      const yearStart = new Date('2024-01-01');
      const yearEnd = new Date('2024-12-31');
      expect(formatter.formatDate(yearStart, 'YYYY-MM-DD')).toBe('2024-01-01');
      expect(formatter.formatDate(yearEnd, 'YYYY-MM-DD')).toBe('2024-12-31');
      
      // 月初月末
      const monthStart = new Date('2024-01-01');
      const monthEnd = new Date('2024-01-31');
      expect(formatter.formatDate(monthStart, 'DD')).toBe('01');
      expect(formatter.formatDate(monthEnd, 'DD')).toBe('31');
    });
  });

  describe('文本格式化测试', () => {
    
    test('文本截断', () => {
      const longText = '这是一段很长的文本内容，用于测试文本截断功能';
      
      // 正常截断
      expect(formatter.truncateText(longText, 10)).toBe('这是一段很长的文本内...');
      expect(formatter.truncateText(longText, 5)).toBe('这是一段很...');
      expect(formatter.truncateText(longText, 25)).toBe(longText); // 不需要截断
      
      // 自定义省略符
      expect(formatter.truncateText(longText, 10, '…')).toBe('这是一段很长的文本内…');
      expect(formatter.truncateText(longText, 10, '[更多]')).toBe('这是一段很长的文本内[更多]');
      
      // 英文文本
      const englishText = 'This is a long English text for testing truncation';
      expect(formatter.truncateText(englishText, 20)).toBe('This is a long Engli...');
      
      // 边界情况
      expect(formatter.truncateText('短文本', 10)).toBe('短文本');
      expect(formatter.truncateText('', 10)).toBe('');
      expect(formatter.truncateText(longText, 0)).toBe('...');
      expect(formatter.truncateText(longText, -1)).toBe(longText); // 无效长度
      
      // 异常情况
      expect(formatter.truncateText(null, 10)).toBe('');
      expect(formatter.truncateText(undefined, 10)).toBe('');
      expect(formatter.truncateText(123, 10)).toBe('123'); // 数字转字符串
    });

    test('文本高亮', () => {
      const text = '这是一段包含关键词的测试文本';
      
      // 单个关键词
      expect(formatter.highlightText(text, '关键词')).toBe('这是一段包含<mark>关键词</mark>的测试文本');
      expect(formatter.highlightText(text, '测试')).toBe('这是一段包含关键词的<mark>测试</mark>文本');
      
      // 多个关键词
      expect(formatter.highlightText(text, ['关键词', '测试'])).toBe('这是一段包含<mark>关键词</mark>的<mark>测试</mark>文本');
      
      // 自定义标签
      expect(formatter.highlightText(text, '关键词', '<span class="highlight">$1</span>')).toBe('这是一段包含<span class="highlight">关键词</span>的测试文本');
      
      // 英文文本
      const englishText = 'This is a test text with keywords';
      expect(formatter.highlightText(englishText, 'test')).toBe('This is a <mark>test</mark> text with keywords');
      expect(formatter.highlightText(englishText, 'test', '<strong>$1</strong>')).toBe('This is a <strong>test</strong> text with keywords');
      
      // 大小写不敏感
      expect(formatter.highlightText(englishText, 'TEST')).toBe('This is a <mark>test</mark> text with keywords');
      expect(formatter.highlightText(englishText, 'Test')).toBe('This is a <mark>test</mark> text with keywords');
      
      // 不存在的关键词
      expect(formatter.highlightText(text, '不存在')).toBe(text);
      
      // 异常情况
      expect(formatter.highlightText(null, '关键词')).toBe('');
      expect(formatter.highlightText(text, null)).toBe(text);
      expect(formatter.highlightText(text, '')).toBe(text);
      expect(formatter.highlightText('', '关键词')).toBe('');
    });

    test('敏感信息脱敏', () => {
      // 手机号脱敏
      expect(formatter.maskSensitive('13812345678', 'phone')).toBe('138****5678');
      expect(formatter.maskSensitive('15987654321', 'phone')).toBe('159****4321');
      
      // 身份证脱敏
      expect(formatter.maskSensitive('110101199001011234', 'idcard')).toBe('110101********1234');
      expect(formatter.maskSensitive('11010119900101123X', 'idcard')).toBe('110101********123X');
      
      // 邮箱脱敏
      expect(formatter.maskSensitive('test@example.com', 'email')).toBe('t***@example.com');
      expect(formatter.maskSensitive('longname@domain.org', 'email')).toBe('l*******@domain.org');
      
      // 银行卡脱敏
      expect(formatter.maskSensitive('6222021234567890', 'bankcard')).toBe('6222 **** **** 7890');
      expect(formatter.maskSensitive('4111111111111111', 'bankcard')).toBe('4111 **** **** 1111');
      
      // 姓名脱敏
      expect(formatter.maskSensitive('张三', 'name')).toBe('张*');
      expect(formatter.maskSensitive('李小明', 'name')).toBe('李**');
      expect(formatter.maskSensitive('欧阳修', 'name')).toBe('欧**');
      
      // 地址脱敏
      expect(formatter.maskSensitive('北京市朝阳区某某街道123号', 'address')).toBe('北京市朝阳区****');
      
      // 自定义脱敏
      expect(formatter.maskSensitive('1234567890', 'custom', 3, 3)).toBe('123****890');
      expect(formatter.maskSensitive('abcdefghij', 'custom', 2, 2)).toBe('ab******ij');
      
      // 异常情况
      expect(formatter.maskSensitive('', 'phone')).toBe('');
      expect(formatter.maskSensitive(null, 'phone')).toBe('');
      expect(formatter.maskSensitive('13812345678', 'unknown')).toBe('13812345678'); // 未知类型不脱敏
      expect(formatter.maskSensitive('123', 'phone')).toBe('123'); // 长度不够不脱敏
    });

    test('首字母大写', () => {
      // 英文
      expect(formatter.capitalize('hello world')).toBe('Hello world');
      expect(formatter.capitalize('HELLO WORLD')).toBe('Hello world');
      expect(formatter.capitalize('hELLO wORLD')).toBe('Hello world');
      
      // 每个单词首字母大写
      expect(formatter.capitalizeWords('hello world')).toBe('Hello World');
      expect(formatter.capitalizeWords('hello beautiful world')).toBe('Hello Beautiful World');
      expect(formatter.capitalizeWords('HELLO WORLD')).toBe('Hello World');
      
      // 中文（不变）
      expect(formatter.capitalize('你好世界')).toBe('你好世界');
      expect(formatter.capitalizeWords('你好 世界')).toBe('你好 世界');
      
      // 混合
      expect(formatter.capitalizeWords('hello 世界 world')).toBe('Hello 世界 World');
      
      // 边界情况
      expect(formatter.capitalize('')).toBe('');
      expect(formatter.capitalize('a')).toBe('A');
      expect(formatter.capitalizeWords('a b c')).toBe('A B C');
      
      // 异常情况
      expect(formatter.capitalize(null)).toBe('');
      expect(formatter.capitalize(undefined)).toBe('');
      expect(formatter.capitalize(123)).toBe('123');
    });

    test('移除HTML标签', () => {
      // 基本HTML标签
      expect(formatter.stripHtml('<p>Hello World</p>')).toBe('Hello World');
      expect(formatter.stripHtml('<div><span>Test</span></div>')).toBe('Test');
      expect(formatter.stripHtml('<h1>Title</h1><p>Content</p>')).toBe('TitleContent');
      
      // 带属性的标签
      expect(formatter.stripHtml('<a href="http://example.com">Link</a>')).toBe('Link');
      expect(formatter.stripHtml('<img src="image.jpg" alt="Image" />')).toBe('');
      expect(formatter.stripHtml('<div class="container" id="main">Content</div>')).toBe('Content');
      
      // 自闭合标签
      expect(formatter.stripHtml('Text<br/>More text')).toBe('TextMore text');
      expect(formatter.stripHtml('Line1<hr>Line2')).toBe('Line1Line2');
      
      // 嵌套标签
      expect(formatter.stripHtml('<div><p><strong>Bold</strong> text</p></div>')).toBe('Bold text');
      
      // 保留空格选项
      expect(formatter.stripHtml('<p>Para 1</p><p>Para 2</p>', true)).toBe('Para 1 Para 2');
      expect(formatter.stripHtml('<div>Block 1</div><div>Block 2</div>', true)).toBe('Block 1 Block 2');
      
      // 无HTML标签
      expect(formatter.stripHtml('Plain text')).toBe('Plain text');
      expect(formatter.stripHtml('Text with < and > symbols')).toBe('Text with < and > symbols');
      
      // 异常情况
      expect(formatter.stripHtml('')).toBe('');
      expect(formatter.stripHtml(null)).toBe('');
      expect(formatter.stripHtml(undefined)).toBe('');
      expect(formatter.stripHtml('<>')).toBe('<>'); // 无效标签
    });
  });

  describe('边界值和异常处理测试', () => {
    
    test('极大数值处理', () => {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      expect(formatter.formatThousands(largeNumber)).toMatch(/[\d,]+/);
      expect(formatter.formatCurrency(largeNumber, 'CNY')).toMatch(/¥[\d,]+(\.\d{2})?/);
    });

    test('极小数值处理', () => {
      const smallNumber = Number.MIN_VALUE;
      expect(formatter.formatDecimals(smallNumber, 10)).toMatch(/0\.\d+/);
      expect(formatter.formatPercentage(smallNumber, 10)).toMatch(/0\.\d+%/);
    });

    test('特殊字符处理', () => {
      const specialText = '特殊字符：!@#$%^&*()_+-=[]{}|;:,.<>?';
      expect(formatter.truncateText(specialText, 10)).toBe('特殊字符：!@#$%...');
      expect(formatter.highlightText(specialText, '特殊')).toBe('<mark>特殊</mark>字符：!@#$%^&*()_+-=[]{}|;:,.<>?');
    });

    test('Unicode字符处理', () => {
      const unicodeText = '🎉😊👍🌟💯';
      expect(formatter.truncateText(unicodeText, 3)).toBe('🎉😊👍...');
      expect(formatter.highlightText(unicodeText, '😊')).toBe('🎉<mark>😊</mark>👍🌟💯');
    });

    test('空值和null处理', () => {
      // 所有格式化函数都应该能正确处理空值
      const formatFunctions = [
        () => formatter.formatThousands(null),
        () => formatter.formatDecimals(null, 2),
        () => formatter.formatPercentage(null),
        () => formatter.formatCurrency(null, 'CNY'),
        () => formatter.formatDate(null, 'YYYY-MM-DD'),
        () => formatter.truncateText(null, 10),
        () => formatter.highlightText(null, 'test'),
        () => formatter.maskSensitive(null, 'phone')
      ];
      
      formatFunctions.forEach(fn => {
        expect(() => fn()).not.toThrow();
      });
    });
  });

  describe('性能测试', () => {
    
    test('大量数据格式化性能', () => {
      const startTime = Date.now();
      
      // 格式化1000个数字
      for (let i = 0; i < 1000; i++) {
        formatter.formatThousands(Math.random() * 1000000);
        formatter.formatCurrency(Math.random() * 1000000, 'CNY');
        formatter.formatPercentage(Math.random());
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能测试：应该在合理时间内完成（比如1秒）
      expect(duration).toBeLessThan(1000);
    });

    test('长文本处理性能', () => {
      const longText = 'a'.repeat(10000);
      const startTime = Date.now();
      
      // 处理100次长文本
      for (let i = 0; i < 100; i++) {
        formatter.truncateText(longText, 100);
        formatter.highlightText(longText, 'a');
        formatter.stripHtml(`<p>${longText}</p>`);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能测试：应该在合理时间内完成
      expect(duration).toBeLessThan(1000);
    });
  });
});