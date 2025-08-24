import React, { useState } from 'react';
import { Download, Upload, RotateCcw, Trash2, Info, MessageCircle, ChevronRight } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleExportData = () => {
    // Mock export functionality
    const data = {
      profile: JSON.parse(localStorage.getItem('userProfile') || '{}'),
      records: Object.keys(localStorage)
        .filter(key => key.startsWith('dailyRecord_'))
        .map(key => JSON.parse(localStorage.getItem(key) || '{}'))
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `health_data_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            // Process imported data
            console.log('Imported data:', data);
            alert('数据导入成功');
          } catch (error) {
            alert('数据格式错误，请检查文件');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleResetSettings = () => {
    localStorage.removeItem('userProfile');
    setShowResetConfirm(false);
    alert('设置重置成功，请重新录入基础信息');
    window.location.reload();
  };

  const handleDeleteAllData = () => {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('dailyRecord_') || key === 'userProfile') {
        localStorage.removeItem(key);
      }
    });
    setShowDeleteConfirm(false);
    alert('所有数据已清除');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">设置</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Data Management */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">数据管理</h3>
          </div>
          
          <div className="divide-y divide-gray-100">
            <button
              onClick={handleExportData}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Download className="text-[#2196F3]" size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">导出数据</div>
                  <div className="text-sm text-gray-500">将您的健康数据导出为CSV文件</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </button>

            <button
              onClick={handleImportData}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Upload className="text-[#4CAF50]" size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">导入数据</div>
                  <div className="text-sm text-gray-500">从文件中导入您的健康数据</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </button>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <RotateCcw className="text-yellow-600" size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">重置设置</div>
                  <div className="text-sm text-gray-500">重置用户设置，保留记录数据</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Trash2 className="text-[#FF5252]" size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">清空所有数据</div>
                  <div className="text-sm text-gray-500">永久删除所有用户数据和记录</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </button>
          </div>
        </div>

        {/* About */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">关于应用</h3>
          </div>
          
          <div className="divide-y divide-gray-100">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Info className="text-gray-600" size={20} />
                </div>
                <div>
                  <div className="font-medium text-gray-900">版本信息</div>
                  <div className="text-sm text-gray-500">v1.0.0</div>
                </div>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Info className="text-gray-600" size={20} />
                </div>
                <div>
                  <div className="font-medium text-gray-900">开发者</div>
                  <div className="text-sm text-gray-500">健康管理团队</div>
                </div>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Info className="text-gray-600" size={20} />
                </div>
                <div>
                  <div className="font-medium text-gray-900">更新时间</div>
                  <div className="text-sm text-gray-500">2024-01-15</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback */}
        <div className="bg-white rounded-lg shadow-sm">
          <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="text-purple-600" size={20} />
              </div>
              <div className="text-left">
                <div className="font-medium text-gray-900">意见反馈</div>
                <div className="text-sm text-gray-500">告诉我们您的想法和建议</div>
              </div>
            </div>
            <ChevronRight className="text-gray-400" size={16} />
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <RotateCcw className="text-yellow-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">重置设置</h3>
              <p className="text-sm text-gray-600 mt-2">
                此操作将重置用户设置，但保留所有记录数据。您需要重新录入基础信息。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleResetSettings}
                className="flex-1 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Trash2 className="text-[#FF5252]" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">删除所有数据</h3>
              <p className="text-sm text-gray-600 mt-2">
                <strong className="text-red-600">警告：</strong>此操作将永久删除您的所有用户数据和记录，无法恢复。请确认您真的要执行此操作。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDeleteAllData}
                className="flex-1 py-2 bg-[#FF5252] text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};