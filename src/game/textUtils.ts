// Deterministic text normalization used for riddle answer validation

export function textNormaliser(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
