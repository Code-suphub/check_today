import React, { useState } from 'react';
import { 
  Calculator as CalcIcon, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  HelpCircle,
  Play,
  Download,
  Settings
} from 'lucide-react';

const Calculator: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('dcf');
  const [formData, setFormData] = useState({
    currentPrice: '',
    expectedReturn: '',
    growthRate: '',
    discountRate: '',
    timeHorizon: '5',
    volatility: '',
  });

  const models = [
    {
      id: 'dcf',
      name: 'DCF 估值模型',
      icon: CalcIcon,
      description: '现金流折现估值，适用于成熟企业',
      fields: ['currentPrice', 'expectedReturn', 'growthRate', 'discountRate', 'timeHorizon']
    },
    {
      id: 'blackscholes',
      name: 'Black-Scholes 期权定价',
      icon: TrendingUp,
      description: '经典期权定价模型',
      fields: ['currentPrice', 'strikePrice', 'timeToExpiry', 'riskFreeRate', 'volatility']
    },
    {
      id: 'var',
      name: 'VaR 风险计算',
      icon: BarChart3,
      description: '风险价值计算与回测',
      fields: ['portfolioValue', 'confidenceLevel', 'timeHorizon', 'volatility']
    },
    {
      id: 'optimization',
      name: '组合优化',
      icon: PieChart,
      description: 'Black-Litterman 模型优化配置',
      fields: ['expectedReturns', 'riskTolerance', 'constraints']
    }
  ];

  const fieldLabels = {
    currentPrice: '当前价格',
    expectedReturn: '期望收益率',
    growthRate: '增长率',
    discountRate: '折现率',
    timeHorizon: '投资期限（年）',
    volatility: '波动率',
    strikePrice: '行权价格',
    timeToExpiry: '到期时间',
    riskFreeRate: '无风险利率',
    portfolioValue: '组合价值',
    confidenceLevel: '置信水平',
    expectedReturns: '期望收益',
    riskTolerance: '风险容忍度',
    constraints: '约束条件'
  };

  const currentModel = models.find(m => m.id === selectedModel);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">量化计算</h1>
        <p className="text-slate-600 mt-1">使用专业金融模型进行投资分析和风险计算</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">选择计算模型</h2>
          <div className="space-y-3">
            {models.map((model) => {
              const Icon = model.icon;
              return (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`w-full p-4 rounded-lg text-left transition-all ${
                    selectedModel === model.id
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Icon className="w-5 h-5 mt-1" />
                    <div>
                      <h3 className="font-medium">{model.name}</h3>
                      <p className={`text-sm mt-1 ${
                        selectedModel === model.id ? 'text-white/80' : 'text-slate-500'
                      }`}>
                        {model.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">输入参数</h2>
            <Settings className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-4">
            {currentModel?.fields.map((field, index) => (
              <div key={field} className="space-y-2">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-slate-700">
                    {fieldLabels[field as keyof typeof fieldLabels]}
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <button className="text-slate-400 hover:text-slate-600">
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>
                
                {field === 'timeHorizon' ? (
                  <select
                    value={formData[field as keyof typeof formData]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="1">1年</option>
                    <option value="3">3年</option>
                    <option value="5">5年</option>
                    <option value="10">10年</option>
                    <option value="20">20年</option>
                  </select>
                ) : (
                  <input
                    type="number"
                    step="0.01"
                    value={formData[field as keyof typeof formData]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    placeholder={`请输入${fieldLabels[field as keyof typeof fieldLabels]}`}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <button className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center justify-center space-x-2">
              <Play className="w-5 h-5" />
              <span>开始计算</span>
            </button>
            
            <button className="w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              重置参数
            </button>
          </div>
        </div>

        {/* Results Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">实时结果</h2>
            <button className="text-slate-400 hover:text-slate-600">
              <Download className="w-5 h-5" />
            </button>
          </div>

          {/* Placeholder Chart Area */}
          <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center mb-6">
            <div className="text-center text-slate-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>输入参数后查看计算结果</p>
            </div>
          </div>

          {/* Quick Results */}
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">估算价值</span>
                <span className="font-bold text-slate-800">--</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">置信区间</span>
                <span className="font-bold text-slate-800">-- ~ --</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">风险等级</span>
                <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                  待计算
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scenario Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-6">情景分析</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 font-medium text-slate-700">情景</th>
                <th className="text-center py-3 px-4 font-medium text-slate-700">熊市</th>
                <th className="text-center py-3 px-4 font-medium text-slate-700">基准</th>
                <th className="text-center py-3 px-4 font-medium text-slate-700">牛市</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium text-slate-700">低波动</td>
                <td className="py-3 px-4 text-center text-red-600">-8.5%</td>
                <td className="py-3 px-4 text-center text-slate-800">6.2%</td>
                <td className="py-3 px-4 text-center text-green-600">15.3%</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium text-slate-700">基准波动</td>
                <td className="py-3 px-4 text-center text-red-600">-12.1%</td>
                <td className="py-3 px-4 text-center text-slate-800">8.5%</td>
                <td className="py-3 px-4 text-center text-green-600">22.7%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-700">高波动</td>
                <td className="py-3 px-4 text-center text-red-600">-18.9%</td>
                <td className="py-3 px-4 text-center text-slate-800">12.4%</td>
                <td className="py-3 px-4 text-center text-green-600">35.2%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Calculator;