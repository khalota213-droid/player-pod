import React, { useState, useRef } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { Button } from './Button';

interface ImageCropperProps {
  imageSrc: string;
  onConfirm: (croppedImage: string) => void;
  onCancel: () => void;
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
}

export const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onConfirm, onCancel }) => {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);
  
  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    // Default to a 90% crop centered
    const newCrop = centerCrop(
      {
        unit: '%',
        width: 90,
        height: 90
      },
      width,
      height
    );
    setCrop(newCrop);
  }

  const getCroppedImg = (image: HTMLImageElement, crop: PixelCrop): string => {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    // Handle high pixel density displays
    const pixelRatio = window.devicePixelRatio;
    
    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;
    
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return '';

    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    
    // Convert to PNG to ensure high quality and compatibility
    return canvas.toDataURL('image/png');
  };

  const handleConfirm = () => {
    if (completedCrop && imgRef.current) {
        // Ensure we have a valid crop area
        if (completedCrop.width > 0 && completedCrop.height > 0) {
            const croppedBase64 = getCroppedImg(imgRef.current, completedCrop);
            onConfirm(croppedBase64);
        } else {
            // If crop is somehow invalid or 0 size, use original
            onConfirm(imageSrc);
        }
    } else {
        onConfirm(imageSrc);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4 bg-gray-900/95 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full h-full md:h-[95vh] md:max-w-7xl md:rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b bg-white z-20 shrink-0">
            <h3 className="text-xl md:text-2xl font-black text-gray-800 flex items-center gap-2">
                <span className="text-primary">✂️</span> قص الصورة
            </h3>
            <button 
                onClick={onCancel}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        
        {/* Image Area - Flexible and Centered */}
        <div className="flex-1 bg-gray-50 relative overflow-hidden flex items-center justify-center p-4">
             <ReactCrop 
                crop={crop} 
                onChange={(_, percentCrop) => setCrop(percentCrop)} 
                onComplete={(c) => setCompletedCrop(c)}
                className="max-h-full max-w-full shadow-2xl"
            >
                <img 
                    ref={imgRef} 
                    src={imageSrc} 
                    onLoad={onImageLoad} 
                    alt="Crop me" 
                    className="max-h-[calc(100vh-180px)] md:max-h-[calc(95vh-180px)] w-auto object-contain block mx-auto" 
                    crossOrigin="anonymous"
                />
            </ReactCrop>
        </div>
        
        {/* Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-6 py-4 border-t bg-white z-20 shrink-0">
           <p className="text-gray-500 text-sm hidden md:block">
             حدد المنطقة المطلوبة للتحويل.
           </p>
           <div className="flex gap-3 w-full md:w-auto">
                <Button variant="outline" onClick={onCancel} className="flex-1 md:flex-none justify-center">
                    إلغاء
                </Button>
                <Button onClick={handleConfirm} className="flex-1 md:flex-none justify-center">
                    تأكيد القص
                </Button>
           </div>
        </div>
      </div>
    </div>
  );
};