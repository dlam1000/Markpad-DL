import { untrack } from 'svelte';
import { systemDarkQuery } from './colorsEffect.svelte.js';
import { detectColorBase, scopeCustomCssForPreview } from './previewCssCompat.js';
import {
	buildBuiltinPreviewThemeCss,
	isBuiltinPreviewThemeId,
	resolveEffectivePreviewColorMode,
	type PreviewColorMode,
	type PreviewThemeSetting,
} from './previewThemes.js';

export const PREVIEW_THEME_STYLE_ID = 'markpad-preview-theme-style';

export interface PreviewThemeEffectDeps {
	readPreviewTheme(slug: string): Promise<string>;
	onEffectiveModeChange?(): void;
	onLoadFailed?(error: unknown): void;
}

function ensureStyleElement(): HTMLStyleElement {
	let style = document.getElementById(PREVIEW_THEME_STYLE_ID) as HTMLStyleElement | null;
	if (!style) {
		style = document.createElement('style');
		style.id = PREVIEW_THEME_STYLE_ID;
		document.head.appendChild(style);
	}
	return style;
}

function clearStyleElement(): void {
	document.getElementById(PREVIEW_THEME_STYLE_ID)?.remove();
}

/**
 * Keeps the active preview theme stylesheet and `data-preview-theme` /
 * `data-preview-color-mode` / `data-color-mode` attributes on `<html>`
 * synchronized independently from the editor theme.
 */
export function followPreviewTheme(
	getPreviewTheme: () => PreviewThemeSetting,
	getPreviewColorMode: () => PreviewColorMode,
	deps: PreviewThemeEffectDeps,
): void {
	const prefersDark = systemDarkQuery();
	let requestId = 0;
	let lastEffectiveMode: 'light' | 'dark' | null = null;

	$effect(() => {
		const previewTheme = getPreviewTheme();
		const previewColorMode = getPreviewColorMode();
		const dark = prefersDark.current;

		if (typeof document === 'undefined') return;
		const currentRequest = ++requestId;
		const mode = resolveEffectivePreviewColorMode(previewColorMode, dark);
		const root = document.documentElement;

		root.dataset.previewColorMode = mode;
		if (lastEffectiveMode !== null && lastEffectiveMode !== mode) {
			untrack(() => deps.onEffectiveModeChange?.());
		}
		lastEffectiveMode = mode;

		if (previewTheme === 'default') {
			delete root.dataset.previewTheme;
			root.dataset.colorMode = mode;
			clearStyleElement();
			return;
		}

		if (isBuiltinPreviewThemeId(previewTheme)) {
			root.dataset.previewTheme = previewTheme;
			root.dataset.colorMode = mode;
			ensureStyleElement().textContent = buildBuiltinPreviewThemeCss(previewTheme, mode);
			return;
		}

		const slug = previewTheme.slice('custom:'.length);
		deps.readPreviewTheme(slug)
			.then((rawCss) => {
				if (currentRequest !== requestId) return;
				const base = detectColorBase(slug, rawCss);
				root.dataset.previewTheme = 'custom';
				root.dataset.colorMode = base === 'auto' ? mode : base;
				ensureStyleElement().textContent = scopeCustomCssForPreview(rawCss);
			})
			.catch((error) => {
				if (currentRequest !== requestId) return;
				deps.onLoadFailed?.(error);
			});
	});
}
