import test from 'node:test';
import assert from 'node:assert/strict';
import {
	BUILTIN_PREVIEW_THEMES,
	buildBuiltinPreviewThemeCss,
	isPreviewColorMode,
	isPreviewThemeSetting,
	resolveEffectivePreviewColorMode,
	resolvePreviewColorMode,
	resolvePreviewTheme,
} from '../src/lib/utils/previewThemes.js';
import {
	detectColorBase,
	isTyporaStyleCss,
	parsePreviewThemeMeta,
	scopeCustomCssForPreview,
} from '../src/lib/utils/previewCssCompat.js';
import { buildExportDocument } from '../src/lib/utils/export.js';
import { getSupportedLanguages, type Translation } from '../src/lib/utils/i18n.js';
import { translations } from './allTranslations.js';

test('preview theme setting validation and fallback', () => {
	assert.equal(isPreviewThemeSetting('default'), true);
	assert.equal(isPreviewThemeSetting('cobalt'), true);
	assert.equal(isPreviewThemeSetting('docs'), true);
	assert.equal(isPreviewThemeSetting('custom:warm-mint'), true);
	assert.equal(isPreviewThemeSetting('custom:'), false);
	assert.equal(isPreviewThemeSetting('unknown-theme'), false);
	assert.equal(resolvePreviewTheme('paper'), 'paper');
	assert.equal(resolvePreviewTheme('invalid'), 'default');
	assert.equal(resolvePreviewTheme(null), 'default');
});

test('preview color mode validation and resolution', () => {
	assert.equal(isPreviewColorMode('system'), true);
	assert.equal(isPreviewColorMode('light'), true);
	assert.equal(isPreviewColorMode('dark'), true);
	assert.equal(isPreviewColorMode('followEditor'), false);
	assert.equal(isPreviewColorMode('invalid'), false);
	assert.equal(resolvePreviewColorMode('dark'), 'dark');
	assert.equal(resolvePreviewColorMode('followEditor'), 'system');
	assert.equal(resolvePreviewColorMode(null), 'system');
	assert.equal(resolveEffectivePreviewColorMode('system', true), 'dark');
	assert.equal(resolveEffectivePreviewColorMode('system', false), 'light');
	assert.equal(resolveEffectivePreviewColorMode('light', true), 'light');
	assert.equal(resolveEffectivePreviewColorMode('dark', false), 'dark');
});

test('all 5 built-in preview themes emit light, dark, and print-root CSS', () => {
	assert.equal(BUILTIN_PREVIEW_THEMES.length, 5);
	for (const theme of BUILTIN_PREVIEW_THEMES) {
		const lightCss = buildBuiltinPreviewThemeCss(theme.id, 'light');
		const darkCss = buildBuiltinPreviewThemeCss(theme.id, 'dark');
		assert.ok(lightCss.includes(`html[data-preview-theme="${theme.id}"]`), `${theme.id} html --md-bg scope`);
		assert.ok(lightCss.includes(`--md-bg: ${theme.light['--md-bg']};`), `${theme.id} light --md-bg`);
		assert.ok(darkCss.includes(`--md-bg: ${theme.dark['--md-bg']};`), `${theme.id} dark --md-bg`);
		assert.ok(darkCss.includes('#print-root.markdown-body'), `${theme.id} print-root override`);
		assert.ok(darkCss.includes(`--md-bg: ${theme.light['--md-bg']};`), `${theme.id} print-root uses light palette`);
		assert.ok(lightCss.includes('.markdown-body'), `${theme.id} scopes rules to .markdown-body`);
	}
});

test('scopeCustomCssForPreview adapts Typora CSS without leaking global selectors', () => {
	const typoraCss = `
		/* @name: Typora Sample */
		/* @description: A sample Typora theme */
		body { background: #ffffff; color: #222222; }
		#write { max-width: 800px; }
		#write code { color: #e96900; }
		h1, h2 { border-bottom: 1px solid #ddd; }
		@media screen and (max-width: 600px) {
			p { font-size: 14px; }
		}
		@keyframes fadeIn {
			from { opacity: 0; }
			to { opacity: 1; }
		}
	`;
	assert.equal(isTyporaStyleCss(typoraCss), true);
	assert.equal(detectColorBase('sample', typoraCss), 'light');
	const meta = parsePreviewThemeMeta('sample', typoraCss);
	assert.equal(meta.name, 'Typora Sample');
	assert.equal(meta.description, 'A sample Typora theme');

	const scoped = scopeCustomCssForPreview(typoraCss);
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .viewer-content, html[data-preview-theme="custom"] .markdown-body { background: #ffffff; color: #222222; }'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .markdown-body { max-width: 800px; }'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .markdown-body code { color: #e96900; }'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .markdown-body h1, html[data-preview-theme="custom"] .markdown-body h2'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .markdown-body p { font-size: 14px; }'));
	assert.ok(scoped.includes('@keyframes fadeIn'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .viewer-content > .markdown-body:not(#print-root)'));
	assert.ok(scoped.includes('max-width: none !important;'));
});

test('scopeCustomCssForPreview supports agy-md-theme native tokens and .md-article', () => {
	const agyCss = `
		/* @name: Mint */
		/* @base: auto */
		:root { --md-bg: #f7fbfa; --md-fg: #1f2937; }
		html[data-color-mode="dark"] { --md-bg: #141818; }
		.md-article h1 { border-bottom: 2px solid #10b981; }
	`;
	const scoped = scopeCustomCssForPreview(agyCss);
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .viewer-pane, html[data-preview-theme="custom"] .viewer-content, html[data-preview-theme="custom"] .markdown-body { --md-bg: #f7fbfa;'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"][data-color-mode="dark"] .viewer-pane, html[data-preview-theme="custom"][data-color-mode="dark"] .viewer-content, html[data-preview-theme="custom"][data-color-mode="dark"] .markdown-body'));
	assert.ok(scoped.includes('html[data-preview-theme="custom"] .markdown-body h1 { border-bottom: 2px solid #10b981; }'));
	assert.ok(scoped.includes('background-color: var(--md-bg'));
});

test('buildExportDocument safely emits preview-theme and color-mode attributes', () => {
	const html = buildExportDocument({
		theme: 'dark',
		previewTheme: 'paper',
		colorMode: 'dark',
		title: 'Doc',
		styles: '',
		articleHtml: '<p>Hello</p>',
		contentWidth: 880,
		appearance: {
			fontFamily: 'Segoe UI',
			fontSize: 16,
			codeFontFamily: 'Consolas',
			codeFontSize: 14,
			highlightColor: '#ffd000',
		},
		tableZebra: true,
	});
	assert.ok(html.includes('data-theme="dark"'));
	assert.ok(html.includes('data-preview-theme="paper"'));
	assert.ok(html.includes('data-color-mode="dark"'));
	assert.ok(html.includes('var(--md-bg, var(--color-canvas-default, #ffffff))'));

	const unsafe = buildExportDocument({
		theme: 'dark',
		previewTheme: 'paper" onclick="alert(1)',
		colorMode: 'bad value',
		title: 'Doc',
		styles: '',
		articleHtml: '<p>Hello</p>',
		contentWidth: 880,
		appearance: {
			fontFamily: 'Segoe UI',
			fontSize: 16,
			codeFontFamily: 'Consolas',
			codeFontSize: 14,
			highlightColor: '#ffd000',
		},
		tableZebra: true,
	});
	assert.ok(!unsafe.includes('data-preview-theme='));
	assert.ok(!unsafe.includes('data-color-mode='));

	const withPageBg = buildExportDocument({
		theme: 'light',
		previewTheme: 'paper',
		colorMode: 'light',
		pageBackground: 'rgb(250, 246, 238)',
		title: 'Doc',
		styles: 'body::after { content: "</style><script>alert(1)</script>"; }',
		articleHtml: '<p>Hello</p>',
		contentWidth: 880,
		appearance: {
			fontFamily: 'Segoe UI',
			fontSize: 16,
			codeFontFamily: 'Consolas',
			codeFontSize: 14,
			highlightColor: '#ffd000',
		},
		tableZebra: true,
	});
	assert.ok(withPageBg.includes('background-color: rgb(250, 246, 238);'));
	assert.ok(withPageBg.includes('<\\/style>'));
	assert.ok(!withPageBg.includes('"</style>'));

	const unsafeBg = buildExportDocument({
		theme: 'light',
		pageBackground: 'red; background-image: url(evil)',
		title: 'Doc',
		styles: '',
		articleHtml: '<p>Hello</p>',
		contentWidth: 880,
		appearance: {
			fontFamily: 'Segoe UI',
			fontSize: 16,
			codeFontFamily: 'Consolas',
			codeFontSize: 14,
			highlightColor: '#ffd000',
		},
		tableZebra: true,
	});
	assert.ok(unsafeBg.includes('var(--md-bg, var(--color-canvas-default, #ffffff))'));
});

test('all 26 locales define every new preview-theme and originalMarkpad key', () => {
	const requiredKeys = [
		'settings.previewTheme',
		'settings.previewThemeDefault',
		'settings.builtinPreviewThemes',
		'settings.customPreviewThemes',
		'settings.importPreviewTheme',
		'settings.importCssFiles',
		'settings.importCssFolder',
		'settings.openPreviewThemesFolder',
		'settings.deleteSelectedPreviewTheme',
		'settings.previewThemeImportSuccess',
		'settings.previewThemeImportFailed',
		'menu.originalMarkpad',
		'menu.editorTheme',
		'menu.previewTheme',
		'tooltip.editorTheme',
		'tooltip.previewTheme',
		'theme.previewThemes',
		'theme.previewDefault',
		'theme.shortSystem',
		'theme.shortLight',
		'theme.shortDark',
		'settings.editorThemeSection',
		'settings.editorThemeSectionHint',
		'settings.previewThemeSection',
		'settings.previewColorMode',
		'settings.previewColorModeCustomHint',
		'settings.importVscodeJsonFiles',
		'settings.openVscodeThemesFolder',
		'settings.vscodeThemeImportSuccess',
		'settings.vscodeThemeImportFailed',
		'settings.customColorTweaks',
	];

	const getNested = (dict: Translation, dotted: string): unknown =>
		dotted.split('.').reduce<unknown>(
			(acc, part) => (acc && typeof acc === 'object' && part in acc ? (acc as Record<string, unknown>)[part] : undefined),
			dict,
		);

	const langs = getSupportedLanguages();
	assert.equal(langs.length, 26);
	for (const { code } of langs) {
		const dict = translations[code];
		for (const key of requiredKeys) {
			const value = getNested(dict, key);
			assert.equal(typeof value, 'string', `${code} missing ${key}`);
			assert.ok((value as string).trim().length > 0, `${code} empty ${key}`);
			if (key === 'settings.previewThemeImportSuccess' || key === 'settings.vscodeThemeImportSuccess') {
				assert.ok((value as string).includes('{{count}}'), `${code} ${key} missing {{count}}`);
			}
		}
	}
});
