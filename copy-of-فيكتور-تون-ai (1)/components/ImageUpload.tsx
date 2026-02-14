import React, { useState, useRef } from 'react';
import { Button } from './Button';

interface ImageUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  disabled?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('الرجاء اختيار ملف صورة صالح (JPG, PNG, WEBP)');
      return;
    }

    // Limit size mostly for base64 string handling performance in browser
    if (file.size > 5 * 1024 * 1024) {
      alert('حجم الصورة كبير جداً. الرجاء اختيار صورة أقل من 5 ميجابايت.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      onImageSelected(result, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`
        w-full border-3 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all duration-300
        ${isDragging 
          ? 'border-primary bg-primary/5 scale-[1.02]' 
          : 'border-gray-300 hover:border-primary/50 hover:bg-gray-50'
        }
        ${disabled ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="bg-indigo-100 p-4 rounded-full mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">ارفع صورتك هنا</h3>
      <p className="text-gray-500 mb-6 max-w-sm">اسحب الصورة وأفلتها هنا، أو اضغط للبحث في جهازك. ندعم JPG و PNG.</p>
      
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        disabled={disabled}
      />
      
      <Button 
        onClick={() => fileInputRef.current?.click()} 
        variant="outline"
        disabled={disabled}
      >
        اختر صورة من الجهاز
      </Button>
    </div>
  );
};