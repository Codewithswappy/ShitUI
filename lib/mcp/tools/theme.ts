import type { Component } from '../catalog';
type RegistryComponentFile = Component['files'][number];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Prefer public styling props when the component exposes them. The CLI
// installs upstream source, so the caller can apply these without editing it.
export function colorProps(name: string, color: string): Record<string, string> | undefined {
  switch (name) {
    case 'liquid-button':
      return { backgroundColor: 'bg-[' + color + ']' };
    case 'chat-onboarding':
      return { accentColor: color };
    case 'toast-tabs':
      return { ringColor: color };
    case 'hold-to-delete':
      return { waveColor: color };
    case 'retro-pixel-button':
      return { pixelColor: color };
    case 'word-magnet':
      return { textColor: color };
    default:
      return undefined;
  }
}

export function applyBrandAccentColor(
  files: RegistryComponentFile[],
  accentColor: string
): { files: RegistryComponentFile[]; replacements: number } {
  let replacements = 0;
  const normalizedHex = accentColor.toLowerCase();
  const updated = files.map((file) => {
    let next = file.content;
    next = next.replace(/#(?:3a7bff|3074fe|2563eb)(?![0-9a-f])/gi, (match) => {
      if (match.toLowerCase() !== normalizedHex) replacements++;
      return normalizedHex;
    });
    const rgbaRegex = /rgba\(\s*58\s*,\s*123\s*,\s*255\s*,\s*(0?\.\d+)\s*\)/gi;
    const rgbaMatches = next.match(rgbaRegex);
    if (rgbaMatches) {
      replacements += rgbaMatches.length;
      next = next.replace(rgbaRegex, (_match, alpha: string) =>
        hexToRgba(normalizedHex, Number(alpha))
      );
    }
    return { ...file, content: next };
  });
  return { files: updated, replacements };
}
