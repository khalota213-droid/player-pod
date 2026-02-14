export interface GenerationState {
  originalImage: string | null;
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
}

export enum CartoonStyle {
  FLAT_VECTOR = 'flat_vector',
  LINE_ART = 'line_art',
  GEOMETRIC_ABSTRACTION = 'geometric_abstraction',
  PIXAR_3D = 'pixar_3d',
  ANIME = 'anime',
  COMIC_BOOK = 'comic_book',
  GTA_STYLE = 'gta_style',
  SPORTS_ILLUSTRATION = 'sports_illustration',
  CYBERPUNK = 'cyberpunk',
  GOTHIC_FANTASY = 'gothic_fantasy',
  WATERCOLOR = 'watercolor'
}

export enum BackgroundStyle {
  WHITE = 'white',
  TRANSPARENT = 'transparent', // Note: AI generates white/solid, client handles transparency or user expects white
  GRADIENT_COOL = 'gradient_cool',
  GRADIENT_WARM = 'gradient_warm',
  PATTERN = 'pattern',
  SOFT_PASTEL = 'soft_pastel', // New
  TECH_GRID = 'tech_grid' // New
}

export interface StyleOption {
  id: CartoonStyle;
  label: string;
  description: string;
  icon: string;
  tooltip?: string;
}

export interface CleanupOptions {
  removeBackground: boolean;
  backgroundStyle: BackgroundStyle;
  highPrecisionMask: boolean;
  removeWatermarks: boolean;
  removeBrands: boolean;
}

export interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
}

export interface Preset {
  id: string;
  name: string;
  settings: {
    style: CartoonStyle;
    intensity: number;
    cleanup: CleanupOptions;
    adjustments: ImageAdjustments;
    isUpscale: boolean;
  };
}