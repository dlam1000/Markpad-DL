import { systemDarkQuery } from './colorsEffect.svelte.js';
import { detectColorBase, scopeCustomCssForPreview } from './previewCssCompat.js';
import {
	buildBuiltinPreviewThemeCss,
	isBuiltinPreviewThemeId,
	type PreviewThemeSetting,
} from './previewThemes.js';

export const PREVIEW_THEME_STYLE_ID = 'markpad-preview-theme-style';

export interface PreviewThemeEffectDeps {
	readPreviewTheme(slug: string): Promise<string>;
	onLoadFailed?(error: unknown): void;
}

function getEffectiveColorMode(appTheme: string, prefersDark: boolean): 'light' | 'dark' {
	if (appTheme === 'dark') return 'dark';
	if (appTheme === 'light') return 'light';
	const root = typeof document !== 'undefined' ? document.documentElement : null;
	if (root?.dataset.themeType === 'dark') return 'dark';
	if (root?.dataset.themeType === 'light') return 'light';
	return prefersDark ? 'dark' : 'light';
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
 * `data-color-mode` attributes on `<html>` synchronized with settings and
 * effective light/dark appearance (including async VS Code themes).
 */
export function followPreviewTheme(
	getPreviewTheme: () => PreviewThemeSetting,
	getAppTheme: () => string,
	deps: PreviewThemeEffectDeps,
): void {
	const prefersDark = systemDarkQuery();
	let domThemeTick = $state(0);
	let requestId = 0;

	$effect(() => {
		if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
		const observer = new MutationObserver(() => {
			domThemeTick += 1;
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme', 'data-theme-type'],
		});
		return () => observer.disconnect();
	});

	$effect(() => {
		const previewTheme = getPreviewTheme();
		const appTheme = getAppTheme();
		const dark = prefersDark.current;
		void domThemeTick;

		if (typeof document === 'undefined') return;
		const currentRequest = ++requestId;
		const mode = getEffectiveColorMode(appTheme, dark);
		const root = document.documentElement;

		if (previewTheme === 'default') {
			delete root.dataset.previewTheme;
			delete root.dataset.colorMode;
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
