# Cobertes Studio

Generador web de portades amb flux en 3 passos:

1. Escollir format de sortida.
2. Escollir plantilla compatible.
3. Editar contingut i validar criteris abans d'exportar.

El projecte esta preparat per publicar-se a GitHub Pages amb deploy automatic.

## Stack

- HTML/CSS/JS (sense build step)
- Canvas 2D per preview i export
- GitHub Actions + Pages per publicacio

## Estructura

- `docs/index.html`: entrada de la web
- `docs/styles.css`: disseny UI
- `docs/js/data/formats.js`: especificacions de formats
- `docs/js/templates/`: plantilles visuals
- `docs/js/core/criteria.js`: validacio de criteris
- `docs/js/core/exporter.js`: exportacio PNG/JPG
- `.github/workflows/deploy-pages.yml`: pipeline de Pages

## Desenvolupament local

```bash
cd "/Users/xavihosta/Documents/New project"
python3 -m http.server 8080 -d docs
```

Obre: `http://localhost:8080`

## Publicacio a GitHub Pages

1. Fer push a `main`.
2. A GitHub, activar Pages (Build and deployment: GitHub Actions).
3. El workflow `Deploy Pages` publicara automticament el contingut de `docs/`.

## Properes millores recomanades

- Afegir guardat/carrega de presets JSON.
- Implementar export PDF en fase 2.
- Afegir mes plantilles i criteris per canal.
