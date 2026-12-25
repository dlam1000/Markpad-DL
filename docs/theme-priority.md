---
创建时间: 2026-12-25 17:11:50
创建 AI Agent: Antigravity
最后修改时间: 2026-12-25 17:16:48
最后修改 AI Agent: Antigravity
---

# Markpad-DL 样式优先级说明

按**优先级从高到低**排列（同一列中，上层覆盖下层）：

| 优先级（高 → 低） | 软件外框（标题栏 / 标签栏 / 侧边栏 / 弹窗） | 编辑器外围（容器底色 / 顶部工具栏 / 状态栏） | 编辑器画布本体（Monaco 内部文本 / 高亮 / 菜单） | 预览区（Markdown 渲染） |
| --- | --- | --- | --- | --- |
| **第 1 级（最高）** | **自定义颜色微调 CSS**<br>（`<html>` 行内样式，仅覆盖手动改过的变量） | **自定义颜色微调 CSS**<br>（`<html>` 行内样式，仅覆盖手动改过的变量） | **JS API**<br>（`monaco.editor.defineTheme` / `setTheme`，唯一配色入口；不读 CSS 样式表） | **预览区特有的 CSS**<br>（`<style id="markpad-preview-theme-style">`，内置 5 套双模式主题 / 外部导入 CSS；选「默认」时无此层） |
| **第 2 级** | **VS Code 主题**<br>（`<style id="vscode-theme-style">`，选中导入主题时生效） | **VS Code 主题**<br>（`<style id="vscode-theme-style">`，选中导入主题时生效） | ↳ 配色数据二选一：选中导入主题时来自 **VS Code 主题**（JSON）；选系统 / 浅 / 深色时来自 `editorTheme.ts` 内置硬编码浅/深色副本 | **自定义颜色微调 CSS**<br>（`<html>` 行内样式，含 `--color-*`、`--md-*`、`--hljs-*` 及 `--md-h1`～`--md-h6`） |
| **第 3 级** | **显式浅/深色 CSS**<br>（`styles.css` `:root[data-theme="light"\|"dark"]`，手动选浅/深色时生效） | **显式浅/深色 CSS**<br>（`styles.css` `:root[data-theme="light"\|"dark"]`，手动选浅/深色时生效） | — | **VS Code 主题**<br>（`<style id="vscode-theme-style">`，向 `:root` 写入 `--color-*`、`--hljs-*` 与 `--md-*`） |
| **第 4 级** | **底层默认 CSS**<br>（`styles.css` `:root` / 跟随系统深色） | **底层默认 CSS**<br>（`styles.css` `:root` / 跟随系统深色） | — | **显式浅/深色 CSS**<br>（`styles.css` `:root[data-theme="light"\|"dark"]` 及 `[data-theme="dark"] .markdown-body mark`） |
| **第 5 级（兜底）** | — | — | — | **底层默认 CSS**<br>（`styles.css` `:root` / 跟随系统深色 / `.markdown-body` 基础排版） |
| **不受其控制** | JS API、预览区特有的 CSS | JS API、预览区特有的 CSS | 底层默认 CSS、显式浅/深色 CSS、自定义颜色微调 CSS、预览区特有的 CSS | Monaco JS API |

## 补充说明

- **互斥关系**：**VS Code 主题** 与 **显式浅/深色 CSS** 在同一时刻互斥（取决于 `<html>` 上的 `data-theme` 是 `"vscode"` 还是 `"light"` / `"dark"`）；选「跟随系统」时两者都不触发，直接回落到底层默认 CSS。
- **编辑器区为什么拆成两列**：切换浅/深色时编辑器看起来整块都在变色，但实际上**编辑器外围**（容器底色、顶部编辑工具栏、底部状态栏与 Vim 状态栏）走的是与软件外框相同的 4 层 CSS 变量，而 **Monaco 画布本体**只认 JS API，用的是 `editorTheme.ts` 里硬编码的浅/深色副本（与 `styles.css` 数值由 `editor.test.ts` 保持同步，并非通过 CSS 生效）。仅滚动条圆角、标题字号缩放、折叠图标定位等少量非配色布局微调通过 CSS 控制。
- **局部遮蔽关系**：预览区启用内置 5 套或外部导入 CSS 时，会在预览容器层重定义同名变量或使用更高权重选择器，从而盖过 `<html>` 行内样式上的**自定义颜色微调 CSS**；预览样式选「默认（Markpad 原版）」时，自定义颜色微调 CSS 即为预览区最高优先级。另外预览区中的 Mermaid 图表由 JS 在渲染时根据当前明暗生成对应浅/深色 SVG。

## 对应源码位置

| 样式层 | 源码文件 |
| --- | --- |
| 底层默认 CSS / 显式浅/深色 CSS | `src/src/styles.css` |
| 编辑器外围样式（容器 / 工具栏 / 状态栏） | `src/src/lib/components/Editor.svelte`、`src/src/lib/components/EditorToolbar.svelte` |
| 自定义颜色微调 CSS | `src/src/lib/utils/colorsEffect.svelte.ts`、`src/src/lib/utils/themeColorSlots.ts` |
| VS Code 主题 | `src/src/lib/utils/theme.ts`、`src/src/lib/utils/themeEffect.svelte.ts` |
| JS API（Monaco 画布本体主题） | `src/src/lib/utils/editorTheme.ts`、`src/src/lib/utils/theme.ts`、`src/src/lib/components/Editor.svelte` |
| 预览区特有的 CSS | `src/src/lib/utils/previewThemes.ts`、`src/src/lib/utils/previewCssCompat.ts`、`src/src/lib/utils/previewThemeEffect.svelte.ts` |
