---
创建时间: 2026-12-25 17:11:50
创建 AI Agent: Antigravity
最后修改时间: 2026-12-25 17:11:50
最后修改 AI Agent: Antigravity
---

# Markpad-DL 样式优先级说明

按**优先级从高到低**排列（同一列中，上层覆盖下层）：

| 优先级（高 → 低） | 软件外框（标题栏 / 侧边栏 / 弹窗） | 编辑器区（Monaco） | 预览区（Markdown 渲染） |
| --- | --- | --- | --- |
| **第 1 级（最高）** | **自定义颜色微调 CSS**<br>（`<html>` 行内样式） | **JS API**<br>（`defineTheme` / `setTheme`，唯一生效入口） | **预览区特有的 CSS**<br>（内置 5 套 / 外部导入 CSS；选「默认」时无此层） |
| **第 2 级** | **VS Code 主题**<br>（选中导入主题时生效） | ↳ 配色数据二选一：**VS Code 主题**（JSON）或内置浅/深配色 | **自定义颜色微调 CSS**<br>（`<html>` 行内样式） |
| **第 3 级** | **显式浅/深色 CSS**<br>（手动选浅/深色时生效） | — | **VS Code 主题**<br>（选中导入主题时生效） |
| **第 4 级** | **底层默认 CSS**<br>（默认浅色 / 跟随系统深色） | — | **显式浅/深色 CSS**<br>（手动选浅/深色时生效） |
| **第 5 级（兜底）** | — | — | **底层默认 CSS**<br>（默认浅色 / 跟随系统 / 基础排版） |
| **不受其控制** | JS API、预览区特有的 CSS | 4 层内置/预览 CSS | JS API |

## 补充说明

- **互斥关系**：**VS Code 主题** 和 **显式浅/深色 CSS** 在同一时刻互斥，取决于 `<html>` 上的 `data-theme` 是 `"vscode"` 还是 `"light"` / `"dark"`；选「跟随系统」时两者都不触发，直接落到底层默认 CSS。
- **局部遮蔽关系**：预览区如果启用了内置 5 套或外部导入的 CSS 主题，会在容器层重新定义同名变量或使用更高权重选择器，从而盖掉 `<html>` 行内样式上的**自定义颜色微调 CSS**；预览样式选「默认（Markpad 原版）」时，自定义颜色微调 CSS 就是预览区最高优先级。

## 对应源码位置

| 样式层 | 源码文件 |
| --- | --- |
| 底层默认 CSS / 显式浅/深色 CSS | `src/src/styles.css` |
| 自定义颜色微调 CSS | `src/src/lib/utils/colorsEffect.svelte.ts` |
| VS Code 主题 | `src/src/lib/utils/theme.ts`、`src/src/lib/utils/themeEffect.svelte.ts` |
| JS API（Monaco 编辑器主题） | `src/src/lib/utils/editorTheme.ts`、`src/src/lib/utils/theme.ts` |
| 预览区特有的 CSS | `src/src/lib/utils/previewThemes.ts`、`src/src/lib/utils/previewCssCompat.ts`、`src/src/lib/utils/previewThemeEffect.svelte.ts` |
