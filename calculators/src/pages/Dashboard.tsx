import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  QrCode, 
  Calculator,
  Eye,
  DollarSign,
  Percent,
  BarChart3
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const marketData = [
    { name: '沪深300', value: '3,245.67', change: '+1.24%', positive: true },
    { name: '恒生指数', value: '16,832.12', change: '-0.87%', positive: false },
    { name: '标普500', value: '4,567.89', change: '+0.56%', positive: true },
    { name: '纳斯达克', value: '14,234.56', change: '+1.12%', positive: true },
    { name: 'BTC/USD', value: '$43,567', change: '+2.34%', positive: true },
    { name: '美债10年', value: '4.23%', change: '-0.05%', positive: false },
  ];

  const portfolio = [
    { name: '股票组合', value: '¥345,678', allocation: '45%', risk: 'R3' },
    { name: '债券组合', value: '¥234,567', allocation: '30%', risk: 'R1' },
    { name: '另类投资', value: '¥156,789', allocation: '20%', risk: 'R4' },
    { name: '现金储备', value: '¥38,966', allocation: '5%', risk: 'R0' },
  ];

  const quickCalculations = [
    { name: 'DCF估值', icon: Calculator, description: '现金流折现模型' },
    { name: '期权定价', icon: TrendingUp, description: 'Black-Scholes模型' },
    { name: '风险计算', icon: BarChart3, description: 'VaR & CVaR分析' },
    { name: '组合优化', icon: DollarSign, description: 'Black-Litterman模型' },
  ];

  const getRiskColor = (risk: string) => {
    const colors = {
      'R0': 'bg-green-100 text-green-800',
      'R1': 'bg-emerald-100 text-emerald-800',
      'R2': 'bg-yellow-100 text-yellow-800',
      'R3': 'bg-orange-100 text-orange-800',
      'R4': 'bg-red-100 text-red-800',
      'R5': 'bg-purple-100 text-purple-800',
    };
    return colors[risk as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">控制台</h1>
          <p className="text-slate-600 mt-1">实时市场数据与投资组合概览</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-600">总资产</p>
          <p className="text-2xl font-bold text-slate-800">¥776,000</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索资产、基金、股票代码..."
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center space-x-2">
            <QrCode className="w-5 h-5" />
            <span>扫码</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Radar */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">今日市场雷达</h2>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              查看更多
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {marketData.map((item, index) => (
              <div key={index} className="p-4 bg-slate-50 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-slate-700">{item.name}</h3>
                  {item.positive ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <p className="text-lg font-bold text-slate-800">{item.value}</p>
                <p className={`text-sm font-medium ${
                  item.positive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {item.change}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">我的持仓</h2>
            <Eye className="w-5 h-5 text-slate-400" />
          </div>
          
          <div className="space-y-4">
            {portfolio.map((item, index) => (
              <div key={index} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-slate-700">{item.name}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${getRiskColor(item.risk)}`}>
                    {item.risk}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">{item.value}</p>
                  <p className="text-sm text-slate-600">{item.allocation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Calculations */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">快捷计算</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCalculations.map((calc, index) => {
            const Icon = calc.icon;
            return (
              <button
                key={index}
                className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg hover:shadow-lg transition-all duration-300 text-left group"
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{calc.name}</h3>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{calc.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;