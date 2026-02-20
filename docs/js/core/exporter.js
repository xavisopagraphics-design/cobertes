function toTimestamp() {
  const now = new Date();
  const pad = (value) => `${value}`.padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function toFileBase({ format, template }) {
  return `${format.id}-${template.id}-${toTimestamp()}`;
}

export function renderTemplateToCanvas({ canvas, format, template, state, assets, debugSafeArea = false }) {
  const ctx = canvas.getContext('2d');
  canvas.width = format.width;
  canvas.height = format.height;

  ctx.clearRect(0, 0, format.width, format.height);
  template.render({ ctx, format, state, assets, debugSafeArea });
}

export function exportImage({ canvas, format, template, kind = 'png', quality = 0.92 }) {
  const mimeType = kind === 'jpg' ? 'image/jpeg' : 'image/png';
  const extension = kind === 'jpg' ? 'jpg' : 'png';
  const filename = `${toFileBase({ format, template })}.${extension}`;
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
