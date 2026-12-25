<div align="center">

<img src="src/src-tauri/icons/128x128.png" width="80" alt="Markpad-DL Logo" />

<h1>Markpad-DL</h1>

**A lightweight Markdown reader and editor customized from [sftwrdotdev/Markpad](https://github.com/sftwrdotdev/Markpad)**

Independent editor & preview themes · Local VS Code JSON import · 5 built-in dual-mode themes · External CSS & Typora import

<p>
  <a href="https://github.com/dlam1000/Markpad-DL/releases/latest"><img src="https://img.shields.io/github/v/release/dlam1000/Markpad-DL?label=Release&color=blue" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD--3--Clause-green" alt="License BSD-3-Clause" /></a>
  <a href="https://github.com/sftwrdotdev/Markpad"><img src="https://img.shields.io/badge/Based%20on-Markpad%20v2.9.4-informational" alt="Based on Markpad v2.9.4" /></a>
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6" alt="Platform Windows" />
</p>

[简体中文](README.md) | **English**

[Features](#features) | [Preview](#preview) | [Installation & Usage](#installation--usage) | [Tech Stack](#tech-stack) | [Third-Party & License](#third-party--license) | [Changelog](CHANGELOG.md)

</div>

---

## Features

**All original Markpad features are preserved, with the following additions and adjustments:**

- **Independent Editor & Preview Themes**: Switch light / dark / system mode and theme styles independently
- **5 Built-in Preview Themes**: Includes `Cobalt`, `Classic`, `Paper`, `Minimal`, and `Docs` (plus `Default (Markpad)`)
- **Import Local VS Code Themes**: Supports `.json` / `.jsonc` theme files
- **Local CSS & Typora Compatibility**: Import multiple files or scan an entire folder
- **Synced HTML / PDF Export**: Applies the active preview theme when exporting to HTML or PDF
- **Isolated Configuration**: Separate config directory that never conflicts with the original Markpad

## Preview

### Cobalt Theme (Split View)

![Markpad-DL Cobalt Theme Preview](docs/images/preview-cobalt.png)

### Paper Theme (Split View)

![Markpad-DL Paper Theme Preview](docs/images/preview-paper.png)

### Theme Settings & External CSS Import

![Markpad-DL Theme Settings](docs/images/preview-settings.jpg)

## Installation & Usage

1. Download the latest `Markpad-DL-v*.zip` from [Releases](https://github.com/dlam1000/Markpad-DL/releases/latest) and extract it to any folder.
2. Double-click `Markpad-DL.exe` to open or edit `.md` / `.markdown` files.
3. Switch preview themes from the title bar theme menu, or manage external `.css` imports in **Settings → Theme**.

Requires the built-in Windows WebView2 runtime. Settings and custom themes are stored in `%AppData%\com.dl.markpad-dl\` by default; create a `MarkpadData` folder next to `Markpad-DL.exe` to enable portable mode (`MarkpadData\`).

## Tech Stack

Tauri 2, Rust, Svelte 5, TypeScript, Vite, and Monaco Editor.

## Third-Party & License

| Project | Source | License |
| --- | --- | --- |
| Markpad | [sftwrdotdev/Markpad](https://github.com/sftwrdotdev/Markpad) | [BSD-3-Clause](src/LICENSE) |
