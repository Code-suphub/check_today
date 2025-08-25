import React, { useState } from 'react';
import { 
  User, 
  Shield, 
  Settings, 
  HelpCircle, 
  BarChart3,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const Profile: React.FC = () => {
  const [riskAssessmentStep, setRiskAssessmentStep] = useState(0);
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);
  const [riskAnswers, setRiskAnswers] = useState<number[]>([]);

  const riskQuestions = [
    {
      question: '您的投资经验如何？',
      options: [
        { text: '无投资经验', score: 1 },
        { text: '1-3年经验', score: 2 },
        { text: '3-5年经验', score: 3 },
        { text: '5-10年经验', score: 4 },
        { text: '10年以上经验', score: 5 }
      ]
    },
    {
      question: '您能承受的最大亏损比例是？',
      options: [
        { text: '0-5%', score: 1 },
        { text: '5-10%', score: 2 },
        { text: '10-20%', score: 3 },
        { text: '20-30%', score: 4 },
        { text: '30%以上', score: 5 }
      ]
    },
    {
      question: '您的投资目标是？',
      options: [
        { text: '保本增值', score: 1 },
        { text: '稳健增长', score: 2 },
        { text: '平衡成长', score: 3 },
        { text: '积极成长', score: 4 },
        { text: '激进增长', score: 5 }
      ]
    },
    {
      question: '您的资金流动性需求？',
      options: [
        { text: '随时可能需要', score: 1 },
        { text: '1年内可能需要', score: 2 },
        { text: '1-3年内需要', score: 3 },
        { text: '3-5年内需要', score: 4 },
        { text: '5年以上不需要', score: 5 }
      ]
    },
    {
      question: '您的年收入稳定性如何？',
      options: [
        { text: '收入不稳定', score: 1 },
        { text: '收入较稳定', score: 2 },
        { text: '收入稳定', score: 3 },
        { text: '收入很稳定', score: 4 },
        { text: '收入非常稳定，有多重来源', score: 5 }
      ]
    }
  ];

  const handleRiskAnswer = (score: number) => {
    const newAnswers = [...riskAnswers];
    newAnswers[riskAssessmentStep] = score;
    setRiskAnswers(newAnswers);

    if (riskAssessmentStep < riskQuestions.length - 1) {
      setRiskAssessmentStep(riskAssessmentStep + 1);
    }
  };

  const calculateRiskLevel = () => {
    const totalScore = riskAnswers.reduce((sum, score) => sum + score, 0);
    const avgScore = totalScore / riskAnswers.length;
    
    if (avgScore <= 1.5) return { level: 'R1', name: '保守型', color: 'text-green-600 bg-green-100' };
    if (avgScore <= 2.5) return { level: 'R2', name: '稳健型', color: 'text-blue-600 bg-blue-100' };
    if (avgScore <= 3.5) return { level: 'R3', name: '平衡型', color: 'text-yellow-600 bg-yellow-100' };
    if (avgScore <= 4.5) return { level: 'R4', name: '积极型', color: 'text-orange-600 bg-orange-100' };
    return { level: 'R5', name: '激进型', color: 'text-red-600 bg-red-100' };
  };

  const riskProfile = riskAnswers.length === riskQuestions.length ? calculateRiskLevel() : null;

  const featureToggles = [
    {
      id: 'derivatives',
      name: '衍生品交易',
      description: '期货、期权等衍生品工具',
      enabled: false,
      risk: 'R4+',
      restricted: true
    },
    {
      id: 'leverage',
      name: '杠杆产品',
      description: '杠杆ETF、保证金交易',
      enabled: false,
      risk: 'R3+',
      restricted: true
    },
    {
      id: 'crypto',
      name: '加密货币',
      description: 'BTC、ETH等数字资产',
      enabled: true,
      risk: 'R4+',
      restricted: false
    },
    {
      id: 'overseas',
      name: '海外投资',
      description: '美股、港股等海外市场',
      enabled: true,
      risk: 'R2+',
      restricted: false
    },
    {
      id: 'private',
      name: '私募产品',
      description: '私募基金、股权投资',
      enabled: false,
      risk: 'R5',
      restricted: true
    }
  ];

  if (riskAssessmentStep < riskQuestions.length) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-slate-800">风险评估问卷</h1>
              <span className="text-sm text-slate-600">
                {riskAssessmentStep + 1} / {riskQuestions.length}
              </span>
            </div>
            
            <div className="w-full bg-slate-200 rounded-full h-2 mb-6">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((riskAssessmentStep + 1) / riskQuestions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-medium text-slate-800 mb-2">
                {riskQuestions[riskAssessmentStep].question}
              </h2>
              <p className="text-slate-600">请选择最符合您情况的选项</p>
            </div>

            <div className="space-y-3">
              {riskQuestions[riskAssessmentStep].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleRiskAnswer(option.score)}
                  className="w-full p-4 text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 border-2 border-slate-300 rounded-full flex-shrink-0"></div>
                    <span className="text-slate-700">{option.text}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">个人中心</h1>
        <p className="text-slate-600 mt-1">管理您的投资偏好和账户设置</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Profile */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Shield className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-800">风险画像</h2>
            </div>

            {riskProfile && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className={`inline-flex items-center px-4 py-2 rounded-full ${riskProfile.color} font-medium`}>
                    <span className="mr-2">{riskProfile.level}</span>
                    {riskProfile.name}
                  </div>
                </div>

                {/* Risk Radar Chart Placeholder */}
                <div className="h-48 bg-slate-50 rounded-lg flex items-center justify-center">
                  <div className="text-center text-slate-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">五维风险雷达图</p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setRiskAssessmentStep(0);
                    setRiskAnswers([]);
                  }}
                  className="w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  重新评估
                </button>
              </div>
            )}
          </div>

          {/* Account Info */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <User className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-800">账户信息</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">账户等级</span>
                <span className="px-2 py-1 bg-gold-100 text-gold-800 text-sm rounded">
                  专业版
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-slate-600">KYC状态</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-green-600 text-sm">已认证</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-slate-600">投资经验</span>
                <span className="text-slate-800 text-sm">5年+</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Settings */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Settings className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-800">功能设置</h2>
              </div>
              
              <button
                onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
                className="flex items-center space-x-2 text-slate-600 hover:text-slate-800 transition-colors"
              >
                {showAdvancedFeatures ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                <span className="text-sm">
                  {showAdvancedFeatures ? '隐藏' : '显示'}高级功能
                </span>
              </button>
            </div>

            <div className="space-y-4">
              {featureToggles.map((feature) => {
                const isRestricted = feature.restricted && (!riskProfile || riskProfile.level < feature.risk.replace('+', ''));
                
                return (
                  <div
                    key={feature.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      feature.enabled ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-slate-50'
                    } ${isRestricted ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-medium text-slate-800">{feature.name}</h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            feature.risk.includes('R5') ? 'bg-red-100 text-red-800' :
                            feature.risk.includes('R4') ? 'bg-orange-100 text-orange-800' :
                            feature.risk.includes('R3') ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {feature.risk}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{feature.description}</p>
                        
                        {isRestricted && (
                          <div className="flex items-center space-x-2 mt-2 text-sm text-orange-600">
                            <AlertCircle className="w-4 h-4" />
                            <span>需要更高风险等级或完成额外认证</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="ml-4">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={feature.enabled}
                            disabled={isRestricted}
                            className="sr-only peer"
                          />
                          <div className={`w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all ${
                            feature.enabled && !isRestricted ? 'bg-blue-600' : ''
                          } ${isRestricted ? 'cursor-not-allowed' : ''}`}></div>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800 mb-1">功能权限说明</h4>
                  <p className="text-sm text-blue-700">
                    部分高风险功能需要通过风险评估和适当性匹配。根据监管要求，我们会根据您的风险承受能力开放相应功能。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;