export const FORMAT_PROFILES = [
  {
    id: 'book-print-6x9',
    name: 'Llibre impres 6x9',
    description: 'Portada vertical per impressio amb marge de seguretat i sangrat.',
    channels: ['print', 'bookstore'],
    width: 1800,
    height: 2700,
    dpi: 300,
    bleed: 36,
    safeMargin: 130,
    criteria: {
      titleMin: 6,
      titleMax: 60,
      subtitleMax: 110,
      minContrast: 4.5,
      minImageWidth: 1500,
      minImageHeight: 2200
    }
  },
  {
    id: 'ebook-kindle',
    name: 'eBook Kindle',
    description: 'Format digital per botiga online i miniatura en marketplace.',
    channels: ['ebook', 'marketplace'],
    width: 1600,
    height: 2560,
    dpi: 300,
    bleed: 0,
    safeMargin: 110,
    criteria: {
      titleMin: 4,
      titleMax: 50,
      subtitleMax: 90,
      minContrast: 4.5,
      minImageWidth: 1400,
      minImageHeight: 2200
    }
  },
  {
    id: 'instagram-post',
    name: 'Instagram Post',
    description: 'Portada quadrada per feed i campanyes visuals.',
    channels: ['social'],
    width: 1080,
    height: 1080,
    dpi: 72,
    bleed: 0,
    safeMargin: 90,
    criteria: {
      titleMin: 3,
      titleMax: 38,
      subtitleMax: 70,
      minContrast: 4,
      minImageWidth: 1080,
      minImageHeight: 1080
    }
  },
  {
    id: 'instagram-story',
    name: 'Instagram Story',
    description: 'Format vertical curt per stories i promocions de llancament.',
    channels: ['social', 'ads'],
    width: 1080,
    height: 1920,
    dpi: 72,
    bleed: 0,
    safeMargin: 100,
    criteria: {
      titleMin: 3,
      titleMax: 34,
      subtitleMax: 80,
      minContrast: 4,
      minImageWidth: 1080,
      minImageHeight: 1920
    }
  },
  {
    id: 'youtube-thumb',
    name: 'YouTube Thumbnail',
    description: 'Miniatura horizontal amb text curt i alt impacte.',
    channels: ['video', 'social'],
    width: 1280,
    height: 720,
    dpi: 72,
    bleed: 0,
    safeMargin: 70,
    criteria: {
      titleMin: 3,
      titleMax: 42,
      subtitleMax: 42,
      minContrast: 4,
      minImageWidth: 1280,
      minImageHeight: 720
    }
  },
  {
    id: 'linkedin-banner',
    name: 'LinkedIn Banner',
    description: 'Capcalera panoramica per marca personal o empresa.',
    channels: ['branding', 'social'],
    width: 1584,
    height: 396,
    dpi: 72,
    bleed: 0,
    safeMargin: 40,
    criteria: {
      titleMin: 3,
      titleMax: 44,
      subtitleMax: 80,
      minContrast: 4.5,
      minImageWidth: 1584,
      minImageHeight: 396
    }
  }
];

export function getFormatById(formatId) {
  return FORMAT_PROFILES.find((format) => format.id === formatId) || null;
}
