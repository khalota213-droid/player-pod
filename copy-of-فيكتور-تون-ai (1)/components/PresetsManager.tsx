import React, { useState } from 'react';
import { Preset } from '../types';

interface PresetsManagerProps {
  presets: Preset[];
  onSave: (name: string) => void;
  onApply: (preset: Preset) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

export const PresetsManager: React.FC<PresetsManagerProps> = ({ 
  presets, 
  onSave, 
  onApply, 
  onDelete, 
  disabled 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  const handleSave = () => {
    if (newPresetName.trim()) {
      onSave(newPresetName.trim());
      setNewPresetName('');
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white p-4 rounded-xl border border-indigo-100 shadow-sm">
      <div 
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
          <span className="text-xl">🔖</span>
          الإعدادات المحفوظة (Presets)
        </h4>
        <div className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
             <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
           </svg>
        </div>
      </div>

      {/* Collapsible Content */}
      <div className={`space-y-4 overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
        
        {/* Input Area */}
        <div className="flex gap-2">
            <input 
                type="text" 
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="اسم الإعداد (مثلاً: شعار أحمر)"
                className="flex-grow px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                disabled={disabled}
            />
            <button 
                onClick={handleSave}
                disabled={!newPresetName.trim() || disabled}
                className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                حفظ
            </button>
        </div>

        {/* List */}
        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
            {presets.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-2">لا توجد إعدادات محفوظة بعد</p>
            ) : (
                <div className="grid grid-cols-1 gap-2">
                    {presets.map((preset) => (
                        <div key={preset.id} className="group flex items-center justify-between bg-white p-2 rounded-lg border border-gray-100 hover:border-indigo-200 transition-colors">
                            <button 
                                onClick={() => onApply(preset)}
                                className="flex-grow text-right flex items-center gap-2"
                                disabled={disabled}
                            >
                                <span className="w-2 h-2 rounded-full bg-secondary"></span>
                                <span className="text-sm font-medium text-gray-700 group-hover:text-primary transition-colors">{preset.name}</span>
                            </button>
                            <button 
                                onClick={() => onDelete(preset.id)}
                                className="text-gray-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                                title="حذف"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>

      </div>
    </div>
  );
};