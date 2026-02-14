import React from 'react';
import { ImageAdjustments } from '../types';

interface ImageAdjustmentsControlProps {
  adjustments: ImageAdjustments;
  onChange: (adjustments: ImageAdjustments) => void;
  disabled?: boolean;
}

export const ImageAdjustmentsControl: React.FC<ImageAdjustmentsControlProps> = ({ adjustments, onChange, disabled }) => {
  const handleChange = (key: keyof ImageAdjustments, value: number) => {
    onChange({ ...adjustments, [key]: value });
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
        <span className="text-xl">🎨</span>
        تعديل الألوان
      </h4>
      
      <div className="space-y-5">
        {/* Brightness */}
        <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-gray-600">
                <span className="flex items-center gap-1">☀️ السطوع</span>
                <span>{adjustments.brightness}%</span>
            </div>
            <input
                type="range"
                min="0"
                max="200"
                value={adjustments.brightness}
                onChange={(e) => handleChange('brightness', Number(e.target.value))}
                disabled={disabled}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-secondary transition-colors"
            />
        </div>

        {/* Contrast */}
        <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-gray-600">
                <span className="flex items-center gap-1">🌗 التباين</span>
                <span>{adjustments.contrast}%</span>
            </div>
             <input
                type="range"
                min="0"
                max="200"
                value={adjustments.contrast}
                onChange={(e) => handleChange('contrast', Number(e.target.value))}
                disabled={disabled}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-secondary transition-colors"
            />
        </div>

        {/* Saturation */}
        <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-gray-600">
                <span className="flex items-center gap-1">💧 التشبع</span>
                <span>{adjustments.saturation}%</span>
            </div>
             <input
                type="range"
                min="0"
                max="200"
                value={adjustments.saturation}
                onChange={(e) => handleChange('saturation', Number(e.target.value))}
                disabled={disabled}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-secondary transition-colors"
            />
        </div>
        
        <div className="pt-2 border-t border-gray-100">
          <button 
              onClick={() => onChange({ brightness: 100, contrast: 100, saturation: 100 })}
              className="text-xs text-primary hover:text-secondary font-semibold transition-colors w-full text-center py-1"
              disabled={disabled}
          >
              إعادة تعيين الألوان
          </button>
        </div>
      </div>
    </div>
  );
};