function parseHexColor(hex) {
  if (!hex || typeof hex !== 'string') {
    return null;
  }

  const value = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    return null;
  }

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function relativeLuminance(color) {
  const channels = [color.r, color.g, color.b].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
}

function contrastRatio(firstHex, secondHex) {
  const first = parseHexColor(firstHex);
  const second = parseHexColor(secondHex);
  if (!first || !second) {
    return null;
  }

  const lumA = relativeLuminance(first);
  const lumB = relativeLuminance(second);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);

  return (lighter + 0.05) / (darker + 0.05);
}

function estimateTitleCapacity(format) {
  if (format.width > format.height) {
    return 48;
  }

  if (format.height > format.width * 1.4) {
    return 34;
  }

  return 40;
}

function getPrimaryBackgroundColor(state) {
  return state.bgColor || state.panelColor || '#12131a';
}

export function evaluateCriteria({ format, template, state, assets }) {
  const checks = [];
  const title = (state.title || '').trim();
  const subtitle = (state.subtitle || '').trim();
  const author = (state.author || '').trim();

  checks.push({
    key: 'title-required',
    ok: Boolean(title),
    label: 'Titol obligatori',
    detail: title ? 'El titol principal esta definit.' : 'Cal omplir el titol principal.'
  });

  checks.push({
    key: 'title-length',
    ok: title.length >= format.criteria.titleMin && title.length <= format.criteria.titleMax,
    label: `Longitud titol (${format.criteria.titleMin}-${format.criteria.titleMax})`,
    detail: `Actual: ${title.length} caracters.`
  });

  checks.push({
    key: 'subtitle-length',
    ok: subtitle.length <= format.criteria.subtitleMax,
    label: `Longitud subtitol (max ${format.criteria.subtitleMax})`,
    detail: `Actual: ${subtitle.length} caracters.`
  });

  checks.push({
    key: 'author-required',
    ok: author.length > 1,
    label: 'Credencial autor',
    detail: author.length > 1 ? 'L autor esta informat.' : 'Afegir nom d autor o marca.'
  });

  const contrast = contrastRatio(state.textColor, getPrimaryBackgroundColor(state));
  checks.push({
    key: 'contrast',
    ok: contrast !== null ? contrast >= format.criteria.minContrast : false,
    label: `Contrast text (min ${format.criteria.minContrast}:1)`,
    detail: contrast !== null ? `Contrast actual: ${contrast.toFixed(2)}:1` : 'Defineix colors de text i fons valids.'
  });

  const titleCapacity = estimateTitleCapacity(format);
  checks.push({
    key: 'title-capacity',
    ok: title.length <= titleCapacity,
    label: `Densitat visual del titol (max ${titleCapacity})`,
    detail: title.length <= titleCapacity
      ? 'Text llegible dins la zona segura estimada.'
      : 'Redueix text o incrementa escala disponible.'
  });

  if (template.requiresImage) {
    checks.push({
      key: 'image-required',
      ok: Boolean(assets.coverImage),
      label: 'Imatge obligatoria',
      detail: assets.coverImage ? 'Imatge carregada.' : 'Aquesta plantilla no exporta be sense imatge.'
    });
  }

  if (assets.coverImage) {
    checks.push({
      key: 'image-resolution',
      ok: assets.coverImage.width >= format.criteria.minImageWidth
        && assets.coverImage.height >= format.criteria.minImageHeight,
      label: `Resolucio minima (${format.criteria.minImageWidth}x${format.criteria.minImageHeight})`,
      detail: `Actual: ${assets.coverImage.width}x${assets.coverImage.height}px`
    });
  }

  const customTemplateChecks = template.runTemplateChecks(state, format, assets) || [];
  customTemplateChecks.forEach((templateCheck) => checks.push(templateCheck));

  return checks;
}

export function isCriteriaPassing(criteriaItems) {
  return criteriaItems.every((item) => item.ok);
}
