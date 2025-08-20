/**
 * 碳足迹计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('碳足迹计算器页面加载');
    
    try {
      await this.loadConfig();
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadConfig() {
    try {
      const config = {
        id: "carbon-footprint-calculator",
        name: "碳足迹计算器",
        description: "计算个人或企业的碳排放量",
        fields: [
          // TODO: 根据具体计算器添加字段配置
        ],
        defaultValues: {
          // TODO: 添加默认值
        },
        help: "计算个人或企业的碳排放量"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算:', formData);
      const result = await this.calculateCarbonFootprint(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculateCarbonFootprint(formData) {
    // TODO: 实现具体的计算逻辑
    return {
      main: { label: "计算结果", value: "0", unit: "" },
      details: [],
      explanation: "计算完成",
      tips: []
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('碳足迹计算器计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/carbon-footprint-calculator/index`,
      imageUrl: '/images/share/carbon-footprint-calculator.png'
    };
  }
});