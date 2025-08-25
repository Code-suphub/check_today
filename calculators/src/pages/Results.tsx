import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Share2, 
  AlertTriangle,
  Target,
  Shield,
  Zap
} from 'lucide-react';

const Results: React.FC = () => {
  const scenarioData = [
    { scenario: '悲观', probability: '15%', return: '-12.5%', color: 'text-red-600 bg-red-50' },
    { scenario: '基准', probability: '60%', return: '8.3%', color: 'text-blue-600 bg-blue-50' },
    { scenario: '乐观', probability: '25%', return: '24.7%', color: 'text-green-600 bg-green-50' },
  ];

  const riskMetrics = [
    { name: 'VaR (95%)', value: '-15.6%', description: '95%置信度下的最大损失' },
    { name: 'CVaR', value: '-22.3%', description: '条件风险价值' },
    { name: '最大回撤', value: '-28.9%', description: '历史最大跌幅' },
    { name: 'Sharpe比率', value: '1.23', description: '风险调整后收益' },
    { name: 'Beta系数', value: '0.85', description: '相对市场敏感度' },
    { name: '波动率', value: '18.4%', description: '年化标准差' },
  ];

  const sensitivityData = [
    { factor: '利率变动', impact: '±2.3%', sensitivity: 85 },
    { factor: '市场情绪', impact: '±4.1%', sensitivity: 72 },
    { factor: '通胀预期', impact: '±1.8%', sensitivity: 45 },
    { factor: '汇率波动', impact: '±3.2%', sensitivity: 38 },
    { factor: '流动性', impact: '±1.5%', sensitivity: 25 },
  ];

  const recommendations = [
    {
      title: '风险控制建议',
      icon: Shield,
      content: '当前组合波动率较高，建议适当增加低风险资产配置，将股票仓位从60%调整至45%。',
      priority: 'high'
    },
    {
      title: '再平衡时机',
      icon: Target,
      content: '基于历史数据分析，建议每季度进行一次资产配置调整，下次再平衡时间：2024年3月31日。',
      priority: 'medium'
    },
    {
      title: '税收优化',
      icon: Zap,
      content: '可考虑通过税延型产品优化税负，预计可节省年税负约3.2万元。',
      priority: 'medium'
    },
  ];

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'border-red-200 bg-red-50',
      medium: 'border-yellow-200 bg-yellow-50',
      low: 'border-green-200 bg-green-50',
    };
    return colors[priority as keyof typeof colors] || 'border-gray-200 bg-gray-50';
  };

  const getPriorityIcon = (priority: string) => {
    const colors = {
      high: 'text-red-600',
      medium: 'text-yellow-600',
      low: 'text-green-600',
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">分析结果</h1>
          <p className="text-slate-600 mt-1">基于Black-Litterman模型的组合优化结果</p>
        </div>
        
        <div className="flex space-x-3">
          <button className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>导出</span>
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center space-x-2">
            <Share2 className="w-4 h-4" />
            <span>分享</span>
          </button>
        </div>
      </div>

      {/* Key Results */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">预期年化收益</h3>
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">8.5%</p>
          <p className="text-sm text-slate-600">置信区间：6.2% ~ 12.3%</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">组合风险等级</h3>
            <Shield className="w-6 h-6 text-orange-600" />
          </div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="px-3 py-1 bg-orange-100 text-orange-800 text-sm font-medium rounded">R3</span>
            <p className="text-xl font-bold text-slate-800">中等风险</p>
          </div>
          <p className="text-sm text-slate-600">适合稳健型投资者</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">投资评分</h3>
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-2">85/100</p>
          <p className="text-sm text-slate-600">综合收益风险平衡评分</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scenario Analysis */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">情景分析矩阵</h2>
          
          <div className="space-y-4">
            {scenarioData.map((scenario, index) => (
              <div key={index} className={`p-4 rounded-lg ${scenario.color.split(' ')[1]}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className={`font-bold ${scenario.color.split(' ')[0]}`}>
                      {scenario.scenario}情景
                    </h3>
                    <p className="text-sm text-slate-600">概率：{scenario.probability}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${scenario.color.split(' ')[0]}`}>
                      {scenario.return}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <h4 className="font-medium text-slate-800 mb-2">期望收益计算</h4>
            <p className="text-sm text-slate-600">
              期望值 = (-12.5% × 15%) + (8.3% × 60%) + (24.7% × 25%) = 8.3%
            </p>
          </div>
        </div>

        {/* Risk Metrics */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">风险指标</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {riskMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-800">{metric.name}</h3>
                  <p className="text-xs text-slate-600">{metric.description}</p>
                </div>
                <span className="text-lg font-bold text-slate-800">{metric.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sensitivity Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">敏感性分析 (Tornado图)</h2>
        
        <div className="space-y-4">
          {sensitivityData.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">{item.factor}</span>
                <span className="text-sm text-slate-600">{item.impact}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-red-400 to-green-400 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${item.sensitivity}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Investment Recommendations */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <h2 className="text-xl font-bold text-slate-800">AI投资建议</h2>
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
            Beta
          </span>
        </div>
        
        <div className="space-y-4">
          {recommendations.map((rec, index) => {
            const Icon = rec.icon;
            return (
              <div
                key={index}
                className={`p-4 border-l-4 rounded-lg ${getPriorityColor(rec.priority)}`}
              >
                <div className="flex items-start space-x-3">
                  <Icon className={`w-6 h-6 mt-1 ${getPriorityIcon(rec.priority)}`} />
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 mb-2">{rec.title}</h3>
                    <p className="text-sm text-slate-600">{rec.content}</p>
                  </div>
                  {rec.priority === 'high' && (
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <Target className="w-5 h-5 text-blue-600 mt-1" />
            <div>
              <h4 className="font-medium text-blue-800 mb-1">下步行动</h4>
              <p className="text-sm text-blue-700">
                建议在2周内完成资产配置调整，预计可优化组合夏普比率至1.45，提升风险调整后收益18%。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;