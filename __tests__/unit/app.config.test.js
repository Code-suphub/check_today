/**
 * app.json配置验证测试
 * 测试小程序全局配置文件的正确性
 */

const fs = require('fs');
const path = require('path');

describe('app.json配置验证测试', () => {
  let appConfig;
  
  beforeAll(() => {
    // 读取app.json配置文件
    try {
      const configPath = path.join(process.cwd(), 'app.json');
      const configContent = fs.readFileSync(configPath, 'utf8');
      appConfig = JSON.parse(configContent);
    } catch (error) {
      appConfig = null;
    }
  });
  
  test('app.json文件应该存在且格式正确', () => {
    expect(appConfig).not.toBeNull();
    expect(typeof appConfig).toBe('object');
  });
  
  test('应该包含必需的pages配置', () => {
    expect(appConfig).toHaveProperty('pages');
    expect(Array.isArray(appConfig.pages)).toBe(true);
    expect(appConfig.pages.length).toBeGreaterThan(0);
  });
  
  test('首页路径应该正确配置', () => {
    expect(appConfig.pages[0]).toBe('pages/index/index');
  });
  
  test('应该包含window配置', () => {
    expect(appConfig).toHaveProperty('window');
    expect(typeof appConfig.window).toBe('object');
  });
  
  test('window配置应该包含必要的属性', () => {
    const { window } = appConfig;
    
    // 导航栏标题
    expect(window).toHaveProperty('navigationBarTitleText');
    expect(typeof window.navigationBarTitleText).toBe('string');
    expect(window.navigationBarTitleText.length).toBeGreaterThan(0);
    
    // 导航栏背景色
    expect(window).toHaveProperty('navigationBarBackgroundColor');
    expect(typeof window.navigationBarBackgroundColor).toBe('string');
    expect(window.navigationBarBackgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    
    // 导航栏文字颜色
    expect(window).toHaveProperty('navigationBarTextStyle');
    expect(['black', 'white']).toContain(window.navigationBarTextStyle);
    
    // 背景色
    expect(window).toHaveProperty('backgroundColor');
    expect(typeof window.backgroundColor).toBe('string');
    expect(window.backgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
  
  test('应该包含tabBar配置', () => {
    expect(appConfig).toHaveProperty('tabBar');
    expect(typeof appConfig.tabBar).toBe('object');
  });
  
  test('tabBar配置应该正确', () => {
    const { tabBar } = appConfig;
    
    // 基本属性
    expect(tabBar).toHaveProperty('color');
    expect(tabBar).toHaveProperty('selectedColor');
    expect(tabBar).toHaveProperty('backgroundColor');
    expect(tabBar).toHaveProperty('list');
    
    // 颜色格式验证
    expect(tabBar.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(tabBar.selectedColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(tabBar.backgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    
    // tabBar列表
    expect(Array.isArray(tabBar.list)).toBe(true);
    expect(tabBar.list.length).toBeGreaterThanOrEqual(2);
    expect(tabBar.list.length).toBeLessThanOrEqual(5);
  });
  
  test('tabBar列表项应该包含必要属性', () => {
    const { tabBar } = appConfig;
    
    tabBar.list.forEach((item, index) => {
      expect(item).toHaveProperty('pagePath');
      expect(item).toHaveProperty('text');
      expect(item).toHaveProperty('iconPath');
      expect(item).toHaveProperty('selectedIconPath');
      
      // 验证页面路径存在于pages配置中
      expect(appConfig.pages).toContain(item.pagePath);
      
      // 验证文本不为空
      expect(typeof item.text).toBe('string');
      expect(item.text.length).toBeGreaterThan(0);
      
      // 验证图标路径格式
      expect(typeof item.iconPath).toBe('string');
      expect(typeof item.selectedIconPath).toBe('string');
    });
  });
  
  test('应该包含networkTimeout配置', () => {
    expect(appConfig).toHaveProperty('networkTimeout');
    expect(typeof appConfig.networkTimeout).toBe('object');
    
    const { networkTimeout } = appConfig;
    expect(networkTimeout).toHaveProperty('request');
    expect(typeof networkTimeout.request).toBe('number');
    expect(networkTimeout.request).toBeGreaterThan(0);
  });
  
  test('应该包含debug配置', () => {
    expect(appConfig).toHaveProperty('debug');
    expect(typeof appConfig.debug).toBe('boolean');
  });
  
  test('应该包含permission配置', () => {
    if (appConfig.permission) {
      expect(typeof appConfig.permission).toBe('object');
    }
  });
  
  test('页面路径格式应该正确', () => {
    appConfig.pages.forEach(page => {
      expect(typeof page).toBe('string');
      expect(page).toMatch(/^pages\/[\w-]+\/[\w-]+$/);
      expect(page).not.toMatch(/\.js$/);
    });
  });
  
  test('分包配置应该正确（如果存在）', () => {
    if (appConfig.subPackages) {
      expect(Array.isArray(appConfig.subPackages)).toBe(true);
      
      appConfig.subPackages.forEach(subPackage => {
        expect(subPackage).toHaveProperty('root');
        expect(subPackage).toHaveProperty('pages');
        expect(typeof subPackage.root).toBe('string');
        expect(Array.isArray(subPackage.pages)).toBe(true);
      });
    }
  });
  
  test('预加载规则应该正确（如果存在）', () => {
    if (appConfig.preloadRule) {
      expect(typeof appConfig.preloadRule).toBe('object');
      
      Object.keys(appConfig.preloadRule).forEach(key => {
        const rule = appConfig.preloadRule[key];
        expect(rule).toHaveProperty('network');
        expect(['all', 'wifi']).toContain(rule.network);
        
        if (rule.packages) {
          expect(Array.isArray(rule.packages)).toBe(true);
        }
      });
    }
  });
});