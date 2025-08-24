import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Popup } from '../Popup/Popup';

interface DateRangePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (startDate: string, endDate: string) => void;
  startDate?: string;
  endDate?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  isOpen,
  onClose,
  onSelect,
  startDate,
  endDate
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedStart, setSelectedStart] = useState<Date | null>(startDate ? new Date(startDate) : null);
  const [selectedEnd, setSelectedEnd] = useState<Date | null>(endDate ? new Date(endDate) : null);
  const [viewMode, setViewMode] = useState<'date' | 'month' | 'year'>('date');
  const [selectingStart, setSelectingStart] = useState(true);

  const months = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ];

  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // 添加上个月的日期
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }
    
    // 添加当前月的日期
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ date: new Date(year, month, day), isCurrentMonth: true });
    }
    
    // 添加下个月的日期
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      days.push({ date: new Date(year, month + 1, day), isCurrentMonth: false });
    }
    
    return days;
  };

  const handleDateClick = (date: Date) => {
    if (selectingStart) {
      setSelectedStart(date);
      setSelectedEnd(null);
      setSelectingStart(false);
    } else {
      if (date < selectedStart!) {
        setSelectedStart(date);
        setSelectedEnd(selectedStart);
      } else {
        setSelectedEnd(date);
      }
      setSelectingStart(true);
    }
  };

  const handleMonthClick = (monthIndex: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), monthIndex, 1));
    setViewMode('date');
  };

  const handleYearClick = (year: number) => {
    setCurrentDate(new Date(year, currentDate.getMonth(), 1));
    setViewMode('month');
  };

  const handleConfirm = () => {
    if (selectedStart && selectedEnd) {
      onSelect(
        selectedStart.toISOString().split('T')[0],
        selectedEnd.toISOString().split('T')[0]
      );
      onClose();
    }
  };

  const isDateInRange = (date: Date) => {
    if (!selectedStart || !selectedEnd) return false;
    return date >= selectedStart && date <= selectedEnd;
  };

  const isDateSelected = (date: Date) => {
    return (selectedStart && date.getTime() === selectedStart.getTime()) ||
           (selectedEnd && date.getTime() === selectedEnd.getTime());
  };

  const renderDateView = () => {
    const days = getDaysInMonth(currentDate);
    
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('year')}
              className="px-3 py-1 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              {currentDate.getFullYear()}年
            </button>
            <button
              onClick={() => setViewMode('month')}
              className="px-3 py-1 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              {months[currentDate.getMonth()]}
            </button>
          </div>
          
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekdays.map(day => (
            <div key={day} className="text-center text-sm text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map(({ date, isCurrentMonth }, index) => (
            <button
              key={index}
              onClick={() => isCurrentMonth && handleDateClick(date)}
              disabled={!isCurrentMonth}
              className={`
                h-10 text-sm rounded-lg transition-colors
                ${!isCurrentMonth ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-100'}
                ${isDateSelected(date) ? 'bg-[#2196F3] text-white' : ''}
                ${isDateInRange(date) && !isDateSelected(date) ? 'bg-blue-100 text-[#2196F3]' : ''}
              `}
            >
              {date.getDate()}
            </button>
          ))}
        </div>

        <div className="mt-4 text-center text-sm text-gray-500">
          {selectingStart ? '请选择开始日期' : '请选择结束日期'}
        </div>
      </div>
    );
  };

  const renderMonthView = () => (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        
        <button
          onClick={() => setViewMode('year')}
          className="px-3 py-1 hover:bg-gray-100 rounded-lg transition-colors font-medium"
        >
          {currentDate.getFullYear()}年
        </button>
        
        <button
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {months.map((month, index) => (
          <button
            key={month}
            onClick={() => handleMonthClick(index)}
            className={`
              py-3 text-sm rounded-lg transition-colors
              ${currentDate.getMonth() === index ? 'bg-[#2196F3] text-white' : 'hover:bg-gray-100'}
            `}
          >
            {month}
          </button>
        ))}
      </div>
    </div>
  );

  const renderYearView = () => {
    const currentYear = currentDate.getFullYear();
    const startYear = Math.floor(currentYear / 10) * 10;
    const years = Array.from({ length: 12 }, (_, i) => startYear + i - 1);

    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentDate(new Date(currentYear - 10, currentDate.getMonth(), 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="font-medium">
            {startYear} - {startYear + 9}
          </div>
          
          <button
            onClick={() => setCurrentDate(new Date(currentYear + 10, currentDate.getMonth(), 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {years.map(year => (
            <button
              key={year}
              onClick={() => handleYearClick(year)}
              className={`
                py-3 text-sm rounded-lg transition-colors
                ${currentYear === year ? 'bg-[#2196F3] text-white' : 'hover:bg-gray-100'}
                ${year < startYear || year > startYear + 9 ? 'text-gray-400' : ''}
              `}
            >
              {year}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Popup isOpen={isOpen} onClose={onClose} title="选择日期范围">
      {viewMode === 'date' && renderDateView()}
      {viewMode === 'month' && renderMonthView()}
      {viewMode === 'year' && renderYearView()}
      
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-600">
            {selectedStart && selectedEnd ? (
              <>
                {selectedStart.toLocaleDateString()} - {selectedEnd.toLocaleDateString()}
              </>
            ) : (
              '请选择日期范围'
            )}
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={() => {
              setSelectedStart(null);
              setSelectedEnd(null);
              setSelectingStart(true);
            }}
            className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          >
            重置
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedStart || !selectedEnd}
            className="flex-1 py-2 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            确认
          </button>
        </div>
      </div>
    </Popup>
  );
};