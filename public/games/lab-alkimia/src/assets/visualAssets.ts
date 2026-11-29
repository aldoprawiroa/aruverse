import { PresetId } from '../engine/presets';

export interface VisualAsset {
  src: string;
  alt: string;
  fallbackGradient: string;
}

export const BRAND_CREST_ASSET: VisualAsset = {
  src: './src/assets/images/lab_emblem_crest_1795864095371.jpg',
  alt: 'Emblem Krusibel Alkimia Lab Alkimia',
  fallbackGradient: 'radial-gradient(circle at 50% 45%, #f59e0b 0%, #451a03 55%, #07090e 100%)',
};

export const THERMAL_LENS_ASSET: VisualAsset = {
  src: './src/assets/images/thermal_sensor_emblem_1795864100753.jpg',
  alt: 'Lensa Sensor Kamera Termal Inframerah',
  fallbackGradient: 'radial-gradient(circle at 45% 45%, #38bdf8 0%, #f59e0b 45%, #0b0f18 100%)',
};

export const PRESET_THUMBNAILS: Record<PresetId, VisualAsset> = {
  volcano: {
    src: './src/assets/images/preset_volcano_1795864097591.jpg',
    alt: 'Diorama Gunung Berapi & Danau',
    fallbackGradient: 'linear-gradient(135deg, #7c2d12 0%, #0f172a 55%, #0369a1 100%)',
  },
  acid_c4: {
    src: './src/assets/images/preset_acid_c4_1795864097157.jpg',
    alt: 'Diorama Lab Asam & Sirkuit C4',
    fallbackGradient: 'linear-gradient(135deg, #365314 0%, #0f172a 55%, #0e7490 100%)',
  },
  rain_garden: {
    src: './src/assets/images/preset_rain_garden_1795864098702.jpg',
    alt: 'Diorama Taman Hujan & Petir',
    fallbackGradient: 'linear-gradient(135deg, #064e3b 0%, #0f172a 55%, #1d4ed8 100%)',
  },
  lava_nitrogen: {
    src: './src/assets/images/preset_lava_nitrogen_1795864100019.jpg',
    alt: 'Diorama Benturan Lava vs Nitrogen Cair',
    fallbackGradient: 'linear-gradient(135deg, #9a3412 0%, #0f172a 50%, #0284c7 100%)',
  },
};
