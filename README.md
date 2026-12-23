# GoSecurePDF

[![Live](https://img.shields.io/badge/Live-gosecurepdf.com-d97706)](https://www.gosecurepdf.com)
[![License](https://img.shields.io/badge/License-AGPL--3.0-blue)](LICENSE)
[![Tools](https://img.shields.io/badge/Tools-75-1f2937)](https://www.gosecurepdf.com)
[![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20TR-1f2937)](https://www.gosecurepdf.com/tr)

GoSecurePDF provides 75 free PDF tools that run locally inside your browser via WebAssembly. Your files stay on your device, with 0 KB uploaded to any server.

There are no accounts, no watermarks, and no daily file limits. Available in [English](https://www.gosecurepdf.com) and [Turkish](https://www.gosecurepdf.com/tr).

## Verify 0 KB uploaded yourself

Do not take a privacy claim on trust. Check it in your browser:

1. Open [www.gosecurepdf.com](https://www.gosecurepdf.com) and open DevTools (`F12` or `Cmd+Opt+I`).
2. Switch to the **Network** tab and clear existing entries.
3. Drop a PDF into any tool and run the conversion, merge, or redaction.
4. Confirm that no `POST` or `PUT` request carries your document bytes. After the page and WebAssembly engine finish loading, you can also turn off Wi-Fi and keep using the tool.

## Real 150 DPI pixel-level redaction

Many PDF editors "redact" text by drawing a black rectangle on top of the original content. The file looks censored on screen, but the underlying text stream is still intact. Anyone can select, copy, search, or extract it with a script.

GoSecurePDF takes a different path for both manual redaction (`/redact-pdf`) and auto-redaction (`/auto-redact`):

1. Each page is rendered to raw RGB pixels at 150 DPI (`150 / 72` scale) using MuPDF WebAssembly.
2. Selected areas are overwritten directly with black (`0`) bytes inside the pixel buffer.
3. A brand new PDF is created from scratch with `PDFDocument.create()` in `pdf-lib`.
4. Only the rendered PNG page images are placed into the new file. Original PDF objects, text layers, annotations, and metadata are never copied over.

Tradeoffs worth knowing:

- Redacted output is image-based, so text on those pages is no longer selectable or searchable.
- File size is usually larger than the original vector PDF.
- Auto-redact matches common text patterns locally as an aid. It is not a legal guarantee, so inspect every page visually before you share a sensitive file.

## Tool categories

All 75 unique tools are available at `https://www.gosecurepdf.com/<slug>` (English) and `https://www.gosecurepdf.com/tr/<slug>` (Turkish).

| Category | Count | Examples |
| --- | ---: | --- |
| Organize & Pages | 17 | Merge, split, organize, extract, delete, rotate, reverse, interleave, remove blank or duplicate pages |
| Convert from PDF | 18 | PDF to PNG, JPG, WebP, SVG, HTML, JSON, Markdown, OCR, text, images, tables, URLs, fonts, TOC |
| Convert to PDF | 7 | JPG, PNG, mixed images, scan, HTML, Markdown, Base64 |
| Compress & Optimize | 10 | Compress, crop, auto-crop, resize, margins, grayscale, contrast enhancer, invert, repair, PDF/A |
| Edit & Annotate | 14 | Sign, annotate, fill forms, flatten, watermark, page numbers, Bates numbering, booklet, N-up, compare |
| Security & Inspect | 9 | Protect, unlock, redact, auto-redact, sanitize metadata, extract hidden text, extract JavaScript |
| **Total** | **75** | |

## Architecture

- **Framework:** Astro v5 with static page output and React 19 interactive islands
- **Styling:** Tailwind CSS v4
- **PDF engines:** MuPDF WebAssembly (`mupdf`) for rendering, text extraction, and pixel operations; `pdf-lib` for document assembly and rebuilding
- **OCR:** `tesseract.js` running locally in the browser
- **Execution:** Dedicated Web Workers keep heavy PDF jobs off the main UI thread
- **Telemetry:** Cookieless Vercel Web Analytics and Vercel Speed Insights (no ad trackers, no document contents sent)

## Local development

Requirements: Node.js 22 and npm.

```bash
cd web
npm install --legacy-peer-deps

# Start local dev server
npm run dev

# Run unit tests (Vitest)
npm test

# Type-check and build static site
npm run check
npm run build
```

End-to-end tests (`npm run e2e`) and Lighthouse checks (`npm run lhci`) are configured in `web/package.json`.

## License

This project is licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE) for the full terms.
