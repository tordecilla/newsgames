export const illustrationPalette = ['none','#e8b44e','#f1d591','#b6c6b7','#d0d0bd','#d8c49c','#fbf5e5','#c8bba4','#b8cab7','#a4b9b0','#e7b6a2','#7e9a7c','#f7f6ee'];

// Only geometric paths and a fixed palette are accepted; never render agent HTML.
export function validateIllustration(value) {
 if (!value || typeof value.description !== 'string' || !value.description.trim() || value.description.length > 300 || !Array.isArray(value.paths) || value.paths.length < 3 || value.paths.length > 32) throw new Error('Each entry needs its own illustration, with a description and 3–32 paths.');
 for (const path of value.paths) {
  if (!path || typeof path.d !== 'string' || path.d.length > 2400 || !/^[MmLlHhVvCcSsQqTtAaZz0-9.,+\s-]+$/.test(path.d) || !/^[Mm]/.test(path.d.trim()) || !illustrationPalette.includes(path.fill)) throw new Error('Illustrations must use safe SVG paths and the supplied palette.');
  const numbers=path.d.match(/[+-]?(?:\d*\.\d+|\d+\.?\d*)/g)||[];
  if (numbers.some(number=>!Number.isFinite(Number(number))||Math.abs(Number(number))>1000)) throw new Error('Illustration coordinates are out of range.');
 }
 return value;
}

export function illustrationFingerprint(value) {
 validateIllustration(value);
 // Descriptions, colors and path order cannot disguise an identical drawing.
 return JSON.stringify(value.paths.map(path=>path.d.match(/[MmLlHhVvCcSsQqTtAaZz]|[+-]?(?:\d*\.\d+|\d+\.?\d*)/g).map(token=>/^[A-Za-z]$/.test(token)?token:String(Number(token))).join(' ')).sort());
}

export function validateNewIllustration(event, siblings=[]) {
 validateIllustration(event?.illustration);
 const fingerprint=illustrationFingerprint(event.illustration);
 if (siblings.some(other=>other.illustration && illustrationFingerprint(other.illustration)===fingerprint)) throw new Error('This illustration is already used on this quiz page. Regenerate for a distinct event illustration.');
}
