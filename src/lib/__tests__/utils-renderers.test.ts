import { describe, it, expect } from 'vitest';
import {
  isValidNotionId,
  normalizeNotionId,
  slugifyHeading,
  calculateReadingTime,
} from '@/lib/utils';
import { highlightCode } from '@/lib/shiki';
import { renderMath } from '@/lib/katex';

describe('utils', () => {
  it('validates Notion UUIDs strictly', () => {
    expect(isValidNotionId('1234567890abcdef1234567890abcdef')).toBe(true);
    expect(isValidNotionId('12345678-90ab-cdef-1234-567890abcdef')).toBe(true);
    expect(isValidNotionId('https://evil.com/image.png')).toBe(false);
    expect(isValidNotionId('../secret')).toBe(false);
    expect(isValidNotionId('')).toBe(false);
    expect(isValidNotionId('not-a-uuid')).toBe(false);
  });

  it('normalizes compact Notion ID to dashed UUID', () => {
    expect(normalizeNotionId('1234567890ABCDEF1234567890abcdef')).toBe(
      '12345678-90ab-cdef-1234-567890abcdef'
    );
  });

  it('slugifies Chinese and English headings cleanly', () => {
    expect(slugifyHeading('为什么选择 Next.js 16')).toBe('为什么选择-nextjs-16');
    expect(slugifyHeading('  Edge Proxy & Caching! ')).toBe('edge-proxy-caching');
  });

  it('calculates reading time for mixed CJK and English text', () => {
    expect(calculateReadingTime('你好')).toBe(1);
    expect(calculateReadingTime('字'.repeat(650))).toBe(3);
    expect(calculateReadingTime('word '.repeat(450))).toBe(3);
  });
});

describe('shiki highlighter', () => {
  it('highlights valid TypeScript code with dual themes', async () => {
    const html = await highlightCode('const x: number = 42;', 'typescript');
    expect(html).toContain('shiki');
    expect(html).toContain('--shiki-light');
    expect(html).toContain('--shiki-dark');
  });

  it('falls back gracefully on plain text and unknown languages', async () => {
    const plain = await highlightCode('hello world', 'plain text');
    expect(plain).toContain('hello world');

    const unknown = await highlightCode('foo bar', 'nonexistent-lang-xyz');
    expect(unknown).toContain('foo bar');
    expect(unknown).toContain('<pre');
  });
});

describe('katex renderer', () => {
  it('renders valid display math into katex HTML', () => {
    const html = renderMath('E = mc^2', true);
    expect(html).toContain('katex');
    expect(html).toContain('mc');
  });

  it('does not throw on broken LaTeX input', () => {
    expect(() => renderMath('\\frac{1}{', true)).not.toThrow();
    const html = renderMath('\\frac{1}{', false);
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(0);
  });
});
