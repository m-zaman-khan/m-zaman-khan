// The contract every README image keeps: one self-contained SVG, accessible, motion that can be switched off.
export const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Base styles are the finished frame; animations start from their first keyframe, so turning motion off shows the end.
export function svgDoc({ width, height, title, desc, css = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>` +
    `<style>${css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>` +
    `${body}</svg>\n`;
}

export function checkSvg(svg) {
  const problems = [];
  if (/<script/i.test(svg)) problems.push("script");
  if (/foreignObject/i.test(svg)) problems.push("foreignObject");
  if (/(?:href|src)\s*=\s*["']\s*https?:|url\(\s*["']?\s*https?:/i.test(svg)) problems.push("external URL");
  if (!/@media \(prefers-reduced-motion: reduce\)/.test(svg)) problems.push("no reduced-motion block");
  if (!/\sviewBox="/.test(svg)) problems.push("no viewBox");
  if (Buffer.byteLength(svg) > 400 * 1024) problems.push("over 400 KB");
  return problems;
}
