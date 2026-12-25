import { PREVIEW_THEME_BASE_CSS } from './previewThemes.js';

export type PreviewColorBase = 'auto' | 'light' | 'dark';

export interface PreviewThemeMeta {
	name: string | null;
	description: string | null;
	base: PreviewColorBase;
}

export function isTyporaStyleCss(css: string): boolean {
	if (/\/\*\s*@compat\s*:\s*typora\s*\*\//i.test(css)) {
		return true;
	}
	const hasTyporaMarkers =
		/#write\b/.test(css) ||
		/\.md-fences\b/.test(css) ||
		/\.cm-s-inner\b/.test(css) ||
		/(?:^|[\s,}])content\s*\{/m.test(css) ||
		/--bg-color\s*:/.test(css) ||
		/--text-color\s*:/.test(css) ||
		/(?:^|[\s,}])body\s*\{/m.test(css) ||
		/(?:^|[\s,}])h[1-6]\s*[,{]/m.test(css);

	if (!hasTyporaMarkers) return false;

	const hasNativeMarkers = /--md-bg\s*:/.test(css) || /\.md-article\b/.test(css);
	const hasWriteOrBare =
		/#write\b/.test(css) ||
		/(?:^|[\s,}])body\s*\{/m.test(css) ||
		/(?:^|[\s,}])h[1-6]\s*[,{]/m.test(css);

	if (hasNativeMarkers && !hasWriteOrBare) {
		return false;
	}
	return true;
}

function hasAgyNativeTokens(css: string): boolean {
	return /--md-bg\s*:/.test(css) || /--md-fg\s*:/.test(css) || /--md-h[1-3]-fg\s*:/.test(css);
}

function parseHexLuminance(hex: string): number | null {
	const clean = hex.trim().replace(/^#/, '');
	let r: number;
	let g: number;
	let b: number;
	if (clean.length === 3 || clean.length === 4) {
		r = parseInt(clean[0] + clean[0], 16);
		g = parseInt(clean[1] + clean[1], 16);
		b = parseInt(clean[2] + clean[2], 16);
	} else if (clean.length === 6 || clean.length === 8) {
		r = parseInt(clean.slice(0, 2), 16);
		g = parseInt(clean.slice(2, 4), 16);
		b = parseInt(clean.slice(4, 6), 16);
	} else {
		return null;
	}
	if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
		return null;
	}
	return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function detectColorBase(slug: string, css: string): PreviewColorBase {
	const explicit = css.match(/\/\*\s*@base\s*:\s*(auto|light|dark)\s*\*\//i);
	if (explicit) {
		return explicit[1].toLowerCase() as PreviewColorBase;
	}
	if (/html\[data-color-mode\s*=\s*["']dark["']\]/i.test(css)) {
		return 'auto';
	}
	if (/(^|[-_])(dark|night|black|dracula|nord|monokai)($|[-_])/i.test(slug)) {
		return 'dark';
	}

	const bgVarMatches = [...css.matchAll(/--bg-color\s*:\s*(#[0-9a-fA-F]{3,8})/g)];
	if (bgVarMatches.length > 0) {
		const lum = parseHexLuminance(bgVarMatches[bgVarMatches.length - 1][1]);
		if (lum !== null) {
			return lum < 0.35 ? 'dark' : 'light';
		}
	}

	const blockBgMatch = css.match(
		/(?:^|[\s,}])(?:body|content|#write)\s*\{[^}]*background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,8})/im,
	);
	if (blockBgMatch) {
		const lum = parseHexLuminance(blockBgMatch[1]);
		if (lum !== null) {
			return lum < 0.35 ? 'dark' : 'light';
		}
	}

	if (
		isTyporaStyleCss(css) &&
		/(?:^|[\s,}])(?:body|#write)\s*\{[^}]*color\s*:\s*(?:black|#0{3,6}|#[1-4][0-9a-fA-F]{2}|#[1-4][0-9a-fA-F]{5})\b/im.test(
			css,
		)
	) {
		return 'light';
	}

	return 'auto';
}

export function parsePreviewThemeMeta(slug: string, css: string): PreviewThemeMeta {
	const head = css.slice(0, 2048);
	const nameMatch = head.match(/\/\*\s*@name\s*:\s*([^*]+?)\s*\*\//i);
	const descMatch = head.match(/\/\*\s*@description\s*:\s*([^*]+?)\s*\*\//i);
	return {
		name: nameMatch ? nameMatch[1].trim() : null,
		description: descMatch ? descMatch[1].trim() : null,
		base: detectColorBase(slug, css),
	};
}

export function stripExternalFontFaces(css: string): string {
	return css.replace(/@font-face\s*\{([^}]*)\}/gi, (full, body: string) => {
		const srcMatch = body.match(/src\s*:\s*([^;]+);?/i);
		if (!srcMatch) return full;
		const parts = srcMatch[1]
			.split(',')
			.map((p) => p.trim())
			.filter(Boolean);
		const kept = parts.filter((part) => {
			const urlMatch = part.match(/url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
			if (!urlMatch) return true;
			return /^data:/i.test(urlMatch[2].trim());
		});
		if (kept.length === 0) {
			return '/* @font-face removed (external local font unavailable) */';
		}
		return `@font-face {${body.replace(srcMatch[0], `src: ${kept.join(', ')};`)}}`;
	});
}

function splitTopLevelSelectors(selectorList: string): string[] {
	const result: string[] = [];
	let buf = '';
	let parenDepth = 0;
	let bracketDepth = 0;
	let quote: string | null = null;

	for (let i = 0; i < selectorList.length; i++) {
		const ch = selectorList[i];
		if (quote) {
			buf += ch;
			if (ch === '\\' && i + 1 < selectorList.length) {
				buf += selectorList[++i];
			} else if (ch === quote) {
				quote = null;
			}
			continue;
		}
		if (ch === '"' || ch === "'") {
			quote = ch;
			buf += ch;
			continue;
		}
		if (ch === '(') parenDepth++;
		else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
		else if (ch === '[') bracketDepth++;
		else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);

		if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
			const trimmed = buf.trim();
			if (trimmed) result.push(trimmed);
			buf = '';
			continue;
		}
		buf += ch;
	}
	const last = buf.trim();
	if (last) result.push(last);
	return result;
}

const CUSTOM_SCOPE = 'html[data-preview-theme="custom"]';
const PREVIEW_ROOT_TARGETS = `${CUSTOM_SCOPE} .viewer-pane, ${CUSTOM_SCOPE} .viewer-content, ${CUSTOM_SCOPE} .markdown-body`;

const CUSTOM_LAYOUT_GUARD_CSS = `
${CUSTOM_SCOPE} .viewer-content > .markdown-body:not(#print-root) {
	max-width: none !important;
	width: 100% !important;
	height: 100% !important;
	margin: 0 !important;
	overflow-y: auto !important;
}
`.trim();

function scopeSingleSelector(rawSel: string): string {
	const sel = rawSel.trim();
	if (!sel) return sel;

	if (sel === ':root') {
		return PREVIEW_ROOT_TARGETS;
	}
	const colorModeMatch = sel.match(/^html\[data-color-mode\s*=\s*["']?(light|dark)["']?\]$/i);
	if (colorModeMatch) {
		const mode = colorModeMatch[1].toLowerCase();
		const modeScope = `${CUSTOM_SCOPE}[data-color-mode="${mode}"]`;
		return `${modeScope} .viewer-pane, ${modeScope} .viewer-content, ${modeScope} .markdown-body`;
	}
	if (/^html\s*,\s*body$/i.test(sel)) {
		return `${CUSTOM_SCOPE} .viewer-content, ${CUSTOM_SCOPE} .markdown-body`;
	}

	let out = sel;

	// Typora and agy-md-theme container selectors -> Markpad's `.markdown-body`
	out = out.replace(/#write\s*\+\s*p\b/gi, '.markdown-body p');
	out = out.replace(/#write\b/gi, '.markdown-body');
	out = out.replace(/#preview-content\b/gi, '.markdown-body');
	out = out.replace(/#main-scroll\b/gi, '.viewer-content');
	out = out.replace(/\.md-article\b/gi, '.markdown-body');

	if (/^(?:html|body|content)$/i.test(out)) {
		return `${CUSTOM_SCOPE} .viewer-content, ${CUSTOM_SCOPE} .markdown-body`;
	}
	out = out.replace(/^body\s*>/i, '.markdown-body >');
	out = out.replace(/^content\s*>/i, '.markdown-body >');
	out = out.replace(/^body\s+/i, '.markdown-body ');
	out = out.replace(/^content\s+/i, '.markdown-body ');
	out = out.replace(/^html\s+/i, '.viewer-content ');

	if (out.startsWith(':root') || /^html\[/i.test(out)) {
		return out;
	}

	if (
		out.includes('.markdown-body') ||
		out.includes('.viewer-content') ||
		out.includes('.viewer-pane')
	) {
		return `${CUSTOM_SCOPE} ${out}`;
	}

	return `${CUSTOM_SCOPE} .markdown-body ${out}`;
}

function scopeSelectorList(selectorList: string): string {
	return splitTopLevelSelectors(selectorList)
		.map(scopeSingleSelector)
		.filter(Boolean)
		.join(', ');
}

function scopeCssBlock(css: string): string {
	let out = '';
	let i = 0;
	const n = css.length;

	while (i < n) {
		while (i < n && /\s/.test(css[i])) {
			out += css[i++];
		}
		if (i >= n) break;

		if (css[i] === '/' && css[i + 1] === '*') {
			const end = css.indexOf('*/', i + 2);
			if (end === -1) {
				out += css.slice(i);
				break;
			}
			out += css.slice(i, end + 2);
			i = end + 2;
			continue;
		}

		let prelude = '';
		let quote: string | null = null;
		while (i < n) {
			const ch = css[i];
			if (quote) {
				prelude += ch;
				if (ch === '\\' && i + 1 < n) {
					prelude += css[++i];
				} else if (ch === quote) {
					quote = null;
				}
				i++;
				continue;
			}
			if (ch === '/' && css[i + 1] === '*') {
				const end = css.indexOf('*/', i + 2);
				if (end === -1) {
					prelude += css.slice(i);
					i = n;
					break;
				}
				prelude += css.slice(i, end + 2);
				i = end + 2;
				continue;
			}
			if (ch === '"' || ch === "'") {
				quote = ch;
				prelude += ch;
				i++;
				continue;
			}
			if (ch === '{' || ch === ';') {
				break;
			}
			prelude += ch;
			i++;
		}

		if (i >= n) {
			out += prelude;
			break;
		}

		if (css[i] === ';') {
			out += `${prelude};`;
			i++;
			continue;
		}

		const blockStart = i + 1;
		let depth = 1;
		i++;
		quote = null;
		while (i < n && depth > 0) {
			const ch = css[i];
			if (quote) {
				if (ch === '\\' && i + 1 < n) {
					i += 2;
					continue;
				}
				if (ch === quote) quote = null;
				i++;
				continue;
			}
			if (ch === '/' && css[i + 1] === '*') {
				const end = css.indexOf('*/', i + 2);
				i = end === -1 ? n : end + 2;
				continue;
			}
			if (ch === '"' || ch === "'") {
				quote = ch;
				i++;
				continue;
			}
			if (ch === '{') depth++;
			else if (ch === '}') depth--;
			i++;
		}

		const bodyEnd = depth === 0 ? i - 1 : n;
		const body = css.slice(blockStart, bodyEnd);
		const trimmedPrelude = prelude.trim();

		if (trimmedPrelude.startsWith('@')) {
			const atName = trimmedPrelude.slice(1).split(/[\s(]/)[0].toLowerCase();
			if (atName === 'media' || atName === 'supports' || atName === 'layer' || atName === 'container') {
				out += `${trimmedPrelude} {\n${scopeCssBlock(body)}\n}`;
			} else {
				out += `${trimmedPrelude} {${body}}`;
			}
		} else {
			const scoped = scopeSelectorList(trimmedPrelude);
			out += `${scoped} {${body}}`;
		}
	}

	return out;
}

/**
 * Rewrites external custom CSS (Typora or agy-md-theme style) so that it is
 * safely scoped to Markpad's preview area (`.viewer-pane`, `.viewer-content`,
 * `.markdown-body`) without leaking styles into title bar, editor, or dialogs.
 */
export function scopeCustomCssForPreview(rawCss: string): string {
	const cleaned = stripExternalFontFaces(rawCss.replace(/^\uFEFF/, ''));
	const scoped = scopeCssBlock(cleaned);
	const body = hasAgyNativeTokens(cleaned)
		? `${PREVIEW_THEME_BASE_CSS}\n\n${scoped}`
		: scoped;
	return `${body}\n\n${CUSTOM_LAYOUT_GUARD_CSS}`;
}
