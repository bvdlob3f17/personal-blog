import katex from 'katex';

export function renderMath(formula: string, displayMode = false): string {
  try {
    return katex.renderToString(formula, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
    });
  } catch {
    return formula;
  }
}
