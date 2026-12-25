<div align="center">

<img src="src/src-tauri/icons/128x128.png" width="80" alt="Markpad-DL Logo" />

<h1>Markpad-DL</h1>

**基于 [sftwrdotdev/Markpad](https://github.com/sftwrdotdev/Markpad) 定制的轻量 Markdown 阅读与编辑器**

编辑器与预览区独立主题 · 本地 VS Code JSON 导入 · 5 套内置双模式主题 · 外部 CSS / Typora 主题导入

<p>
  <a href="https://github.com/dlam1000/Markpad-DL/releases/latest"><img src="https://img.shields.io/github/v/release/dlam1000/Markpad-DL?label=Release&color=blue" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD--3--Clause-green" alt="License BSD-3-Clause" /></a>
  <a href="https://github.com/sftwrdotdev/Markpad"><img src="https://img.shields.io/badge/Based%20on-Markpad%20v2.9.4-informational" alt="Based on Markpad v2.9.4" /></a>
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6" alt="Platform Windows" />
</p>

**简体中文** | [English](README.en.md)

[功能](#功能) | [界面预览](#界面预览) | [安装与使用](#安装与使用) | [技术栈](#技术栈) | [许可声明](#第三方组件与许可声明) | [更新日志](CHANGELOG.md)

</div>

---

## 功能

**保留原版 Markpad 全部功能，在此基础上新增与调整了以下特性：**

- **编辑器、预览区独立主题**：各自独立切换「浅色 / 深色 / 跟随系统」和主题样式
- **内置 5 套预览区主题**：内置 `Cobalt`、`Classic`、`Paper`、`Minimal`、`Docs`（以及 `默认（Markpad 原版）`）
- **导入本地 VS Code 主题**：支持 `.json` / `.jsonc` 格式
- **导入本地 CSS 与兼容 Typora**：支持多选导入或批量导入文件夹
- **HTML / PDF 导出联动**：导出 HTML 和 PDF 时应用当前预览区主题
- **独立配置目录**：与原版 Markpad 配置互不干扰

## 界面预览

### Cobalt 主题（分屏预览）

![Markpad-DL Cobalt 主题预览](docs/images/preview-cobalt.png)

### Paper 主题（分屏预览）

![Markpad-DL Paper 主题预览](docs/images/preview-paper.png)

### 主题设置与外部 CSS 导入

![Markpad-DL 主题设置](docs/images/preview-settings.jpg)

## 安装与使用

1. 从 [Releases](https://github.com/dlam1000/Markpad-DL/releases/latest) 下载最新的 `Markpad-DL-v*.zip` 并解压到任意目录。
2. 双击运行 `Markpad-DL.exe` 即可打开或编辑 `.md` / `.markdown` 文件。
3. 通过标题栏主题菜单快速切换预览主题，或在 **设置 → 主题** 中导入外部 `.css` 主题或打开主题目录。

Windows 环境依赖系统内置 WebView2 运行时；默认配置与自定义主题保存在 `%AppData%\com.dl.markpad-dl\`，在程序同级目录新建 `MarkpadData` 文件夹即可切换为便携模式（数据全部存放在 `MarkpadData\`）。

## 技术栈

Tauri 2、Rust、Svelte 5、TypeScript、Vite 与 Monaco Editor。

## 第三方组件与许可声明

| 项目 | 来源 | 开源许可 |
| --- | --- | --- |
| Markpad | [sftwrdotdev/Markpad](https://github.com/sftwrdotdev/Markpad) | [BSD-3-Clause](src/LICENSE) |
