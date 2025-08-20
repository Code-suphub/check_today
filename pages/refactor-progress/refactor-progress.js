/**
 * 重构进度页面
 * 显示计算器拆分的整体进度和详细状态
 */

const refactorTracker = require('../../calculators/shared/services/refactor-tracker');

Page({
  data: {
    loading: true,
    progressReport: null,
    selectedCategory: 'all',
    selectedStatus: 'all',
    calculators: [],
    filteredCalculators: [],
    
    // 状态选项
    statusOptions: [
      { value: 'all', label: '全部状态' },
      { value: 'pending', label: '待开始' },
      { value: 'in-progress', label: '进行中' },
      { value: 'completed', label: '已完成' },
      { value: 'tested', label: '已测试' }
    ],
    
    // 类别选项
    categoryOptions: [
      { value: 'all', label: '全部类别' },
      { value: 'tax', label: '税务计算' },
      { value: 'insurance', label: '社保医保' },
      { value: 'finance', label: '金融理财' },
      { value: 'lifestyle', label: '生活实用' },
      { value: 'mathematics', label: '数学工具' },
      { value: 'medical', label: '医疗健康' }
    ]
  },

  onLoad() {
    console.log('重构进度页面加载');
    this.loadProgressData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadProgressData();
  },

  /**
   * 加载进度数据
   */
  loadProgressData() {
    this.setData({ loading: true });
    
    try {
      // 获取进度报告
      const progressReport = refactorTracker.generateProgressReport();
      
      // 获取所有计算器状态
      const calculators = refactorTracker.getAllCalculatorStatus();
      
      this.setData({
        progressReport,
        calculators,
        filteredCalculators: calculators
      });
      
      this.filterCalculators();
      
    } catch (error) {
      console.error('加载进度数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 类别选择变化
   */
  onCategoryChange(e) {
    const selectedCategory = this.data.categoryOptions[e.detail.value].value;
    this.setData({ selectedCategory });
    this.filterCalculators();
  },

  /**
   * 状态选择变化
   */
  onStatusChange(e) {
    const selectedStatus = this.data.statusOptions[e.detail.value].value;
    this.setData({ selectedStatus });
    this.filterCalculators();
  },

  /**
   * 筛选计算器
   */
  filterCalculators() {
    const { calculators, selectedCategory, selectedStatus } = this.data;
    
    let filtered = calculators;
    
    // 按类别筛选
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(calc => calc.category === selectedCategory);
    }
    
    // 按状态筛选
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(calc => calc.refactorStatus === selectedStatus);
    }
    
    this.setData({ filteredCalculators: filtered });
  },

  /**
   * 查看计算器详情
   */
  viewCalculatorDetail(e) {
    const { calculatorId } = e.currentTarget.dataset;
    const calculator = this.data.calculators.find(calc => calc.id === calculatorId);
    
    if (!calculator) return;
    
    wx.showModal({
      title: calculator.name,
      content: this.formatCalculatorDetail(calculator),
      showCancel: false,
      confirmText: '确定'
    });
  },

  /**
   * 格式化计算器详情
   */
  formatCalculatorDetail(calculator) {
    const statusMap = {
      'pending': '待开始',
      'in-progress': '进行中',
      'completed': '已完成',
      'tested': '已测试'
    };
    
    const testStatusMap = {
      'not-tested': '未测试',
      'testing': '测试中',
      'passed': '测试通过',
      'failed': '测试失败'
    };
    
    let detail = `类别: ${this.getCategoryName(calculator.category)}\n`;
    detail += `拆分状态: ${statusMap[calculator.refactorStatus] || calculator.refactorStatus}\n`;
    detail += `测试状态: ${testStatusMap[calculator.testStatus] || calculator.testStatus}\n`;
    
    if (calculator.createdAt) {
      detail += `创建时间: ${new Date(calculator.createdAt).toLocaleString()}\n`;
    }
    
    if (calculator.updatedAt) {
      detail += `更新时间: ${new Date(calculator.updatedAt).toLocaleString()}\n`;
    }
    
    if (calculator.notes) {
      detail += `备注: ${calculator.notes}\n`;
    }
    
    if (calculator.issues && calculator.issues.length > 0) {
      detail += `\n问题记录:\n`;
      calculator.issues.forEach((issue, index) => {
        detail += `${index + 1}. ${issue.description} ${issue.resolved ? '(已解决)' : '(未解决)'}\n`;
      });
    }
    
    return detail;
  },

  /**
   * 获取类别名称
   */
  getCategoryName(categoryId) {
    const names = {
      tax: '税务计算',
      insurance: '社保医保',
      finance: '金融理财',
      lifestyle: '生活实用',
      mathematics: '数学工具',
      medical: '医疗健康'
    };
    return names[categoryId] || categoryId;
  },

  /**
   * 获取状态颜色
   */
  getStatusColor(status) {
    const colors = {
      'pending': '#999',
      'in-progress': '#f39c12',
      'completed': '#27ae60',
      'tested': '#3498db'
    };
    return colors[status] || '#999';
  },

  /**
   * 更新计算器状态
   */
  updateCalculatorStatus(e) {
    const { calculatorId } = e.currentTarget.dataset;
    const calculator = this.data.calculators.find(calc => calc.id === calculatorId);
    
    if (!calculator) return;
    
    const statusOptions = ['pending', 'in-progress', 'completed', 'tested'];
    const statusLabels = ['待开始', '进行中', '已完成', '已测试'];
    
    wx.showActionSheet({
      itemList: statusLabels,
      success: (res) => {
        const newStatus = statusOptions[res.tapIndex];
        
        // 更新状态
        refactorTracker.updateCalculatorStatus(calculatorId, {
          refactorStatus: newStatus,
          notes: `状态更新为: ${statusLabels[res.tapIndex]}`
        });
        
        // 刷新数据
        this.loadProgressData();
        
        wx.showToast({
          title: '状态已更新',
          icon: 'success'
        });
      }
    });
  },

  /**
   * 添加问题记录
   */
  addIssue(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '添加问题记录',
      placeholderText: '请描述遇到的问题',
      editable: true,
      success: (res) => {
        if (res.confirm && res.content) {
          refactorTracker.addIssue(calculatorId, res.content);
          this.loadProgressData();
          
          wx.showToast({
            title: '问题已记录',
            icon: 'success'
          });
        }
      }
    });
  },

  /**
   * 导出进度报告
   */
  exportReport() {
    const { progressReport } = this.data;
    
    let report = `# 计算器拆分重构进度报告\n\n`;
    report += `生成时间: ${new Date().toLocaleString()}\n`;
    report += `版本: ${progressReport.version}\n\n`;
    
    report += `## 整体进度\n`;
    report += `- 总计算器数: ${progressReport.overall.total}\n`;
    report += `- 已完成: ${progressReport.overall.completed}\n`;
    report += `- 进行中: ${progressReport.overall.inProgress}\n`;
    report += `- 待开始: ${progressReport.overall.pending}\n`;
    report += `- 完成率: ${progressReport.overall.completionRate}%\n\n`;
    
    report += `## 分类进度\n`;
    progressReport.categories.forEach(category => {
      report += `### ${category.name}\n`;
      report += `- 总数: ${category.total}\n`;
      report += `- 已完成: ${category.completed}\n`;
      report += `- 进行中: ${category.inProgress}\n`;
      report += `- 完成率: ${category.completionRate}%\n\n`;
    });
    
    // 在实际环境中，这里可以保存到文件或分享
    console.log('进度报告:', report);
    
    wx.showModal({
      title: '报告已生成',
      content: '进度报告已在控制台输出，实际环境中可保存为文件',
      showCancel: false
    });
  },

  /**
   * 刷新数据
   */
  onRefresh() {
    this.loadProgressData();
  }
});
