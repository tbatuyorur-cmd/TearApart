// JSON şeması doğrulayıcı: API isteklerinin ve AI cevaplarının beklenen yapıda olup olmadığını kontrol eder.
// Yalnızca kullandığımız özellikler: type (tek ya da dizi), enum, minimum, maximum, minLength, maxLength,
// pattern, format: 'date', items, minItems, maxItems, properties, required, additionalProperties.

export type Sema = Record<string, unknown>;

// Yardımcılar. nesne() fazla alana izin vermez; zorunlu verilmezse bütün alanlar zorunludur.
export const nesne = (props: Record<string, Sema>, zorunlu = Object.keys(props)): Sema => ({
  type: 'object', properties: props, required: zorunlu, additionalProperties: false,
});
export const dizi = (items: Sema, ek: Sema = {}): Sema => ({ type: 'array', items, ...ek });
export const metin = (ek: Sema = {}): Sema => ({ type: 'string', ...ek });
export const tam = (minimum: number, maximum: number): Sema => ({ type: 'integer', minimum, maximum });
export const UUID: Sema = metin({ pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' });
export const TARIH: Sema = metin({ format: 'date' });

// Ay 00 ya da 13+ geçersiz Date üretir; toISOString() o zaman hata fırlatır, önce isNaN ile elenir.
const gercekTarih = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().startsWith(s);
};

export function dogrula(deger: unknown, sema: Sema, yol = '$'): string[] {
  const tipler = ([] as unknown[]).concat(sema.type ?? []);
  const tipi = deger === null ? 'null' : Array.isArray(deger) ? 'array'
    : Number.isInteger(deger) ? 'integer' : typeof deger;
  const uyar = tipler.some((t) => t === tipi || (t === 'number' && tipi === 'integer'));
  if (!uyar) return [`${yol}: ${tipler.join('|')} bekleniyordu, ${tipi} geldi`];
  const hatalar: string[] = [];
  if (sema.enum && !(sema.enum as unknown[]).includes(deger)) hatalar.push(`${yol}: izinli değer değil (${deger})`);
  if (typeof deger === 'number') {
    if (sema.minimum !== undefined && deger < (sema.minimum as number)) hatalar.push(`${yol}: ${deger} < ${sema.minimum}`);
    if (sema.maximum !== undefined && deger > (sema.maximum as number)) hatalar.push(`${yol}: ${deger} > ${sema.maximum}`);
  }
  if (typeof deger === 'string') {
    const uzunluk = [...deger.trim()].length;
    if (sema.minLength !== undefined && uzunluk < (sema.minLength as number)) hatalar.push(`${yol}: en az ${sema.minLength} karakter`);
    if (sema.maxLength !== undefined && uzunluk > (sema.maxLength as number)) hatalar.push(`${yol}: en fazla ${sema.maxLength} karakter`);
    if (sema.pattern && !new RegExp(sema.pattern as string).test(deger)) hatalar.push(`${yol}: biçim hatalı`);
    if (sema.format === 'date' && !gercekTarih(deger)) hatalar.push(`${yol}: YYYY-AA-GG biçiminde geçerli bir tarih değil`);
  }
  if (tipi === 'array') {
    const d = deger as unknown[];
    if (sema.minItems !== undefined && d.length < (sema.minItems as number)) hatalar.push(`${yol}: en az ${sema.minItems} öğe`);
    if (sema.maxItems !== undefined && d.length > (sema.maxItems as number)) hatalar.push(`${yol}: en fazla ${sema.maxItems} öğe`);
    d.forEach((x, i) => hatalar.push(...dogrula(x, sema.items as Sema, `${yol}[${i}]`)));
  }
  if (tipi === 'object') {
    const props = (sema.properties ?? {}) as Record<string, Sema>;
    for (const k of (sema.required ?? []) as string[]) if (!(k in (deger as object))) hatalar.push(`${yol}.${k}: eksik`);
    for (const [k, v] of Object.entries(deger as object)) {
      if (props[k]) hatalar.push(...dogrula(v, props[k], `${yol}.${k}`));
      else if (sema.additionalProperties === false) hatalar.push(`${yol}.${k}: fazla alan`);
    }
  }
  return hatalar;
}
