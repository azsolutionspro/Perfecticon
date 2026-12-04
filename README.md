<div align="center">

<img src="Perfecticon-logo.webp" alt="Perfect Icon logo" width="110">

# Perfect Icon

**Free, private, open-source favicon generator.**

Turn an image, text or emoji into a complete favicon pack with paste-ready `<head>` code.

[![Demo](https://img.shields.io/badge/demo-live-FF7A00?style=for-the-badge)](https://perfecticon.pages.dev)
[![License](https://img.shields.io/badge/license-MIT-111111?style=for-the-badge)](LICENSE)
![Runtime dependencies](https://img.shields.io/badge/dependencies-none-FF7A00?style=for-the-badge)
![Uploads](https://img.shields.io/badge/uploads-zero-111111?style=for-the-badge)

[Live demo](https://perfecticon.pages.dev) · [Features](#features) · [Run locally](#run-locally) · [Deploy](#deploy) · [Contribute](#contributing)

</div>

---

## What is Perfect Icon?

A static web app that creates every icon a website commonly needs. Icons are generated in your browser with the Canvas API, so your image never leaves your device.

| Tool | What it does | Page |
|---|---|---|
| **Image → ICO** | Converts PNG, JPG, SVG, WebP or GIF | [Open](https://perfecticon.pages.dev/) |
| **Text → ICO** | Makes letter icons with Google Fonts | [Open](https://perfecticon.pages.dev/text-to-ico) |
| **Emoji → ICO** | Makes icons from 1,800+ Twemoji | [Open](https://perfecticon.pages.dev/emoji-to-ico) |

## Features

- `favicon.ico` containing 16, 32 and 48 px
- PNG icons in 16, 32, 48 and 64 px
- Apple Touch icon (180 px) and Android icons (192 and 512 px)
- `site.webmanifest` and ready-to-paste `<head>` code
- Square, rounded and circle shapes with custom backgrounds
- No sign-up, no watermark, no framework

> **Privacy note:** your files are never uploaded. Google Fonts, emoji artwork and the optional "Test live favicon" check do load from third-party services.

## Project layout

```text
index.html             Image tool
text-to-ico.html       Text tool
emoji-to-ico.html      Emoji tool
emoji/                 Emoji category pages
build/apply_seo.py     SEO layer, sitemap, robots, headers and info pages
build/make_assets.py   Favicon pack and social image (needs Pillow)
build/build.py         Fixes page links for local preview
build/_emoji_*.json    Emoji data
```

## Run locally

```bash
git clone https://github.com/azsolutionspro/perfecticon.git
cd perfecticon
python build/build.py
```

Then open `index.html`, or use the Live Server extension in VS Code.

### Rebuild assets and SEO (optional)

Only needed if you change the icons or SEO settings. Back up your files first, because generated pages are modified.

```bash
cd build
pip install pillow
python make_assets.py
python apply_seo.py
python build.py
```

## Deploy

Cloudflare Pages settings:

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `mkdir -p dist && cp -r *.html *.txt *.xml *.png *.ico *.webp *.webmanifest _headers emoji dist/` |
| Build output directory | `dist` |

## Contributing

Issues and pull requests are welcome. Please keep the project private by design and free of runtime dependencies.

## License

Code is released under the [MIT License](LICENSE). Emoji artwork is [Twemoji](https://github.com/jdecked/twemoji), licensed CC-BY 4.0. Fonts come from Google Fonts under their own licences.

---

<div align="center">

Developed by [Azsolutionspro](https://azsolutionspro.pages.dev)

</div>
