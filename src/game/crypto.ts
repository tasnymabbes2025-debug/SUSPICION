// Exact TypeScript port of code/systems/crypto.c

function decaler(c: string, d: number): string {
  const code = c.charCodeAt(0);
  if (code >= 65 && code <= 90) {
    return String.fromCharCode(65 + ((((code - 65 + d) % 26) + 26) % 26));
  }
  if (code >= 97 && code <= 122) {
    return String.fromCharCode(97 + ((((code - 97 + d) % 26) + 26) % 26));
  }
  return c;
}

export function cryptoCesar(input: string, decalage: number): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    out += decaler(input[i], decalage);
  }
  return out;
}

export function cryptoVigenere(input: string, cle: string, sens: 1 | -1): string {
  let out = '';
  let k = 0;
  const cleanKey = (cle || '').toUpperCase().replace(/[^A-Z]/g, '');
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (/[a-zA-Z]/.test(c) && cleanKey.length > 0) {
      const d = cleanKey.charCodeAt(k % cleanKey.length) - 65;
      out += decaler(c, sens * d);
      k++;
    } else {
      out += c;
    }
  }
  return out;
}

function railIndices(len: number, rails: number): number[] {
  const ordre: number[] = [];
  const pas = 2 * (rails - 1);
  for (let r = 0; r < rails; r++) {
    for (let i = r; i < len; i += pas) {
      ordre.push(i);
      const bas = i + pas - 2 * r;
      if (r > 0 && r < rails - 1 && bas < len) {
        ordre.push(bas);
      }
    }
  }
  return ordre;
}

export function cryptoRailChiffrer(input: string, rails: number): string {
  if (rails < 2 || input.length < 2) return input;
  const ordre = railIndices(input.length, rails);
  return ordre.map((idx) => input[idx]).join('');
}

export function cryptoRailDechiffrer(input: string, rails: number): string {
  if (rails < 2 || input.length < 2) return input;
  const ordre = railIndices(input.length, rails);
  const out = new Array<string>(input.length);
  for (let i = 0; i < input.length; i++) {
    out[ordre[i]] = input[i];
  }
  return out.join('');
}

export function cryptoIndiceCoincidence(s: string): number {
  const f = new Array<number>(26).fill(0);
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i].toUpperCase();
    if (c >= 'A' && c <= 'Z') {
      f[c.charCodeAt(0) - 65]++;
      total++;
    }
  }
  if (total < 2) return 0;
  let somme = 0;
  for (let i = 0; i < 26; i++) somme += f[i] * (f[i] - 1);
  return Math.floor((1000 * somme) / (total * (total - 1)));
}
