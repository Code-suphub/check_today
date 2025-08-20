/**
 * 健康指标计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('健康指标计算器页面加载');
    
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
        id: "health-calculator",
        name: "健康指标计算器",
        description: "计算BMI、基础代谢率、理想体重等健康指标",
        fields: [
          {
            name: "height",
            label: "身高",
            type: "number",
            required: true,
            placeholder: "请输入身高",
            min: 100,
            max: 250,
            unit: "cm"
          },
          {
            name: "weight",
            label: "体重",
            type: "number",
            required: true,
            placeholder: "请输入体重",
            min: 20,
            max: 300,
            unit: "kg"
          },
          {
            name: "age",
            label: "年龄",
            type: "number",
            required: true,
            placeholder: "请输入年龄",
            min: 1,
            max: 120,
            unit: "岁"
          },
          {
            name: "gender",
            label: "性别",
            type: "select",
            required: true,
            placeholder: "请选择性别",
            options: [
              { value: "male", label: "男性" },
              { value: "female", label: "女性" }
            ]
          },
          {
            name: "activityLevel",
            label: "活动水平",
            type: "select",
            required: false,
            placeholder: "请选择活动水平",
            options: [
              { value: "sedentary", label: "久坐少动" },
              { value: "light", label: "轻度活动" },
              { value: "moderate", label: "中度活动" },
              { value: "active", label: "重度活动" },
              { value: "very_active", label: "极重度活动" }
            ],
            default: "moderate"
          }
        ],
        defaultValues: {
          height: "",
          weight: "",
          age: "",
          gender: "male",
          activityLevel: "moderate"
        },
        help: "本工具计算多种健康指标，帮助您了解身体状况"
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
      const result = await this.calculateHealth(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculateHealth(formData) {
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
    console.log('健康指标计算器计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/health-calculator/index`,
      imageUrl: '/images/share/health-calculator.png'
    };
  }
});