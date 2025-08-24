import React, { useState, useEffect } from 'react';
import { X, ArrowUpDown, Star, Copy, Settings, Check } from 'lucide-react';
import { Unit, convertTemperature } from '../data/units';

interface ConversionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUnit: Unit | null;
  allUnits: Unit[];
  onAddToFavorites: (conversion: any) => void;
}

const ConversionPanel: React.FC<ConversionPanelProps> = ({
  isOpen,
  onClose,
  selectedUnit,
  allUnits,
  onAddToFavorites
}) => {
  const [inputValue, setInputValue] = useState('1');
  const [fromUnit, setFromUnit] = useState<Unit | null>(null);
  const [toUnit, setToUnit] = useState<Unit | null>(null);
  const [result, setResult] = useState('');
  const [precision, setPrecision] = useState(6);
  const [showSettings, setShowSettings] = useState(false);
  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const [isScientific, setIsScientific] = useState(false);

  // 获取同类别的单位
  const getSameCategoryUnits = (unit: Unit | null) => {
    if (!unit) return [];
    return allUnits.filter(u => u.category === unit.category);
  };

  useEffect(() => {
    if (selectedUnit) {
      setFromUnit(selectedUnit);
      const sameCategory = getSameCategoryUnits(selectedUnit);
      const defaultTo = sameCategory.find(u => u.id !== selectedUnit.id) || sameCategory[0];
      setToUnit(defaultTo);
    }
  }, [selectedUnit, allUnits]);

  useEffect(() => {
    if (fromUnit && toUnit && inputValue) {
      calculateResult();
    }
  }, [inputValue, fromUnit, toUnit, precision]);

  const calculateResult = () => {
    if (!fromUnit || !toUnit || !inputValue) {
      setResult('');
      return;
    }

    const input = parseFloat(inputValue);
    if (isNaN(input)) {
      setResult('无效输入');
      return;
    }

    let convertedValue: number;

    // 温度转换特殊处理
    if (fromUnit.category === 'temperature') {
      convertedValue = convertTemperature(input, fromUnit.symbol, toUnit.symbol);
    } else {
      // 标准转换：输入值 * fromUnit.toBase * toUnit.fromBase
      const baseValue = input * fromUnit.toBase;
      convertedValue = baseValue * toUnit.fromBase;
    }

    // 格式化结果
    let formatted: string;
    if (isScientific && (Math.abs(convertedValue) >= 1e6 || Math.abs(convertedValue) < 1e-3)) {
      formatted = convertedValue.toExponential(precision);
    } else {
      formatted = convertedValue.toFixed(precision);
      // 移除尾随零
      formatted = parseFloat(formatted).toString();
    }

    setResult(formatted);
  };

  const swapUnits = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  const copyResult = async () => {
    if (result) {
      try {
        await navigator.clipboard.writeText(result);
        setShowCopyNotification(true);
        setTimeout(() => setShowCopyNotification(false), 2000);
      } catch (err) {
        console.error('复制失败:', err);
      }
    }
  };

  const addToFavorites = () => {
    if (fromUnit && toUnit && inputValue && result) {
      const conversion = {
        id: Date.now().toString(),
        fromUnit: fromUnit,
        toUnit: toUnit,
        inputValue: inputValue,
        result: result,
        timestamp: new Date().toISOString()
      };
      onAddToFavorites(conversion);
    }
  };

  if (!isOpen || !selectedUnit) return null;

  const sameCategoryUnits = getSameCategoryUnits(fromUnit);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">单位转换</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 主要内容 */}
        <div className="p-6 space-y-6">
          {/* 输入框 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">输入值</label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg"
              placeholder="请输入数值"
            />
          </div>

          {/* 从单位选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">从</label>
            <select
              value={fromUnit?.id || ''}
              onChange={(e) => {
                const unit = sameCategoryUnits.find(u => u.id === e.target.value);
                setFromUnit(unit || null);
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              {sameCategoryUnits.map(unit => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
          </div>

          {/* 交换按钮 */}
          <div className="flex justify-center">
            <button
              onClick={swapUnits}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            >
              <ArrowUpDown className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* 到单位选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">到</label>
            <select
              value={toUnit?.id || ''}
              onChange={(e) => {
                const unit = sameCategoryUnits.find(u => u.id === e.target.value);
                setToUnit(unit || null);
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              {sameCategoryUnits.map(unit => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
          </div>

          {/* 结果显示 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">结果</label>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-lg font-medium text-gray-900">
                {result || '0'}
              </div>
              <button
                onClick={copyResult}
                disabled={!result}
                className="p-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-xl transition-colors relative"
              >
                {showCopyNotification ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* 设置展开 */}
          <div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm">精度设置</span>
            </button>
            
            {showSettings && (
              <div className="mt-3 p-4 bg-gray-50 rounded-xl space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    小数位数: {precision}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    value={precision}
                    onChange={(e) => setPrecision(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="scientific"
                    checked={isScientific}
                    onChange={(e) => setIsScientific(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="scientific" className="text-sm text-gray-700">
                    科学记数法
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button
              onClick={addToFavorites}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl font-medium transition-colors"
            >
              <Star className="w-4 h-4" />
              收藏
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversionPanel;