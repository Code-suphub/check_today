import React, { useState } from 'react';
import { TrendingUp, Calendar, Filter, Eye, EyeOff } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import { DateRangePicker } from '../../components/DateRangePicker/DateRangePicker';

export const ReportPage: React.FC = () => {
  const [chartType, setChartType] = useState('weight');
  const [timePeriod, setTimePeriod] = useState('7d');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDateRange, setCustomDateRange] = useState<{start: string, end: string} | null>(null);
  const [visibleLines, setVisibleLines] = useState<{[key: string]: boolean}>({
    weight: true,
    calories: true,
    exercise: true
  });

  // 生成模拟数据
  const generateMockData = () => {
    const days = timePeriod === '7d' ? 7 : timePeriod === '30d' ? 30 : 90;
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      data.push({
        date: format(date, 'MM-dd'),
        fullDate: format(date, 'yyyy-MM-dd'),
        weight: 65 - (Math.random() - 0.5) * 2,
        calories: 1800 + Math.random() * 400,
        exercise: Math.random() * 60
      });
    }
    
    return data;
  };

  const chartData = generateMockData();
  
  const handleTimePeriodChange = (period: string) => {
    if (period === 'custom') {
      setShowDatePicker(true);
    } else {
      setTimePeriod(period);
      setCustomDateRange(null);
    }
  };
  
  const handleDateRangeSelect = (startDate: string, endDate: string) => {
    setCustomDateRange({ start: startDate, end: endDate });
    setTimePeriod('custom');
  };
  
  const toggleLineVisibility = (lineKey: string) => {
    setVisibleLines(prev => ({
      ...prev,
      [lineKey]: !prev[lineKey]
    }));
  };
  
  const getYAxisDomain = () => {
    if (chartType === 'weight') return [60, 70];
    if (chartType === 'calories') return [1000, 2500];
    return [0, 100];
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-4">数据分析</h1>
        
        {/* Filters */}
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'weight', label: '体重' },
              { key: 'calories', label: '热量' },
              { key: 'exercise', label: '运动' }
            ].map((type) => (
              <button
                key={type.key}
                onClick={() => setChartType(type.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  chartType === type.key
                    ? 'bg-[#2196F3] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
          
          <div className="flex gap-2">
            {[
              { key: '7d', label: '7天' },
              { key: '30d', label: '30天' },
              { key: '90d', label: '90天' },
              { key: 'custom', label: '自定义' }
            ].map((period) => (
              <button
                key={period.key}
                onClick={() => handleTimePeriodChange(period.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  (timePeriod === period.key) || (period.key === 'custom' && customDateRange)
                    ? 'bg-[#2196F3] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
          
          {customDateRange && (
            <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded-lg">
              自定义时间范围: {customDateRange.start} 至 {customDateRange.end}
            </div>
          )}
        </div>
      </div>

      {/* Chart Area */}
      <div className="p-4">
        <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              数据趋势图
            </h3>
            <TrendingUp className="text-[#4CAF50]" size={20} />
          </div>
          
          {/* Chart */}
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                />
                <YAxis 
                  domain={getYAxisDomain()}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                  tickCount={5}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                
                {chartType === 'weight' && visibleLines.weight && (
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#2196F3"
                    strokeWidth={2}
                    dot={{ fill: '#2196F3', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#2196F3', strokeWidth: 2 }}
                  />
                )}
                
                {chartType === 'calories' && visibleLines.calories && (
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="#4CAF50"
                    strokeWidth={2}
                    dot={{ fill: '#4CAF50', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#4CAF50', strokeWidth: 2 }}
                  />
                )}
                
                {chartType === 'exercise' && visibleLines.exercise && (
                  <Line
                    type="monotone"
                    dataKey="exercise"
                    stroke="#FF5252"
                    strokeWidth={2}
                    dot={{ fill: '#FF5252', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#FF5252', strokeWidth: 2 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Interactive Legend */}
          <div className="mt-4 flex items-center justify-center gap-6">
            {chartType === 'weight' && (
              <button
                onClick={() => toggleLineVisibility('weight')}
                className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                  visibleLines.weight ? 'bg-blue-50' : 'bg-gray-100'
                }`}
              >
                <div className={`w-3 h-3 rounded ${visibleLines.weight ? 'bg-[#2196F3]' : 'bg-gray-400'}`}></div>
                <span className={`text-sm ${visibleLines.weight ? 'text-[#2196F3]' : 'text-gray-400'}`}>
                  体重 (kg)
                </span>
                {visibleLines.weight ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            )}
            
            {chartType === 'calories' && (
              <button
                onClick={() => toggleLineVisibility('calories')}
                className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                  visibleLines.calories ? 'bg-green-50' : 'bg-gray-100'
                }`}
              >
                <div className={`w-3 h-3 rounded ${visibleLines.calories ? 'bg-[#4CAF50]' : 'bg-gray-400'}`}></div>
                <span className={`text-sm ${visibleLines.calories ? 'text-[#4CAF50]' : 'text-gray-400'}`}>
                  热量 (kcal)
                </span>
                {visibleLines.calories ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            )}
            
            {chartType === 'exercise' && (
              <button
                onClick={() => toggleLineVisibility('exercise')}
                className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                  visibleLines.exercise ? 'bg-red-50' : 'bg-gray-100'
                }`}
              >
                <div className={`w-3 h-3 rounded ${visibleLines.exercise ? 'bg-[#FF5252]' : 'bg-gray-400'}`}></div>
                <span className={`text-sm ${visibleLines.exercise ? 'text-[#FF5252]' : 'text-gray-400'}`}>
                  运动 (分钟)
                </span>
                {visibleLines.exercise ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            )}
          </div>
        </div>
        
        {/* Multi-line Chart */}
        <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">综合趋势对比</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                />
                <YAxis 
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#666' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                
                {visibleLines.weight && (
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="weight"
                    stroke="#2196F3"
                    strokeWidth={2}
                    dot={{ fill: '#2196F3', strokeWidth: 2, r: 3 }}
                  />
                )}
                
                {visibleLines.calories && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="calories"
                    stroke="#4CAF50"
                    strokeWidth={2}
                    dot={{ fill: '#4CAF50', strokeWidth: 2, r: 3 }}
                  />
                )}
                
                {visibleLines.exercise && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="exercise"
                    stroke="#FF5252"
                    strokeWidth={2}
                    dot={{ fill: '#FF5252', strokeWidth: 2, r: 3 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Multi-chart Legend */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={() => toggleLineVisibility('weight')}
              className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                visibleLines.weight ? 'bg-blue-50' : 'bg-gray-100'
              }`}
            >
              <div className={`w-3 h-3 rounded ${visibleLines.weight ? 'bg-[#2196F3]' : 'bg-gray-400'}`}></div>
              <span className={`text-sm ${visibleLines.weight ? 'text-[#2196F3]' : 'text-gray-400'}`}>
                体重
              </span>
              {visibleLines.weight ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            
            <button
              onClick={() => toggleLineVisibility('calories')}
              className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                visibleLines.calories ? 'bg-green-50' : 'bg-gray-100'
              }`}
            >
              <div className={`w-3 h-3 rounded ${visibleLines.calories ? 'bg-[#4CAF50]' : 'bg-gray-400'}`}></div>
              <span className={`text-sm ${visibleLines.calories ? 'text-[#4CAF50]' : 'text-gray-400'}`}>
                热量
              </span>
              {visibleLines.calories ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            
            <button
              onClick={() => toggleLineVisibility('exercise')}
              className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                visibleLines.exercise ? 'bg-red-50' : 'bg-gray-100'
              }`}
            >
              <div className={`w-3 h-3 rounded ${visibleLines.exercise ? 'bg-[#FF5252]' : 'bg-gray-400'}`}></div>
              <span className={`text-sm ${visibleLines.exercise ? 'text-[#FF5252]' : 'text-gray-400'}`}>
                运动
              </span>
              {visibleLines.exercise ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            </div>
        </div>

        {/* Data Summary */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">数据摘要</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-[#2196F3]">{chartData.length}</div>
              <div className="text-sm text-gray-600">记录天数</div>
            </div>
            
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-[#4CAF50]">-350</div>
              <div className="text-sm text-gray-600">平均热量缺口</div>
            </div>
            
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-[#FF5252]">
                {Math.round(chartData.reduce((sum, item) => sum + item.exercise, 0) / chartData.length)}
              </div>
              <div className="text-sm text-gray-600">平均运动时长(分)</div>
            </div>
            
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">
                {(chartData[chartData.length - 1]?.weight - chartData[0]?.weight).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">体重变化(kg)</div>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 text-[#2196F3]">
              <TrendingUp size={16} />
              <span className="text-sm font-medium">趋势分析</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {timePeriod === '7d' ? '本周' : timePeriod === '30d' ? '本月' : '近期'}体重变化趋势
              {chartData[chartData.length - 1]?.weight < chartData[0]?.weight ? '良好' : '需要关注'}，
              运动量保持稳定，建议继续保持当前的饮食和运动计划。
            </p>
          </div>
        </div>
      </div>
      
      <DateRangePicker
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={handleDateRangeSelect}
        startDate={customDateRange?.start}
        endDate={customDateRange?.end}
      />
    </div>
  );
};