import React from 'react';
import { CartoonStyle, StyleOption } from '../types';

interface StyleSelectorProps {
  selectedStyle: CartoonStyle;
  onSelect: (style: CartoonStyle) => void;
  disabled?: boolean;
}

const styles: StyleOption[] = [
  { 
    id: CartoonStyle.FLAT_VECTOR, 
    label: 'فيكتور مسطح', 
    description: 'خطوط واضحة، ألوان مسطحة، أيقوني',
    icon: '🎨',
    tooltip: 'مثالي للشعارات والأيقونات. يعتمد على خطوط نظيفة وألوان صلبة بدون تدرجات معقدة.'
  },
  { 
    id: CartoonStyle.LINE_ART, 
    label: 'رسم خطي', 
    description: 'خطوط سوداء، بدون تعبئة، مينيمالي',
    icon: '✒️',
    tooltip: 'تحويل الصورة إلى رسم خطي (Line Art) بسيط وأنيق. مثالي للطباعة، الليزر، أو كتب التلوين.'
  },
  {
    id: CartoonStyle.GEOMETRIC_ABSTRACTION,
    label: 'تجريد هندسي',
    description: 'أشكال هندسية، ألوان محدودة',
    icon: '🔷',
    tooltip: 'تحويل الصورة إلى تكوين هندسي تجريدي باستخدام أشكال نظيفة وحادة وألوان مسطحة.'
  },
  { 
    id: CartoonStyle.SPORTS_ILLUSTRATION, 
    label: 'رسم رياضي', 
    description: 'شبه واقعي، ألوان زاهية، ديناميكي',
    icon: '🏀',
    tooltip: 'ستايل الرسوم الرياضية الرقمية. يجمع بين الواقعية واللمسة الكرتونية مع ألوان مشبعة وخطوط محددة.'
  },
  { 
    id: CartoonStyle.GTA_STYLE, 
    label: 'GTA ستايل', 
    description: 'رسم رقمي واقعي، تظليل قوي',
    icon: '😎',
    tooltip: 'يحاكي شاشات تحميل لعبة GTA. يتميز بظلال قوية وخطوط عريضة وملامح درامية.'
  },
  { 
    id: CartoonStyle.PIXAR_3D, 
    label: 'ثلاثي الأبعاد', 
    description: 'نمط أفلام الرسوم المتحركة الحديثة',
    icon: '🧊',
    tooltip: 'رسوم ثلاثية الأبعاد ناعمة تشبه أفلام ديزني وبيكسار. إضاءة متقنة وتفاصيل لطيفة.'
  },
  { 
    id: CartoonStyle.ANIME, 
    label: 'أنيمي ياباني', 
    description: 'عيون كبيرة، تظليل خلوي، درامي',
    icon: '🗾',
    tooltip: 'ستايل الرسوم المتحركة اليابانية الكلاسيكي. يتميز بعيون معبرة وتظليل "Cell Shading".'
  },
  { 
    id: CartoonStyle.COMIC_BOOK, 
    label: 'كوميكس', 
    description: 'نقاط، حبر أسود ثقيل، ألوان بوب',
    icon: '💥',
    tooltip: 'ستايل القصص المصورة الغربية. يتميز بتأثيرات الحبر الأسود والنقاط اللونية (Halftones).'
  },
  { 
    id: CartoonStyle.CYBERPUNK, 
    label: 'سايبربانك نيون', 
    description: 'مستقبلي، أضواء نيون، خيال علمي',
    icon: '🤖',
    tooltip: 'ستايل مستقبلي بلمسات نيون ساطعة وأجواء تكنولوجية داكنة (Dark Sci-Fi).'
  },
  { 
    id: CartoonStyle.GOTHIC_FANTASY, 
    label: 'خيال قوطي', 
    description: 'غامض، مظلم، سحري',
    icon: '🏰',
    tooltip: 'ستايل خيالي مظلم (Dark Fantasy). يتميز بإضاءة درامية، ألوان داكنة، وتفاصيل دقيقة غامضة.'
  },
  { 
    id: CartoonStyle.WATERCOLOR, 
    label: 'ألوان مائية', 
    description: 'ناعم، ضربات فرشاة، فني',
    icon: '🖌️',
    tooltip: 'يحاكي الرسم اليدوي بالألوان المائية. ألوان ناعمة متداخلة ومظهر فني حالم.'
  },
];

export const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedStyle, onSelect, disabled }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
      {styles.map((style) => (
        <button
          key={style.id}
          onClick={() => onSelect(style.id)}
          disabled={disabled}
          className={`
            relative group flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200
            ${selectedStyle === style.id 
              ? 'border-primary bg-primary/10 scale-105 shadow-md' 
              : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {/* Tooltip */}
          <div className="absolute bottom-full mb-3 left-1/2 transform -translate-x-1/2 w-48 bg-gray-800 text-white text-xs rounded-lg p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 shadow-xl leading-relaxed hidden md:block">
            {style.tooltip}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
          </div>

          <span className="text-3xl mb-2">{style.icon}</span>
          <span className="font-bold text-gray-800 text-sm">{style.label}</span>
          <span className="text-xs text-gray-500 text-center mt-1">{style.description}</span>
          
          {selectedStyle === style.id && (
            <div className="absolute -top-2 -right-2 bg-primary text-white rounded-full p-1 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};