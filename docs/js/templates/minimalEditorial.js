import { CoverTemplate, drawWrappedText } from './base.js';

export class MinimalEditorialTemplate extends CoverTemplate {
  constructor() {
    super({
      id: 'minimal-editorial',
      name: 'Minimal Editorial',
      description: 'Composicio tipografica neta amb banda superior i contrast fort.',
      formatIds: [
        'book-print-6x9',
        'ebook-kindle',
        'instagram-post',
        'instagram-story',
        'youtube-thumb',
        'linkedin-banner'
      ],
      requiresImage: false,
      controls: [
        {
          id: 'title',
          type: 'text',
          label: 'Titol principal',
          maxLength: 90,
          required: true,
          defaultValue: 'Titulo de mostra'
        },
        {
          id: 'subtitle',
          type: 'textarea',
          label: 'Subtitol',
          maxLength: 130,
          rows: 2,
          defaultValue: 'Subtitol opcional amb context de venda'
        },
        {
          id: 'author',
          type: 'text',
          label: 'Autor',
          maxLength: 70,
          defaultValue: 'Nom Autor'
        },
        {
          id: 'bgColor',
          type: 'color',
          label: 'Color base',
          defaultValue: '#101423'
        },
        {
          id: 'accentColor',
          type: 'color',
          label: 'Color accent',
          defaultValue: '#ff6434'
        },
        {
          id: 'textColor',
          type: 'color',
          label: 'Color text',
          defaultValue: '#f7f4ef'
        },
        {
          id: 'titleScale',
          type: 'range',
          label: 'Escala titol',
          min: 80,
          max: 150,
          step: 1,
          defaultValue: 100,
          unit: '%'
        }
      ]
    });
  }

  render({ ctx, format, state }) {
    const { width, height, safeMargin } = format;
    const title = state.title || '';
    const subtitle = state.subtitle || '';
    const author = state.author || '';

    ctx.save();

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, state.bgColor || '#111');
    gradient.addColorStop(1, '#1d2e4f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const stripeHeight = Math.max(70, Math.round(height * 0.08));
    ctx.fillStyle = state.accentColor || '#ff6434';
    ctx.fillRect(0, safeMargin / 2, width, stripeHeight);

    const baseTitleSize = Math.round(width * 0.105);
    const titleSize = Math.max(38, Math.round(baseTitleSize * ((state.titleScale || 100) / 100)));
    const subtitleSize = Math.max(20, Math.round(width * 0.038));
    const authorSize = Math.max(20, Math.round(width * 0.043));

    const textStartX = safeMargin;
    const textWidth = width - (safeMargin * 2);
    const titleY = safeMargin + stripeHeight + Math.round(height * 0.13);

    ctx.fillStyle = state.textColor || '#f7f4ef';
    ctx.font = `700 ${titleSize}px "Fraunces", Georgia, serif`;
    const titleBlock = drawWrappedText({
      ctx,
      text: title,
      x: textStartX,
      y: titleY,
      maxWidth: textWidth,
      lineHeight: Math.round(titleSize * 1.08),
      maxLines: format.height > format.width ? 4 : 2
    });

    ctx.font = `500 ${subtitleSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = 'rgba(247, 244, 239, 0.85)';
    drawWrappedText({
      ctx,
      text: subtitle,
      x: textStartX,
      y: titleY + titleBlock.height + Math.round(height * 0.06),
      maxWidth: textWidth,
      lineHeight: Math.round(subtitleSize * 1.3),
      maxLines: 3
    });

    ctx.font = `700 ${authorSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = state.textColor || '#f7f4ef';
    ctx.fillText(author, textStartX, height - safeMargin - Math.round(authorSize * 0.5));

    ctx.restore();
  }
}
