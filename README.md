# Switchr Website (`switchr-web`)

Official static website and documentation portal for **Switchr** — Live Broadcast Production Switcher (`https://switchr.pages.dev`).

## Zero-Build Cloudflare Pages Deployment

This repository contains pure static HTML, CSS, zero-dependency vanilla JavaScript, and official SVG assets ready for direct **Cloudflare Pages** deployment:

- **Framework preset:** None
- **Build command:** *(leave empty)*
- **Build output directory:** `/` (repository root)

## Release Feed Integration

`site.js` dynamically fetches live release metadata from [`sansaks-jpg/switchr-update`](https://github.com/sansaks-jpg/switchr-update):

- Windows manifest: `https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/release-windows.json`
- Cross-platform manifest: `https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/release.json`
- Releases page: `https://github.com/sansaks-jpg/switchr-update/releases/latest`

If the manifest is temporarily unreachable, the download cards fall back gracefully to **v0.01** (First Release / Rilis Pertama) metadata.

## Structure

- `/` & `/en/` — Bilingual Indonesian & English homepage
- `/feature/` & `/en/feature/` — Feature specifications & comparison table
- `/comparison/` & `/en/comparison/` — Windows / macOS / Linux platform matrix
- `/docs/` & `/en/docs/` — Documentation shell & core production guides
- `/docs/changelog/` & `/en/docs/changelog/` — Official Switchr release history (`v0.01` First Release)
- `/brand/` & `/en/brand/` — Official Switchr Brand Identity guidelines, copyable swatches & downloadable SVGs
- `/kontak/` & `/en/kontak/` — Support & GitHub Issues intake
- `/ketentuan/` & `/en/ketentuan/` — Terms of Use & NDI® / Open Source notices
- `/404.html` — Broadcast SMPTE color bars 404 page
