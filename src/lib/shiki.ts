import { codeToHtml, bundledLanguages } from 'shiki';

const LANG_ALIASES: Record<string, string> = {
  'plain text': 'text',
  plaintext: 'text',
  text: 'text',
  'c++': 'cpp',
  'c#': 'csharp',
  'f#': 'fsharp',
  'objective-c': 'objc',
  shell: 'bash',
  sh: 'bash',
  zsh: 'bash',
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  rb: 'ruby',
  yml: 'yaml',
  md: 'markdown',
  'visual basic': 'vb',
};

function normalizeLanguage(lang?: string): string {
  const raw = (lang || 'text').trim().toLowerCase();
  const mapped = LANG_ALIASES[raw] || raw;
  if (mapped === 'text' || mapped === 'txt') return 'text';
  if (mapped in bundledLanguages) return mapped;
  return 'text';
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function highlightCode(code: string, lang?: string): Promise<string> {
  const safeLang = normalizeLanguage(lang);
  try {
    return await codeToHtml(code, {
      lang: safeLang,
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
    });
  } catch {
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
  }
}
