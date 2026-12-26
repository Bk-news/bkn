// يفهم اليوميات: يحوّل «مشيت نص ساعة وشربت موية» إلى قائمة أفعال.
function readDiary(text, custom, hour) {
  const norm = s => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').toLowerCase();
  const words = { نص: .5, نصف: .5, ربع: .25, واحد: 1, واحده: 1, ثنتين: 2, اثنين: 2, كوبين: 2, كاسين: 2, ساعتين: 2, ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, ثمانيه: 8, ثماني: 8, تسع: 9, تسعه: 9, عشر: 10, عشره: 10 };
  const num = s => { const m = s.match(/\d+(\.\d+)?/); if (m) return +m[0]; for (const w of s.split(/\s+/)) if (w in words) return words[w]; return null };
  const out = [];
  const add = a => { const x = out.find(o => o.k === a.k); if (!x) out.push(a); else if (a.k === 'water') x.n = x.n === 'all' || a.n === 'all' ? 'all' : x.n + a.n; else Object.assign(x, a) };
  // نقسم الكلام لجمل قصيرة عشان النفي في جملة ما يأثر على الثانية
  const verbs = 'مشيت|تمشيت|شربت|فرشت|نظفت|قريت|قرات|تلوت|راجعت|حفظت|خلصت|انهيت|كملت|سويت|اخذت|درست|ذاكرت|تعلمت|نمت';
  const parts = norm(text).replace(new RegExp('(^|\\s)[وف](?=(ما\\s+)?(' + verbs + ')(\\s|$))', 'g'), '$1\n')
    .split(/[\n،,؛;.!؟?](?!\d)|\s(?:بس|لكن|ولكن|ثم|وبعدها|وبعدين|بعدين)\s/);
  let last = '';
  for (let c of parts) {
    c = ' ' + c.trim() + ' ';
    const did = re => {
      const m = c.match(new RegExp('\\s(?:' + re + ')(?=\\s)')); if (!m) return false;
      const before = c.slice(0, m.index).trim().split(/\s+/), a = before[before.length - 1], b = before[before.length - 2];
      const neg = /^(و|ف)?(ما|لم|لا|مو|ماقد|نسيت|ولا)$/;
      if (neg.test(a)) return /^(و|ف)?(بعد|عقب|يوم|اول|كل|من)$/.test(b || '');
      if (a === 'قد' && neg.test(b || '')) return false;
      return !(/^(لو|اذا|ليتني|ياليتني|ياليت|ليت)$/.test(a));
    };
    const has = re => new RegExp('\\s(?:و|ف|ب|ال|بال|وال|لل)*(?:' + re + ')(?=\\s)').test(c);
    const fin = 'خلصت|انهيت|كملت|سويت';
    if (did('مشيت|تمشيت') || (has('مشي|مشيي') && did(fin))) {
      const u = c.match(/ساعه|ساعتين/), n = num(c), half = /ساعه ونص|ساعه ونصف/.test(c);
      const min = half ? ((/\d/.test(c) ? n : 1) + .5) * 60 : u ? (n ?? 1) * 60 : /دقيق|دقايق|دقائق/.test(c) ? n : null;
      add({ k: 'walk', ...(min ? { n: Math.round(min) } : {}) });
    }
    const wet = has('مويه|ماء|ماي|مويتي|موي'), cup = has('كوب|اكواب|كوبين|كاس|كاسات|كاسين'), other = /قهوه|شاي|عصير|حليب|بيبسي|كرك|لبن/.test(c);
    if (did('شربت') && (wet || (cup && !other))) add({ k: 'water', n: has('كل|كامل|كامله') ? 'all' : Math.max(1, Math.round((other ? 1 : num(c)) ?? 1)) });
    else if (did(fin) && wet) add({ k: 'water', n: 'all' });
    if ((did('فرشت|نظفت|فرشيت') && !/بيت|غرف|سياره|مطبخ/.test(c)) || (/تفريش|اسنان/.test(c) && did(fin))) {
      const l = /غدا/.test(c), n = /نوم|انام|ليل/.test(c);
      if (l || (!n && hour < 18)) add({ k: 'brush1' });
      if (n || (!l && hour >= 18)) add({ k: 'brush2' });
    }
    if (did('قريت|قرات|تلوت|راجعت|حفظت|' + fin) && has('ورد|وردي|قران|القران|جزء|سوره|صفحات من القران')) add({ k: 'quran' });
    const eng = /ان[جقك]ليزي/.test(c);
    if ((did('درست|اخذت|ذاكرت|تعلمت|راجعت|حضرت|' + fin) && (eng || has('درس|الدرس|درسي'))) || (did('درست|تعلمت|اخذت') && eng)) add({ k: 'english' });
    if (did('نمت')) { let n = num(c); if (n != null && /ونص/.test(c) && n >= 1) n += .5; else if (/ساعه ونص/.test(c)) n = 1.5; if (n && n <= 16) add({ k: 'sleep', n }) }
    for (const h of custom) for (const w of [h.word, h.name]) {
      const t = norm(w || '').trim(); if (!t) continue;
      const e = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (w === h.word ? did('و?' + e) : (c.includes(' ' + t + ' ') && did(fin + '|درست|اخذت|قريت'))) add({ k: h.id });
    }
    last = c;
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = readDiary;
