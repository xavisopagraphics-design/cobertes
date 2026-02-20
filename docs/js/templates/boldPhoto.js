import { CoverTemplate, drawWrappedText, drawSafeArea } from './base.js';

function drawImageCover(ctx, image, targetWidth, targetHeight) {
  const scale = Math.max(targetWidth / image.width, targetHeight / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const x = (targetWidth - drawWidth) / 2;
  const y = (targetHeight - drawHeight) / 2;
  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

export class BoldPhotoTemplate extends CoverTemplate {
  constructor() {
    super({
      id: 'bold-photo',
      name: 'Bold Photo',
      description: 'Plantilla visual amb fotografia dominant i bloc tipografic final.',
      formatIds: [
        'book-print-6x9',
        'ebook-kindle',
        'instagram-post',
        'instagram-story',
        'youtube-thumb'
      ],
      requiresImage: true,
      controls: [
        {
          id: 'coverImage',
          type: 'file',
          label: 'Imatge principal',
          accept: 'image/*',
          required: true
        },
        {
          id: 'title',
          type: 'text',
          label: 'Titol principal',
          maxLength: 90,
          required: true,
          defaultValue: 'Nou llançament editorial'
        },
        {
          id: 'subtitle',
          type: 'textarea',
          label: 'Subtitol',
          maxLength: 120,
          rows: 2,
          defaultValue: 'Context curt amb proposta de valor'
        },
        {
          id: 'author',
          type: 'text',
          label: 'Autor',
          maxLength: 70,
          defaultValue: 'Nom Autor'
        },
        {
          id: 'overlayOpacity',
          type: 'range',
          label: 'Intensitat overlay',
          min: 20,
          max: 90,
          step: 1,
          defaultValue: 56,
          unit: '%'
        },
        {
          id: 'panelColor',
          type: 'color',
          label: 'Color bloc text',
          defaultValue: '#11131c'
        },
        {
          id: 'textColor',
          type: 'color',
          label: 'Color text',
          defaultValue: '#f8f7f1'
        }
      ]
    });
  }

  runTemplateChecks(state, format, assets) {
    const checks = [];
    if (!assets.coverImage) {
      checks.push({
        key: 'image',
        ok: false,
        label: 'Imatge principal carregada',
        detail: 'Aquesta plantilla requereix una fotografia principal.'
      });
    }

    if (assets.coverImage && format.height > format.width) {
      const portraitScore = assets.coverImage.height / assets.coverImage.width;
      checks.push({
        key: 'orientation',
        ok: portraitScore > 1,
        label: 'Relacio d aspecte de foto',
        detail: portraitScore > 1
          ? 'La foto te orientacio vertical.'
          : 'Per formats verticals, una foto vertical evita retalls agressius.'
      });
    }

    return checks;
  }

  render({ ctx, format, state, assets, debugSafeArea = false }) {
    const { width, height, safeMargin } = format;
    const panelTop = Math.round(height * (format.width > format.height ? 0.48 : 0.58));

    ctx.save();
    ctx.fillStyle = '#0d0f17';
    ctx.fillRect(0, 0, width, height);

    if (assets.coverImage) {
      drawImageCover(ctx, assets.coverImage, width, panelTop + Math.round(height * 0.04));
    }

    const overlayOpacity = Math.max(0.2, Math.min((state.overlayOpacity || 56) / 100, 0.9));
    const overlay = ctx.createLinearGradient(0, 0, 0, panelTop + Math.round(height * 0.08));
    overlay.addColorStop(0, `rgba(0, 0, 0, ${overlayOpacity * 0.2})`);
    overlay.addColorStop(1, `rgba(0, 0, 0, ${overlayOpacity})`);
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, panelTop + Math.round(height * 0.08));

    ctx.fillStyle = state.panelColor || '#11131c';
    ctx.fillRect(0, panelTop, width, height - panelTop);

    const titleSize = Math.max(34, Math.round(width * (format.width > format.height ? 0.08 : 0.095)));
    const subtitleSize = Math.max(18, Math.round(width * 0.035));
    const authorSize = Math.max(18, Math.round(width * 0.038));
    const textX = safeMargin;
    const textWidth = width - (safeMargin * 2);
    const titleY = panelTop + safeMargin;

    ctx.fillStyle = state.textColor || '#f8f7f1';
    ctx.font = `700 ${titleSize}px "Fraunces", Georgia, serif`;
    const titleBlock = drawWrappedText({
      ctx,
      text: state.title || '',
      x: textX,
      y: titleY,
      maxWidth: textWidth,
      lineHeight: Math.round(titleSize * 1.08),
      maxLines: format.height > format.width ? 3 : 2
    });

    ctx.font = `500 ${subtitleSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = 'rgba(248, 247, 241, 0.86)';
    drawWrappedText({
      ctx,
      text: state.subtitle || '',
      x: textX,
      y: titleY + titleBlock.height + Math.round(safeMargin * 0.45),
      maxWidth: textWidth,
      lineHeight: Math.round(subtitleSize * 1.25),
      maxLines: 3
    });

    ctx.font = `700 ${authorSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = state.textColor || '#f8f7f1';
    ctx.fillText(state.author || '', textX, height - safeMargin + Math.round(authorSize * 0.3));

    if (debugSafeArea) {
      drawSafeArea({ ctx, width, height, safeMargin });
    }

    ctx.restore();
  }
}
