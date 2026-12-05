// Türkiye saatine göre gün ve saat. Planlayıcı ve oyun kuralları "bugün"ü ve saatleri buradan alır;
// sunucu hangi saat diliminde çalışırsa çalışsın sonuç aynı olur.

const BICIM = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
});

function parcalar(an: Date | string) {
  const p = Object.fromEntries(BICIM.formatToParts(new Date(an)).map((x) => [x.type, x.value]));
  return { gun: `${p.year}-${p.month}-${p.day}`, saat: Number(p.hour) };
}

// 'YYYY-MM-DD'
export const turkiyeGunu = (an: Date | string = new Date()) => parcalar(an).gun;

// 0-23
export const turkiyeSaati = (an: Date | string = new Date()) => parcalar(an).saat;
