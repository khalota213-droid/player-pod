import React, { useState, useEffect } from 'react';
import { CartoonStyle, GenerationState, CleanupOptions, ImageAdjustments, BackgroundStyle, Preset } from './types';
import { generateCartoonImage, generateSvgCode } from './services/geminiService';
import { ImageUpload } from './components/ImageUpload';
import { StyleSelector } from './components/StyleSelector';
import { CleanupSettings } from './components/CleanupSettings';
import { IntensityControl } from './components/IntensityControl';
import { Button } from './components/Button';
import { ImageAdjustmentsControl } from './components/ImageAdjustmentsControl';
import { PresetsManager } from './components/PresetsManager';

const App: React.FC = () => {
  const [state, setState] = useState<GenerationState>({
    originalImage: null,
    generatedImage: null,
    isLoading: false,
    error: null,
  });

  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<CartoonStyle>(CartoonStyle.FLAT_VECTOR);
  const [intensity, setIntensity] = useState<number>(75);
  const [isUpscale, setIsUpscale] = useState<boolean>(false);
  const [isVectorizing, setIsVectorizing] = useState<boolean>(false);
  const [cleanupOptions, setCleanupOptions] = useState<CleanupOptions>({
    removeBackground: false,
    backgroundStyle: BackgroundStyle.WHITE,
    highPrecisionMask: false,
    removeWatermarks: true, 
    removeBrands: false,
  });

  const [adjustments, setAdjustments] = useState<ImageAdjustments>({
    brightness: 100,
    contrast: 100,
    saturation: 100
  });

  const [presets, setPresets] = useState<Preset[]>([]);

  const [loadingProgress, setLoadingProgress] = useState(0);

  // Load presets from localStorage
  useEffect(() => {
    const savedPresets = localStorage.getItem('cartoonPresets');
    if (savedPresets) {
      try {
        setPresets(JSON.parse(savedPresets));
      } catch (e) {
        console.error("Failed to parse presets", e);
      }
    }
  }, []);

  // Persist presets
  useEffect(() => {
    localStorage.setItem('cartoonPresets', JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (state.isLoading) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) return prev + 0.5 > 95 ? 95 : prev + 0.5;
          return prev + 2;
        });
      }, 200);
    } else {
      setLoadingProgress(100);
    }
    return () => clearInterval(interval);
  }, [state.isLoading]);

  const handleImageSelected = (base64: string, mimeType: string) => {
    setState(prev => ({ 
      ...prev, 
      originalImage: base64, 
      generatedImage: null, 
      error: null 
    }));
    setImageMimeType(mimeType);
  };

  const handleGenerate = async () => {
    if (!state.originalImage) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    // Note: We do NOT reset adjustments here anymore if the user has applied a preset with adjustments, 
    // but typically generating a new image might warrant a reset unless we want to keep them.
    // For now, let's keep adjustments persistent across re-generations to allow tweaking.
    // setAdjustments({ brightness: 100, contrast: 100, saturation: 100 }); 

    try {
      const result = await generateCartoonImage(
        state.originalImage, 
        imageMimeType, 
        selectedStyle,
        cleanupOptions,
        intensity,
        isUpscale
      );
      setState(prev => ({ ...prev, generatedImage: result, isLoading: false }));
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: error.message || 'حدث خطأ غير متوقع' 
      }));
    }
  };

  const handleReset = () => {
    setState({
      originalImage: null,
      generatedImage: null,
      isLoading: false,
      error: null
    });
    setImageMimeType('');
    setAdjustments({ brightness: 100, contrast: 100, saturation: 100 });
  };

  // Presets Handlers
  const handleSavePreset = (name: string) => {
    const newPreset: Preset = {
      id: Date.now().toString(),
      name,
      settings: {
        style: selectedStyle,
        intensity,
        cleanup: { ...cleanupOptions },
        adjustments: { ...adjustments },
        isUpscale
      }
    };
    setPresets(prev => [newPreset, ...prev]);
  };

  const handleApplyPreset = (preset: Preset) => {
    setSelectedStyle(preset.settings.style);
    setIntensity(preset.settings.intensity);
    setCleanupOptions({ ...preset.settings.cleanup });
    setAdjustments({ ...preset.settings.adjustments });
    setIsUpscale(preset.settings.isUpscale);
  };

  const handleDeletePreset = (id: string) => {
    setPresets(prev => prev.filter(p => p.id !== id));
  };

  const getProcessedImage = (src: string, format: 'image/png' | 'image/jpeg'): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = src;
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.filter = `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`;
        
        if (format === 'image/jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL(format, format === 'image/jpeg' ? 0.9 : undefined));
      };
      img.onerror = (e) => reject(e);
    });
  };

  const handleDownloadPNG = async () => {
    if (!state.generatedImage) return;
    try {
      const processedUrl = await getProcessedImage(state.generatedImage, 'image/png');
      const link = document.createElement('a');
      link.href = processedUrl;
      link.download = 'cartoon-art.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Error processing image for download", e);
    }
  };

  const handleDownloadJPEG = async () => {
    if (!state.generatedImage) return;
    try {
      const processedUrl = await getProcessedImage(state.generatedImage, 'image/jpeg');
      const link = document.createElement('a');
      link.href = processedUrl;
      link.download = 'cartoon-art.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Error processing image for download", e);
    }
  };

  const handleDownloadEmbeddedSVG = async () => {
    if (!state.generatedImage) return;
    
    try {
      const processedUrl = await getProcessedImage(state.generatedImage, 'image/png');
      const img = new Image();
      img.src = processedUrl;
      img.onload = () => {
        const svgContent = `
          <svg width="${img.width}" height="${img.height}" xmlns="http://www.w3.org/2000/svg">
            <image href="${processedUrl}" height="${img.height}" width="${img.width}" />
          </svg>
        `;
        const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cartoon-art-embed.svg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      };
    } catch (e) {
      console.error("Error processing image for download", e);
    }
  };

  const handleDownloadVectorSVG = async () => {
    if (!state.generatedImage) return;
    
    setIsVectorizing(true);
    try {
        const processedUrl = await getProcessedImage(state.generatedImage, 'image/png');
        const svgCode = await generateSvgCode(processedUrl);
        const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cartoon-art-vector.svg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (e: any) {
        console.error("Error vectorizing", e);
        alert("تعذر تحويل الصورة إلى فيكتور (مسارات). " + (e.message || ""));
    } finally {
        setIsVectorizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-primary to-secondary p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">
              فيكتور<span className="text-primary">تون</span> AI
            </h1>
          </div>
          <div className="text-sm text-gray-500 hidden md:block">
            مدعوم بواسطة Google Gemini 2.5
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* Hero Section */}
          <div className="text-center space-y-4 mb-8">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              حول صورك إلى <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">رسومات كرتونية</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              حوّل أي صورة إلى لوحة فنية بأسلوب الفيكتور أو الأنمي أو ثلاثي الأبعاد.
            </p>
          </div>

          {/* Error Banner */}
          {state.error && (
            <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded-lg flex items-center shadow-sm max-w-4xl mx-auto">
              <svg className="h-6 w-6 text-red-500 ml-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700">{state.error}</p>
            </div>
          )}
          
          {/* Two-Column Layout */}
          <div className="grid lg:grid-cols-2 gap-8 items-start relative">
            
            {/* Left Column: Input & Settings */}
            <div className="space-y-6 lg:sticky lg:top-24">
              
              {/* Card 1: Upload */}
              <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
                <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
                  <span className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm">1</span>
                  <h3 className="text-xl font-bold text-gray-800">ارفع الصورة</h3>
                </div>
                
                {state.originalImage ? (
                  <div className="relative group rounded-2xl overflow-hidden border-2 border-gray-200 bg-gray-50">
                    <img src={state.originalImage} alt="Original" className="w-full h-auto max-h-[400px] object-contain mx-auto" />
                    <button 
                      onClick={handleReset}
                      className="absolute top-2 left-2 bg-white/90 text-red-500 p-2 rounded-full shadow-lg hover:bg-red-50 transition-colors z-10"
                      title="حذف الصورة"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <div className="absolute bottom-0 right-0 bg-gray-900/70 text-white text-xs px-3 py-1 rounded-tl-lg font-medium">الأصلية</div>
                  </div>
                ) : (
                  <ImageUpload onImageSelected={handleImageSelected} disabled={state.isLoading} />
                )}
              </div>

              {/* Card 2: Settings */}
              <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <span className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm">2</span>
                  <h3 className="text-xl font-bold text-gray-800">إعدادات التحويل</h3>
                </div>
                
                <div className="space-y-6">
                    {/* Presets Manager */}
                    <PresetsManager 
                        presets={presets}
                        onSave={handleSavePreset}
                        onApply={handleApplyPreset}
                        onDelete={handleDeletePreset}
                        disabled={state.isLoading}
                    />

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-3">اختر الستايل</label>
                        <StyleSelector 
                            selectedStyle={selectedStyle} 
                            onSelect={setSelectedStyle} 
                            disabled={state.isLoading} 
                        />
                    </div>

                    <IntensityControl 
                        value={intensity} 
                        onChange={setIntensity} 
                        disabled={state.isLoading} 
                    />

                    <CleanupSettings
                        options={cleanupOptions}
                        onChange={setCleanupOptions}
                        disabled={state.isLoading}
                    />

                    {/* Upscale Toggle */}
                    <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 p-4 rounded-xl border border-violet-100 flex items-center justify-between hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-colors ${isUpscale ? 'bg-gradient-to-tr from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-300' : 'bg-gray-300'}`}>
                                8x
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 text-sm">Ultra Upscale</h4>
                                <p className="text-xs text-gray-500">جودة 4K فائقة الوضوح (أبطأ قليلاً)</p>
                            </div>
                        </div>
                        
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={isUpscale}
                                onChange={(e) => setIsUpscale(e.target.checked)}
                                disabled={state.isLoading}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                        </label>
                    </div>

                    <Button 
                        onClick={handleGenerate} 
                        disabled={!state.originalImage || state.isLoading} 
                        className="w-full py-4 text-lg shadow-xl hover:shadow-2xl transition-all"
                    >
                        {state.isLoading ? 'جاري التحويل...' : isUpscale ? 'تحويل بدقة فائقة 🚀' : 'تحويل إلى كرتون ✨'}
                    </Button>
                </div>
              </div>
            </div>

            {/* Right Column: Result */}
            <div className="space-y-6 lg:sticky lg:top-24">
                <div className="bg-white p-6 rounded-3xl shadow-xl shadow-gray-100 border border-gray-100 min-h-[500px] flex flex-col h-full">
                   <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
                      <span className="bg-secondary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm">3</span>
                      <h3 className="text-xl font-bold text-gray-800">النتيجة</h3>
                    </div>

                  <div className="flex-grow flex items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 relative overflow-hidden w-full min-h-[400px]">
                    {state.generatedImage ? (
                      <div className="w-full h-full relative group">
                        <img 
                          src={state.generatedImage} 
                          alt="Generated Cartoon" 
                          className="w-full h-full object-contain transition-all duration-300"
                          style={{
                              filter: `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`
                          }}
                        />
                        {/* Hover Overlay with Download Options */}
                        <div className={`absolute inset-0 bg-black/60 transition-all duration-300 flex flex-col items-center justify-center gap-4 backdrop-blur-sm z-20 ${isVectorizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          {isVectorizing ? (
                             <div className="text-center text-white p-4 animate-pulse">
                                <svg className="w-12 h-12 text-white animate-spin mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <h3 className="text-xl font-bold">جاري تحويل الصورة إلى فيكتور...</h3>
                                <p className="text-sm opacity-80 mt-1">يقوم الذكاء الاصطناعي برسم المسارات (Paths)</p>
                             </div>
                          ) : (
                            <div className="text-center w-full px-4">
                                <h4 className="text-white font-bold text-2xl mb-4">تحميل النتيجة</h4>
                                <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                                    <button 
                                    onClick={handleDownloadPNG}
                                    className="bg-white hover:bg-gray-100 text-gray-900 px-4 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2"
                                    title="تحميل كصورة PNG"
                                    >
                                    <span className="text-xs font-black bg-gray-200 px-1 rounded text-gray-700">PNG</span>
                                    </button>

                                    <button 
                                    onClick={handleDownloadJPEG}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2"
                                    title="تحميل كصورة JPG"
                                    >
                                    <span className="text-xs font-black bg-blue-800/50 px-1 rounded text-white">JPG</span>
                                    </button>
                                    
                                    <button 
                                    onClick={handleDownloadEmbeddedSVG}
                                    className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2 border border-gray-600 col-span-2"
                                    title="SVG يحتوي على الصورة (Embedded)"
                                    >
                                    <span className="text-xs font-black bg-gray-600 px-1 rounded text-white">SVG</span>
                                    <span className="text-sm">Embedded</span>
                                    </button>

                                    <button 
                                    onClick={handleDownloadVectorSVG}
                                    className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-4 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2 border border-primary/50 ring-2 ring-primary/30 col-span-2"
                                    title="تحويل الذكاء الاصطناعي إلى مسارات حقيقية"
                                    >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    <span>Vectorize (Beta)</span>
                                    </button>
                                </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                         {state.isLoading && state.originalImage ? (
                            <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-gray-900/5 rounded-2xl">
                               {/* Blurred Background Image */}
                               <img 
                                 src={state.originalImage} 
                                 className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110"
                                 alt="Processing Background"
                               />
                               
                               {/* Scanning Effect */}
                               <div className="absolute inset-0 w-full h-full overflow-hidden">
                                  <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_25px_rgba(99,102,241,0.8)] animate-scan"></div>
                               </div>

                               {/* Loading Card */}
                               <div className="relative z-10 bg-white/60 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white/50 flex flex-col items-center w-full max-w-xs mx-4">
                                  
                                  <div className="relative mb-6">
                                    <svg className="w-20 h-20 text-primary animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center font-black text-gray-700">
                                        {Math.round(loadingProgress)}%
                                    </div>
                                  </div>

                                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-4">
                                      <div 
                                          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300 ease-out"
                                          style={{ width: `${loadingProgress}%` }}
                                      ></div>
                                  </div>

                                  <p className="font-bold text-gray-800 text-lg mb-1">{isUpscale ? 'جاري التوليد بدقة فائقة...' : 'جاري المعالجة...'}</p>
                                  <p className="text-gray-600 text-xs text-center">{isUpscale ? 'قد يستغرق هذا وقتاً أطول قليلاً للحصول على تفاصيل 4K' : 'يقوم الذكاء الاصطناعي برسم الصورة الآن'}</p>
                                </div>
                            </div>
                         ) : (
                            <div className="text-center p-8">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mb-4 opacity-50 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <p className="text-gray-400 font-medium">ستظهر النتيجة هنا بعد المعالجة</p>
                            </div>
                         )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Adjustments Control (Only visible when image exists) */}
                {state.generatedImage && (
                    <ImageAdjustmentsControl 
                        adjustments={adjustments} 
                        onChange={setAdjustments} 
                    />
                )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
           <p>© {new Date().getFullYear()} فيكتور-تون AI. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;