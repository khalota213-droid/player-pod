import React from 'react';

interface IntensityControlProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export const IntensityControl: React.FC<IntensityControlProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
          <span className="text-xl">🎚️</span>
          قوة التأثير
        </h4>
        <span className="bg-white border border-indigo-100 text-primary px-3 py-1 rounded-lg text-xs font-bold shadow-sm">
          {value}%
        </span>
      </div>
      
      <div className="relative pt-2">
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-secondary transition-all"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-2 font-medium px-1">
          <span>خفيف</span>
          <span>متوازن</span>
          <span>قوي</span>
        </div>
      </div>
      
      <p className="text-xs text-gray-500 leading-relaxed">
        تحكم في درجة تطبيق الستايل. القيم العالية تعني تغييرات فنية أكثر جذرية، والقيم المنخفضة تحافظ على ملامح الصورة الأصلية.
      </p>
    </div>
  );
};