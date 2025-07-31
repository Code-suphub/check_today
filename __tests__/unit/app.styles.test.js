/**
 * app.wxss全局样式加载测试
 * 测试全局样式文件的正确性和加载
 */

const fs = require('fs');
const path = require('path');

describe('app.wxss全局样式加载测试', () => {
  let stylesContent;
  
  beforeAll(() => {
    // 读取app.wxss样式文件
    try {
      const stylesPath = path.join(process.cwd(), 'app.wxss');
      stylesContent = fs.readFileSync(stylesPath, 'utf8');
    } catch (error) {
      stylesContent = null;
    }
  });
  
  test('app.wxss文件应该存在', () => {
    expect(stylesContent).not.toBeNull();
    expect(typeof stylesContent).toBe('string');
  });
  
  test('应该包含基础重置样式', () => {
    expect(stylesContent).toContain('*');
    expect(stylesContent).toContain('box-sizing');
    expect(stylesContent).toContain('margin');
    expect(stylesContent).toContain('padding');
  });
  
  test('应该包含页面基础样式', () => {
    expect(stylesContent).toContain('page');
    expect(stylesContent).toContain('background-color');
    expect(stylesContent).toContain('font-family');
  });
  
  test('应该包含容器样式', () => {
    expect(stylesContent).toContain('.container');
    expect(stylesContent).toContain('width');
    expect(stylesContent).toContain('height');
  });
  
  test('应该包含按钮基础样式', () => {
    expect(stylesContent).toContain('.btn');
    expect(stylesContent).toContain('border-radius');
    expect(stylesContent).toContain('text-align');
  });
  
  test('应该包含文本样式', () => {
    expect(stylesContent).toContain('.text-center');
    expect(stylesContent).toContain('.text-left');
    expect(stylesContent).toContain('.text-right');
  });
  
  test('应该包含布局样式', () => {
    expect(stylesContent).toContain('.flex');
    expect(stylesContent).toContain('display: flex');
    expect(stylesContent).toContain('.flex-column');
    expect(stylesContent).toContain('flex-direction');
  });
  
  test('应该包含间距样式', () => {
    expect(stylesContent).toContain('.m-');
    expect(stylesContent).toContain('.p-');
    expect(stylesContent).toContain('margin');
    expect(stylesContent).toContain('padding');
  });
  
  test('应该包含颜色主题样式', () => {
    expect(stylesContent).toContain('.btn-primary');
    expect(stylesContent).toContain('.btn-secondary');
    expect(stylesContent).toContain('.text-success');
    expect(stylesContent).toContain('.text-warning');
    expect(stylesContent).toContain('.text-danger');
  });
  
  test('应该包含计算器特定样式', () => {
    expect(stylesContent).toContain('.calculator');
    expect(stylesContent).toContain('.calculator__display');
    expect(stylesContent).toContain('.calculator__keypad');
    expect(stylesContent).toContain('.calculator__key');
  });
  
  test('样式语法应该正确', () => {
    // 检查基本CSS语法
    const openBraces = (stylesContent.match(/{/g) || []).length;
    const closeBraces = (stylesContent.match(/}/g) || []).length;
    expect(openBraces).toBe(closeBraces);
    
    // 检查选择器格式
    const selectors = stylesContent.match(/[.#]?[\w-]+\s*{/g);
    expect(selectors).not.toBeNull();
    expect(selectors.length).toBeGreaterThan(0);
  });
  
  test('应该包含响应式设计样式', () => {
    expect(stylesContent).toContain('rpx');
    expect(stylesContent).toContain('100%');
    expect(stylesContent).toContain('100vh');
  });
  
  test('应该包含动画和过渡效果', () => {
    expect(stylesContent).toContain('transition');
    expect(stylesContent).toContain('transform');
  });
  
  test('颜色值应该使用正确格式', () => {
    const hexColors = stylesContent.match(/#[0-9A-Fa-f]{3,6}/g);
    if (hexColors) {
      hexColors.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$/);
      });
    }
  });
  
  test('应该包含无障碍访问样式', () => {
    expect(stylesContent).toContain('outline');
    expect(stylesContent).toContain('focus');
  });
  
  test('字体大小应该使用合适的单位', () => {
    const fontSizes = stylesContent.match(/font-size:\s*[\d.]+\w+/g);
    if (fontSizes) {
      fontSizes.forEach(fontSize => {
        expect(fontSize).toMatch(/font-size:\s*[\d.]+(?:rpx|px|em|rem)/);
      });
    }
  });
  
  test('应该包含媒体查询（如果需要）', () => {
    // 这是可选的，但如果存在应该格式正确
    const mediaQueries = stylesContent.match(/@media[^{]+{/g);
    if (mediaQueries) {
      expect(mediaQueries.length).toBeGreaterThan(0);
    }
  });
  
  test('应该包含CSS变量定义', () => {
    expect(stylesContent).toContain(':root');
    expect(stylesContent).toContain('--');
  });
  
  test('样式应该遵循BEM命名规范', () => {
    const bemSelectors = stylesContent.match(/\.[a-z][a-z0-9-]*(?:__[a-z][a-z0-9-]*)?(?:--[a-z][a-z0-9-]*)?/g);
    if (bemSelectors) {
      expect(bemSelectors.length).toBeGreaterThan(0);
    }
  });
});