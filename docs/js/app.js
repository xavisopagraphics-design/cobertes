import { FORMAT_PROFILES, getFormatById } from './data/formats.js';
import { TEMPLATE_REGISTRY, getTemplateById } from './templates/registry.js';
import { evaluateCriteria, isCriteriaPassing } from './core/criteria.js';
import { renderTemplateToCanvas, exportImage } from './core/exporter.js';

const elements = {
  formatView: document.getElementById('formatView'),
  templateView: document.getElementById('templateView'),
  editorView: document.getElementById('editorView'),
  formatGrid: document.getElementById('formatGrid'),
  templateGrid: document.getElementById('templateGrid'),
  controlsForm: document.getElementById('controlsForm'),
  previewCanvas: document.getElementById('previewCanvas'),
  exportCanvas: document.getElementById('exportCanvas'),
  criteriaList: document.getElementById('criteriaList'),
  formatBadge: document.getElementById('formatBadge'),
  outputInfo: document.getElementById('outputInfo'),
  backBtn: document.getElementById('backBtn'),
  resetBtn: document.getElementById('resetBtn'),
  exportPngBtn: document.getElementById('exportPngBtn'),
  exportJpgBtn: document.getElementById('exportJpgBtn')
};

const appState = {
  view: 'formats',
  selectedFormatId: null,
  selectedTemplateId: null,
  templateState: {},
  initialTemplateState: {},
  assets: {
    coverImage: null
  },
  assetUrls: {
    coverImage: null
  },
  criteria: []
};

function getCurrentFormat() {
  return appState.selectedFormatId ? getFormatById(appState.selectedFormatId) : null;
}

function getCurrentTemplate() {
  return appState.selectedTemplateId ? getTemplateById(appState.selectedTemplateId) : null;
}

function setView(viewName) {
  appState.view = viewName;
  elements.formatView.hidden = viewName !== 'formats';
  elements.templateView.hidden = viewName !== 'templates';
  elements.editorView.hidden = viewName !== 'editor';
  elements.backBtn.hidden = viewName === 'formats';
  elements.resetBtn.hidden = viewName !== 'editor';
}

function renderFormatCards() {
  elements.formatGrid.innerHTML = FORMAT_PROFILES.map((format) => {
    const tags = [
      `${format.width}x${format.height}`,
      `${format.dpi} DPI`,
      ...format.channels
    ];

    return `
      <article class="card" data-format-id="${format.id}">
        <h3>${format.name}</h3>
        <p>${format.description}</p>
        <div class="card-meta">
          ${tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
        </div>
      </article>
    `;
  }).join('');

  elements.formatGrid.querySelectorAll('[data-format-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const formatId = card.getAttribute('data-format-id');
      selectFormat(formatId);
    });
  });
}

function renderTemplateCards() {
  const formatId = appState.selectedFormatId;
  const templates = TEMPLATE_REGISTRY.filter((template) => template.isCompatible(formatId));

  elements.templateGrid.innerHTML = templates.map((template) => `
    <article class="card" data-template-id="${template.id}">
      <h3>${template.name}</h3>
      <p>${template.description}</p>
      <div class="card-meta">
        <span class="tag">${template.requiresImage ? 'Imatge obligatoria' : 'Sense imatge obligatoria'}</span>
      </div>
    </article>
  `).join('');

  elements.templateGrid.querySelectorAll('[data-template-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const templateId = card.getAttribute('data-template-id');
      selectTemplate(templateId);
    });
  });
}

function selectFormat(formatId) {
  appState.selectedFormatId = formatId;
  appState.selectedTemplateId = null;
  appState.templateState = {};
  appState.initialTemplateState = {};
  clearAssets();
  renderTemplateCards();
  setView('templates');
}

function selectTemplate(templateId) {
  const template = getTemplateById(templateId);
  if (!template) {
    return;
  }

  appState.selectedTemplateId = templateId;
  appState.templateState = template.createInitialState();
  appState.initialTemplateState = { ...appState.templateState };
  clearAssets();
  renderEditor();
  setView('editor');
}

function clearAssets() {
  if (appState.assetUrls.coverImage) {
    URL.revokeObjectURL(appState.assetUrls.coverImage);
    appState.assetUrls.coverImage = null;
  }
  appState.assets.coverImage = null;
}

function createControlMarkup(control, value) {
  const requiredMark = control.required ? ' *' : '';

  if (control.type === 'textarea') {
    return `
      <div class="control">
        <label for="control-${control.id}">${control.label}${requiredMark}</label>
        <textarea id="control-${control.id}" rows="${control.rows || 3}" maxlength="${control.maxLength || ''}">${value || ''}</textarea>
      </div>
    `;
  }

  if (control.type === 'color') {
    return `
      <div class="control">
        <label for="control-${control.id}">${control.label}${requiredMark}</label>
        <input id="control-${control.id}" type="color" value="${value || '#000000'}">
      </div>
    `;
  }

  if (control.type === 'range') {
    return `
      <div class="control">
        <label for="control-${control.id}">${control.label}${requiredMark}</label>
        <input id="control-${control.id}" type="range" min="${control.min}" max="${control.max}" step="${control.step || 1}" value="${value}">
        <span class="hint" id="value-${control.id}">${value}${control.unit || ''}</span>
      </div>
    `;
  }

  if (control.type === 'file') {
    return `
      <div class="control">
        <label for="control-${control.id}">${control.label}${requiredMark}</label>
        <input id="control-${control.id}" type="file" accept="${control.accept || 'image/*'}">
        <span class="hint" id="value-${control.id}">${appState.assets.coverImage ? 'Imatge carregada' : 'Cap fitxer seleccionat'}</span>
      </div>
    `;
  }

  return `
    <div class="control">
      <label for="control-${control.id}">${control.label}${requiredMark}</label>
      <input id="control-${control.id}" type="text" value="${escapeHtml(String(value || ''))}" maxlength="${control.maxLength || ''}">
    </div>
  `;
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function bindControlEvents() {
  const template = getCurrentTemplate();
  if (!template) {
    return;
  }

  template.getControls().forEach((control) => {
    const input = document.getElementById(`control-${control.id}`);
    if (!input) {
      return;
    }

    if (control.type === 'file') {
      input.addEventListener('change', async (event) => {
        const file = event.target.files?.[0];
        if (!file) {
          return;
        }

        const { image, url } = await loadImageFromFile(file);
        if (appState.assetUrls.coverImage) {
          URL.revokeObjectURL(appState.assetUrls.coverImage);
        }

        appState.assetUrls.coverImage = url;
        appState.assets.coverImage = image;

        const hint = document.getElementById(`value-${control.id}`);
        if (hint) {
          hint.textContent = `Imatge: ${image.width}x${image.height}px`;
        }

        renderPreviewAndCriteria();
      });
      return;
    }

    const listenerType = control.type === 'text' || control.type === 'textarea' ? 'input' : 'change';
    input.addEventListener(listenerType, () => {
      let nextValue = input.value;

      if (control.type === 'range') {
        nextValue = Number(input.value);
        const valueLabel = document.getElementById(`value-${control.id}`);
        if (valueLabel) {
          valueLabel.textContent = `${nextValue}${control.unit || ''}`;
        }
      }

      appState.templateState[control.id] = nextValue;
      renderPreviewAndCriteria();
    });
  });
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image'));
    };
    image.src = url;
  });
}

function renderControls() {
  const template = getCurrentTemplate();
  if (!template) {
    return;
  }

  elements.controlsForm.innerHTML = template
    .getControls()
    .map((control) => createControlMarkup(control, appState.templateState[control.id]))
    .join('');

  bindControlEvents();
}

function renderPreview() {
  const format = getCurrentFormat();
  const template = getCurrentTemplate();
  if (!format || !template) {
    return;
  }

  const maxRenderWidth = 460;
  const maxRenderHeight = 500;
  const scale = Math.min(maxRenderWidth / format.width, maxRenderHeight / format.height, 1);
  const cssWidth = Math.max(1, Math.round(format.width * scale));
  const cssHeight = Math.max(1, Math.round(format.height * scale));
  const ratio = window.devicePixelRatio || 1;

  elements.previewCanvas.style.width = `${cssWidth}px`;
  elements.previewCanvas.style.height = `${cssHeight}px`;
  elements.previewCanvas.width = Math.round(cssWidth * ratio);
  elements.previewCanvas.height = Math.round(cssHeight * ratio);

  const ctx = elements.previewCanvas.getContext('2d');
  ctx.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
  ctx.clearRect(0, 0, format.width, format.height);

  template.render({
    ctx,
    format,
    state: appState.templateState,
    assets: appState.assets,
    debugSafeArea: true
  });
}

function renderCriteria() {
  const format = getCurrentFormat();
  const template = getCurrentTemplate();
  if (!format || !template) {
    return;
  }

  appState.criteria = evaluateCriteria({
    format,
    template,
    state: appState.templateState,
    assets: appState.assets
  });

  elements.criteriaList.innerHTML = appState.criteria.map((item) => `
    <li class="criteria-item ${item.ok ? 'ok' : 'fail'}">
      <span class="label">${item.ok ? 'OK' : 'KO'} - ${item.label}</span>
      <span class="detail">${item.detail}</span>
    </li>
  `).join('');

  const canExport = isCriteriaPassing(appState.criteria);
  elements.exportPngBtn.disabled = !canExport;
  elements.exportJpgBtn.disabled = !canExport;
}

function renderPreviewAndCriteria() {
  renderPreview();
  renderCriteria();
}

function renderEditor() {
  const format = getCurrentFormat();
  const template = getCurrentTemplate();
  if (!format || !template) {
    return;
  }

  elements.formatBadge.textContent = `${format.name} / ${template.name}`;
  elements.outputInfo.textContent = `${format.width}x${format.height}px @ ${format.dpi} DPI | safe ${format.safeMargin}px | bleed ${format.bleed}px`;

  renderControls();
  renderPreviewAndCriteria();
}

function resetTemplate() {
  appState.templateState = { ...appState.initialTemplateState };
  clearAssets();
  renderEditor();
}

function goBack() {
  if (appState.view === 'editor') {
    setView('templates');
    return;
  }

  if (appState.view === 'templates') {
    appState.selectedFormatId = null;
    setView('formats');
  }
}

function runExport(kind) {
  const format = getCurrentFormat();
  const template = getCurrentTemplate();
  if (!format || !template) {
    return;
  }

  if (!isCriteriaPassing(appState.criteria)) {
    window.alert('La portada encara no compleix tots els criteris.');
    return;
  }

  renderTemplateToCanvas({
    canvas: elements.exportCanvas,
    format,
    template,
    state: appState.templateState,
    assets: appState.assets,
    debugSafeArea: false
  });

  exportImage({
    canvas: elements.exportCanvas,
    format,
    template,
    kind
  });
}

function init() {
  renderFormatCards();
  setView('formats');

  elements.backBtn.addEventListener('click', goBack);
  elements.resetBtn.addEventListener('click', resetTemplate);
  elements.exportPngBtn.addEventListener('click', () => runExport('png'));
  elements.exportJpgBtn.addEventListener('click', () => runExport('jpg'));
}

init();
