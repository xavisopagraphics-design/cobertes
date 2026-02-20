import { MinimalEditorialTemplate } from './minimalEditorial.js';
import { BoldPhotoTemplate } from './boldPhoto.js';

export const TEMPLATE_REGISTRY = [
  new MinimalEditorialTemplate(),
  new BoldPhotoTemplate()
];

export function getTemplateById(templateId) {
  return TEMPLATE_REGISTRY.find((template) => template.id === templateId) || null;
}
