import React, { useState, useEffect } from 'react';
import { Camera, Save } from 'lucide-react';
import { UserProfile, HealthMetrics } from '../../types';
import { HealthCard } from '../../components/HealthCard/HealthCard';
import { calculateHealthMetrics, getHealthAdvice } from '../../utils/calculations';

export const ProfilePage: React.FC = () => {
  const [step, setStep] = useState<'form' | 'metrics'>('form');
  const [profile, setProfile] = useState<UserProfile>({
    height: 170,
    weight: 60,
    age: 25,
    gender: 'male',
    activityLevel: 'moderate'
  });
  const [metrics, setMetrics] = useState<HealthMetrics | null>(null);
  const [advice, setAdvice] = useState<string[]>([]);
  const [expandedAdvice, setExpandedAdvice] = useState(false);

  useEffect(() => {
    // 检查是否已有用户资料
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const parsedProfile = JSON.parse(savedProfile);
      setProfile(parsedProfile);
      const calculatedMetrics = calculateHealthMetrics(parsedProfile);
      setMetrics(calculatedMetrics);
      setAdvice(getHealthAdvice(calculatedMetrics, parsedProfile));
      setStep('metrics');
    }
  }, []);

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    const calculatedMetrics = calculateHealthMetrics(profile);
    const healthAdvice = getHealthAdvice(calculatedMetrics, profile);
    
    setMetrics(calculatedMetrics);
    setAdvice(healthAdvice);
    
    // 保存到本地存储
    localStorage.setItem('userProfile', JSON.stringify(profile));
    
    setStep('metrics');
  };

  if (step === 'form') {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white p-6 shadow-sm">
          <div className="text-center mb-6">
            <div className="relative inline-block">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                <Camera className="text-gray-400" size={24} />
              </div>
              <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#2196F3] rounded-full flex items-center justify-center text-white">
                <Camera size={14} />
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">基础信息</h2>
              <div className="h-px bg-gray-200 mx-4"></div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">身高</label>
                <div className="relative">
                  <input
                    type="number"
                    value={profile.height}
                    onChange={(e) => handleInputChange('height', parseFloat(e.target.value))}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-right"
                    placeholder="170"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">cm</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">体重</label>
                <div className="relative">
                  <input
                    type="number"
                    value={profile.weight}
                    onChange={(e) => handleInputChange('weight', parseFloat(e.target.value))}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-right"
                    placeholder="60"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">kg</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">年龄</label>
                <div className="relative">
                  <input
                    type="number"
                    value={profile.age}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-right"
                    placeholder="25"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">岁</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">性别</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={profile.gender === 'male'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="mr-2 text-[#2196F3] focus:ring-[#2196F3]"
                    />
                    男
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={profile.gender === 'female'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="mr-2 text-[#2196F3] focus:ring-[#2196F3]"
                    />
                    女
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">活动水平</label>
                <select
                  value={profile.activityLevel}
                  onChange={(e) => handleInputChange('activityLevel', e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                >
                  <option value="light">轻度活动（久坐办公）</option>
                  <option value="moderate">中度活动（偶尔运动）</option>
                  <option value="heavy">重度活动（经常运动）</option>
                  <option value="extreme">极重活动（专业运动员）</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-[#2196F3] text-white py-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <Save size={16} />
              保存资料
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-6 shadow-sm">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
            <Camera className="text-gray-400" size={20} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">健康档案</h2>
          <button 
            onClick={() => setStep('form')}
            className="text-sm text-[#2196F3] mt-1"
          >
            编辑资料
          </button>
        </div>
      </div>

      {/* Health Metrics */}
      <div className="p-4 space-y-3">
        {metrics && (
          <>
            <HealthCard 
              title="基础代谢率" 
              value={metrics.bmr} 
              unit="kcal" 
              description="基础代谢率是维持生命基本功能所需的最少热量，包括呼吸、心跳、细胞代谢等。"
            />
            <HealthCard 
              title="每日总消耗" 
              value={metrics.tdee} 
              unit="kcal" 
              description="总每日能量消耗包括基础代谢、日常活动和运动消耗的总热量。"
            />
            <HealthCard 
              title="身体质量指数" 
              value={metrics.bmi} 
              unit="BMI" 
              description="BMI是评估体重是否健康的重要指标，正常范围为18.5-24.9。"
            />
            <HealthCard 
              title="体脂率" 
              value={metrics.bodyFatRate} 
              unit="%" 
              description="体脂率反映身体脂肪占总体重的百分比，是评估身体成分的重要指标。"
            />
            <HealthCard 
              title="水分百分比" 
              value={metrics.waterPercentage} 
              unit="%" 
              description="身体水分含量对维持正常生理功能至关重要。"
            />
            <HealthCard 
              title="理想体重" 
              value={metrics.idealWeight} 
              unit="kg" 
              description="基于身高计算的理想体重范围，有助于设定健康的体重目标。"
            />
            <HealthCard 
              title="瘦体重" 
              value={metrics.leanBodyMass} 
              unit="kg" 
              description="瘦体重是去除脂肪后的体重，包括肌肉、骨骼、器官等。"
            />
            <HealthCard 
              title="肌肉量比例" 
              value={metrics.muscleRate} 
              unit="%" 
              description="肌肉量占总体重的比例，反映身体的肌肉发达程度。"
            />
            <HealthCard 
              title="代谢年龄" 
              value={metrics.metabolicAge} 
              unit="岁" 
              description="根据基础代谢率计算的身体年龄，反映新陈代谢水平。"
            />
            <HealthCard 
              title="身体年龄" 
              value={metrics.bodyAge} 
              unit="岁" 
              description="综合身体各项指标评估的生理年龄。"
            />
            <HealthCard 
              title="内脏脂肪等级" 
              value={metrics.visceralFatLevel} 
              unit="级" 
              description="内脏脂肪等级反映内脏周围脂肪的堆积程度，1-12级为正常。"
            />
          </>
        )}
      </div>

      {/* Health Advice */}
      {advice.length > 0 && (
        <div className="mx-4 mb-4 bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">健康建议</h3>
          <div className="space-y-2">
            {(expandedAdvice ? advice : advice.slice(0, 2)).map((item, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-2 h-2 bg-[#4CAF50] rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-sm text-gray-600 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
          {advice.length > 2 && (
            <button
              onClick={() => setExpandedAdvice(!expandedAdvice)}
              className="text-sm text-[#2196F3] mt-3 hover:text-blue-600 transition-colors"
            >
              {expandedAdvice ? '收起' : `查看全部 ${advice.length} 条建议`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};