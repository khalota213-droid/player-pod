import React from 'react';
import { CleanupOptions, BackgroundStyle } from '../types';

interface CleanupSettingsProps {
  options: CleanupOptions;
  onChange: (options: CleanupOptions) => void;
  disabled?: boolean;
}

const tooltips: Record<keyof CleanupOptions | 'backgroundStyle', string> = {
  removeBackground: "يفصل الذكاء الاصطناعي الشخصية عن الخلفية.",
  highPrecisionMask: "تفعيل خوارزمية دقيقة جداً للحفاظ على تفاصيل الشعر والحواف المعقدة.",
  removeWatermarks: "يكتشف النموذج النصوص والتوقيعات المطبوعة على الصورة ويقوم بإزالتها بذكاء.",
  removeBrands: "يعيد رسم الملابس لتكون خالية من الشعارات والعلامات التجارية للحصول على مظهر عام.",
  backgroundStyle: "اختر نوع الخلفية البديلة."
};

const bgStyles = [
  { id: BackgroundStyle.WHITE, label: 'أبيض', color: 'bg-white border-gray-200' },
  { id: BackgroundStyle.TRANSPARENT, label: 'شفاف/فارغ', color: "bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAAXNSR0IArs4c6QAAAB5JREFUKFNjYCACAAAcLQAwmHp4XAAAAABJRU5ErkJggg==')] border-gray-300" },
  { id: BackgroundStyle.GRADIENT_COOL, label: 'تدرج بارد', color: 'bg-gradient-to-br from-blue-100 to-purple-100 border-blue-200' },
  { id: BackgroundStyle.GRADIENT_WARM, label: 'تدرج دافئ', color: 'bg-gradient-to-br from-orange-100 to-pink-100 border-orange-200' },
  { id: BackgroundStyle.SOFT_PASTEL, label: 'باستيل ناعم', color: 'bg-orange-50 border-orange-100' }, // New
  { id: BackgroundStyle.PATTERN, label: 'نمط هندسي', color: 'bg-gray-50 border-gray-300' },
  { id: BackgroundStyle.TECH_GRID, label: 'شبكة تقنية', color: 'bg-slate-800 border-slate-600' }, // New
];

export const CleanupSettings: React.FC<CleanupSettingsProps> = ({ options, onChange, disabled }) => {
  const handleChange = (key: keyof CleanupOptions, value: any) => {
    onChange({ ...options, [key]: value });
  };

  const toggleBoolean = (key: keyof CleanupOptions) => {
    onChange({ ...options, [key]: !options[key] });
  };

  return (
    <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-4">
      <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
        <span className="text-xl">✨</span>
        خيارات التحسين والخلفية
      </h4>
      
      <div className="space-y-4">
        {/* Remove Background Group */}
        <div className="bg-white/60 p-3 rounded-xl border border-indigo-50 space-y-3">
            <label className={`relative flex items-center gap-3 cursor-pointer transition-opacity ${disabled ? 'opacity-50' : ''}`}>
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${options.removeBackground ? 'bg-primary border-primary' : 'bg-white border-gray-300'}`}>
                    {options.removeBackground && (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                    )}
                </div>
                <input 
                    type="checkbox" 
                    checked={options.removeBackground}
                    onChange={() => toggleBoolean('removeBackground')}
                    disabled={disabled}
                    className="hidden"
                />
                <div className="flex flex-col">
                    <span className="text-gray-800 text-sm font-bold">إزالة/تغيير الخلفية</span>
                </div>
            </label>

            {/* Background Style Options - Visible only if removeBackground is true */}
            {options.removeBackground && (
                <div className="mr-8 animate-in fade-in slide-in-from-top-2">
                   <p className="text-xs text-gray-500 mb-2 font-medium">اختر نمط الخلفية الجديدة:</p>
                   <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {bgStyles.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => handleChange('backgroundStyle', style.id)}
                          disabled={disabled}
                          className={`
                            relative flex flex-col items-center justify-center p-2 rounded-lg border-2 text-xs font-semibold transition-all
                            ${options.backgroundStyle === style.id ? 'border-primary ring-1 ring-primary shadow-sm' : 'border-transparent hover:bg-gray-50'}
                          `}
                        >
                          <div className={`w-full h-8 rounded mb-1 shadow-inner ${style.color}`}></div>
                          <span className="text-gray-700 text-[10px] whitespace-nowrap">{style.label}</span>
                        </button>
                      ))}
                   </div>
                </div>
            )}

            {/* Sub-option: High Precision */}
            {options.removeBackground && (
                <label className={`flex items-center gap-2 mr-8 cursor-pointer mt-2 animate-in fade-in slide-in-from-top-1`}>
                    <input 
                        type="checkbox" 
                        checked={options.highPrecisionMask}
                        onChange={() => toggleBoolean('highPrecisionMask')}
                        disabled={disabled}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-purple-700 text-xs font-bold flex items-center gap-1">
                         ✂️ دقة عالية (للشعر والحواف)
                    </span>
                </label>
            )}
        </div>

        {/* Other Options */}
        <div className="space-y-2">
            <label className={`relative group flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer hover:bg-white/50`}>
            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${options.removeWatermarks ? 'bg-primary border-primary' : 'bg-white border-gray-300'}`}>
                {options.removeWatermarks && (
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
                )}
            </div>
            <input 
                type="checkbox" 
                checked={options.removeWatermarks}
                onChange={() => toggleBoolean('removeWatermarks')}
                disabled={disabled}
                className="hidden"
            />
            <div className="flex flex-col">
                <span className="text-gray-800 text-sm font-bold">إزالة العلامات المائية</span>
            </div>
            </label>

            <label className={`relative group flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer hover:bg-white/50`}>
            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${options.removeBrands ? 'bg-primary border-primary' : 'bg-white border-gray-300'}`}>
                {options.removeBrands && (
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
                )}
            </div>
            <input 
                type="checkbox" 
                checked={options.removeBrands}
                onChange={() => toggleBoolean('removeBrands')}
                disabled={disabled}
                className="hidden"
            />
            <div className="flex flex-col">
                <span className="text-gray-800 text-sm font-bold">إزالة شعارات الماركات</span>
            </div>
            </label>
        </div>
      </div>
    </div>
  );
};