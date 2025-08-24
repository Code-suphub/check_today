import React, { useState, useEffect } from 'react';
import { Device, FormField } from '../types';
import { X, ChevronDown, ChevronUp } from 'lucide-react';

interface ParameterFormProps {
  device: Device;
  isOpen: boolean;
  onClose: () => void;
  onParametersChange: (parameters: Record<string, any>) => void;
  onCalculate: (parameters: Record<string, any>) => void;
}

export const ParameterForm: React.FC<ParameterFormProps> = ({
  device,
  isOpen,
  onClose,
  onParametersChange,
  onCalculate,
}) => {
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (isOpen && device) {
      // 初始化参数，设置默认值
      const initialParams: Record<string, any> = {};
      
      [...device.required, ...device.optional].forEach((field: FormField) => {
        if (field.default !== undefined) {
          initialParams[field.key] = field.default;
        }
      });
      
      setParameters(initialParams);
      setShowAdvanced(false);
    }
  }, [isOpen, device]);

  useEffect(() => {
    onParametersChange(parameters);
  }, [parameters, onParametersChange]);

  const handleParameterChange = (key: string, value: any, field: FormField) => {
    let processedValue = value;
    
    if (field.type === 'number' || field.type === 'slider') {
      processedValue = parseFloat(value) || 0;
      
      // 应用min/max限制
      if (field.min !== undefined) {
        processedValue = Math.max(field.min, processedValue);
      }
      if (field.max !== undefined) {
        processedValue = Math.min(field.max, processedValue);
      }
    } else if (field.type === 'switch') {
      processedValue = Boolean(value);
    }
    
    setParameters(prev => ({
      ...prev,
      [key]: processedValue
    }));
  };

  const renderField = (field: FormField, isRequired: boolean = false) => {
    const value = parameters[field.key] ?? field.default ?? '';

    return (
      <div key={field.key} className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {field.label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
          {field.unit && <span className="text-gray-400 ml-1">({field.unit})</span>}
        </label>
        
        {field.type === 'number' && (
          <input
            type="number"
            value={value}
            onChange={(e) => handleParameterChange(field.key, e.target.value, field)}
            min={field.min}
            max={field.max}
            step="any"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={`请输入${field.label}`}
          />
        )}
        
        {field.type === 'slider' && (
          <div className="space-y-2">
            <input
              type="range"
              value={value}
              onChange={(e) => handleParameterChange(field.key, e.target.value, field)}
              min={field.min}
              max={field.max}
              step="0.1"
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>{field.min}</span>
              <span className="font-medium text-blue-600">{value}</span>
              <span>{field.max}</span>
            </div>
          </div>
        )}
        
        {field.type === 'switch' && (
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => handleParameterChange(field.key, e.target.checked, field)}
              className="sr-only"
            />
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              value ? 'bg-blue-600' : 'bg-gray-200'
            }`}>
              <div className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                value ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </div>
            <span className="ml-2 text-sm text-gray-600">
              {value ? '开启' : '关闭'}
            </span>
          </label>
        )}
        
        {field.type === 'select' && field.options && (
          <select
            value={value}
            onChange={(e) => handleParameterChange(field.key, e.target.value, field)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {field.options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>
    );
  };

  const hasAllRequiredParams = () => {
    return device.required.every(field => {
      const value = parameters[field.key];
      return value !== undefined && value !== null && value !== '';
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
      <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-t-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{device.icon}</span>
            <h2 className="text-lg font-semibold text-gray-900">
              {device.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6">
            {/* Required Parameters */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-900 flex items-center">
                必填参数
                <span className="text-red-500 ml-1">*</span>
              </h3>
              {device.required.map(field => renderField(field, true))}
            </div>

            {/* Optional Parameters */}
            {device.optional.length > 0 && (
              <div className="space-y-4">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <span>高级选项 ({device.optional.length})</span>
                  {showAdvanced ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                
                {showAdvanced && (
                  <div className="space-y-4 pl-4 border-l-2 border-gray-100">
                    {device.optional.map(field => renderField(field))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => onCalculate(parameters)}
            disabled={!hasAllRequiredParams()}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              hasAllRequiredParams()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {hasAllRequiredParams() ? '计算功耗' : '请填写必填参数'}
          </button>
        </div>
      </div>
    </div>
  );
};