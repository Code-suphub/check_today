import React from 'react';
import { Settings, Info, Mail, Github, Globe } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">设置</h1>
        <p className="text-gray-600">应用设置和关于信息</p>
      </div>

      <div className="space-y-6">
        {/* 应用信息 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Info className="h-5 w-5 mr-2 text-blue-600" />
              应用信息
            </h2>
          </div>
          <div className="p-4 space-y-4">
            <div className="text-center">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                用电设备功耗计算器
              </h3>
              <p className="text-gray-600 mb-4">
                专业的电力消耗计算工具，帮助您精确估算各类用电设备的功耗、电费和碳排放
              </p>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
                v1.0.0
              </div>
            </div>
          </div>
        </div>

        {/* 功能特点 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">功能特点</h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">100+ 设备模板</h4>
                  <p className="text-sm text-gray-600">覆盖家用、商用、交通、工业各类设备</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">精确计算</h4>
                  <p className="text-sm text-gray-600">基于真实功率模型的专业算法</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">实时预览</h4>
                  <p className="text-sm text-gray-600">输入参数即时显示计算结果</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">数据保存</h4>
                  <p className="text-sm text-gray-600">收藏配置和历史记录持久化</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">环保计算</h4>
                  <p className="text-sm text-gray-600">自动计算碳排放量</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="text-green-500 mt-1">✓</div>
                <div>
                  <h4 className="font-medium text-gray-900">图片导出</h4>
                  <p className="text-sm text-gray-600">一键生成计算结果图片</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 计算说明 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">计算说明</h2>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">功耗计算</h4>
              <p className="text-sm text-gray-600">
                根据设备额定功率、使用时长、负载率等参数，结合环境因素修正，计算实际电力消耗量（kWh）。
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">电费计算</h4>
              <p className="text-sm text-gray-600">
                基于功耗量和电价（默认 0.6 元/kWh），计算实际电费支出。
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">碳排放计算</h4>
              <p className="text-sm text-gray-600">
                基于国家电网平均碳排放因子（0.5839 kg CO₂/kWh），计算对应的二氧化碳排放量。
              </p>
            </div>
          </div>
        </div>

        {/* 联系信息 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">联系我们</h2>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              <a
                href="mailto:feedback@power-calculator.com"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Mail className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900">意见反馈</div>
                  <div className="text-sm text-gray-600">feedback@power-calculator.com</div>
                </div>
              </a>
              <a
                href="https://github.com/power-calculator"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Github className="h-5 w-5 text-gray-700" />
                <div>
                  <div className="font-medium text-gray-900">开源项目</div>
                  <div className="text-sm text-gray-600">github.com/power-calculator</div>
                </div>
              </a>
              <a
                href="https://power-calculator.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Globe className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium text-gray-900">官方网站</div>
                  <div className="text-sm text-gray-600">power-calculator.com</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* 版权信息 */}
        <div className="text-center text-sm text-gray-500">
          <p>© 2024 Power Calculator. All rights reserved.</p>
          <p className="mt-1">Built with React & TypeScript</p>
        </div>
      </div>
    </div>
  );
};