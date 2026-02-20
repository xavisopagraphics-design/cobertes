export class CoverTemplate {
  constructor({ id, name, description, formatIds = [], requiresImage = false, controls = [] }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.formatIds = formatIds;
    this.requiresImage = requiresImage;
    this.controls = controls;
  }

  isCompatible(formatId) {
    return this.formatIds.includes(formatId);
  }

  createInitialState() {
    const state = {};
    this.controls.forEach((control) => {
      if (Object.prototype.hasOwnProperty.call(control, 'defaultValue')) {
        state[control.id] = control.defaultValue;
      }
    });
    return state;
  }

  getControls() {
    return this.controls;
  }

  runTemplateChecks() {
    return [];
  }

  render() {
    throw new Error('render() must be implemented by template subclasses');
  }
}

export function drawWrappedText({ ctx, text, x, y, maxWidth, lineHeight, maxLines = 4 }) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return { lines: [], height: 0, truncated: false };
  }

  const lines = [];
  let currentLine = words[0];

  for (let index = 1; index < words.length; index += 1) {
    const candidate = `${currentLine} ${words[index]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[index];
      if (lines.length >= maxLines) {
        break;
      }
    }
  }

  if (lines.length < maxLines && currentLine) {
    lines.push(currentLine);
  }

  let truncated = false;
  const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (consumedWords < words.length) {
    truncated = true;
    const lastIndex = lines.length - 1;
    lines[lastIndex] = `${lines[lastIndex].replace(/[.,:;!?\s]+$/, '')}...`;
  }

  lines.forEach((line, lineIndex) => {
    ctx.fillText(line, x, y + (lineIndex * lineHeight));
  });

  return {
    lines,
    height: lines.length * lineHeight,
    truncated
  };
}

export function drawSafeArea({ ctx, width, height, safeMargin }) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(safeMargin, safeMargin, width - (safeMargin * 2), height - (safeMargin * 2));
  ctx.restore();
}
