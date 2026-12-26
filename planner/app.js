{
/* ===== أدوات ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const P = {
  book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 3-7-2-3 2-4 3 3 3 1M12 14l3 3 1 4M10 11l-3 1-1-3"/>', brush: '<path d="M3 21 21 3M13.500 10.500l-3-3M16 8l-3-3M18.500 5.500l-3-3"/>',
  talk: '<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', star: '<path d="m12 3 2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.100L6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>',
  moon: '<path d="M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z"/>', home: '<path d="M4 20V9l8-6 8 6v11zM10 20v-6h4v6"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
  flag: '<path d="M5 21V4h13l-3 4 3 4H5"/>', gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4s4-2 5 3c1-5 5-5 5-3s-2 3-5 3z"/>', chart: '<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>',
  tick: '<path d="m4 12 6 6L20 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.star}</svg>`;
document.querySelectorAll('svg.i:not([viewBox])').forEach(s => s.setAttribute('viewBox', '0 0 24 24'));
const pad = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) };
const shift = (k, n) => { const d = dt(k); d.setDate(d.getDate() + n); return key(d) };
const today = () => key(new Date());
const D = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const nice = k => { const d = dt(k); return `${d.getDate()} ${M[d.getMonth()]}` };
const num = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? `${num(n)} ${few}` : `${num(n)} ${many}`;
const daysW = n => n === 0 ? '0 يوم' : cnt(n, 'يوم واحد', 'يومين', 'أيام', 'يوم'), ptsW = n => n === 0 ? '0 نقطة' : cnt(n, 'نقطة وحدة', 'نقطتين', 'نقاط', 'نقطة');
const hrsW = n => Number.isInteger(n) ? cnt(n, 'ساعة وحدة', 'ساعتين', 'ساعات', 'ساعة') : `${num(n)} ساعة`;
const west = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,٬\s]/g, '').replace('٫', '.');

/* ===== التخزين =====
   base: آخر نسخة من الحساب. dirty: تعديلات لسه ما وصلت الحساب. كلها تنحفظ نسخة منها في المتصفح.
   كل يوم/عادة/هدف مستند مستقل، والتعديل يرسل الحقول اللي تغيرت بس، فما يمسح جهاز شغل جهاز ثاني.
   لا تغيّر أسماء المفاتيح ولا المعرّفات في أي تحديث قادم: day-، habit-، goal-، reward-، redeem-، week-، month-، settings */
const LS = 'planner-27';
let base = {}, dirty = {}, owner = null, col = null, live = false, mode = 'wait', lsOK = true, cache = {}, retry = 0;
try { const j = JSON.parse(localStorage.getItem(LS) || '{}'); base = j.base || {}; dirty = j.dirty || {}; owner = j.owner || null } catch { lsOK = false }
const keep = () => { try { localStorage.setItem(LS, JSON.stringify({ base, dirty, owner })); lsOK = true } catch { lsOK = false } };
const get = id => cache[id] || (cache[id] = { ...base[id], ...dirty[id] });
const ids = p => [...new Set([...Object.keys(base), ...Object.keys(dirty)])].filter(i => i.startsWith(p)).sort();
const put = (id, o) => { dirty[id] = { ...dirty[id], ...o }; cache = {}; keep(); flush(); status() };
const busy = new Set();
function flush() {
  if (!col || !live) return;
  for (const id of Object.keys(dirty)) {
    if (busy.has(id)) continue;
    const sent = { ...dirty[id] }; busy.add(id);
    const ref = col.doc(id), w = base[id] ? ref.update(sent) : ref.set(sent);
    w.then(() => {
      base[id] = { ...base[id], ...sent };
      for (const f in sent) if (dirty[id] && dirty[id][f] === sent[f]) delete dirty[id][f];
      if (dirty[id] && !Object.keys(dirty[id]).length) delete dirty[id];
      cache = {}; retry = 0; mode = 'ok'; keep(); busy.delete(id); status(); if (dirty[id]) flush();
    }, e => {
      busy.delete(id); mode = e?.code === 'quota_exceeded' ? 'full' : ['revoked', 'not_granted', 'capability_disabled', 'invalid_argument'].includes(e?.code) ? 'local' : 'off'; status();
      if (mode === 'off') setTimeout(flush, Math.min(60000, 3000 * 2 ** retry++));
    });
  }
}
addEventListener('online', () => { retry = 0; flush() });
function status() {
  const s = $('#sync'); s.dataset.s = lsOK ? 'ok' : 'local'; s.textContent = lsOK ? 'محفوظ' : 'ما ينحفظ';
  $('#note').hidden = lsOK; $('#note').textContent = lsOK ? '' : 'الحفظ مقفل في هذا المتصفح (يمكن أنك في التصفح الخاص). افتح البلانر من نافذة عادية.';
}
// رمز النسخة: كل البيانات في سطر واحد، للنقل بين الأجهزة وللنسخ الاحتياطي
const pack = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => { const o = JSON.parse(decodeURIComponent(escape(atob(s.trim().replace(/-/g, '+').replace(/_/g, '/'))))); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; const ok = {}; for (const k in o) if (/^(day|habit|goal|reward|redeem|week|month)-[\w-]+$|^settings$/.test(k) && o[k] && typeof o[k] === 'object') ok[k] = o[k]; if (!Object.keys(ok).length) throw 0; return ok };
const dump = () => { const o = {}; ids('').forEach(k => { o[k] = get(k) }); return o };
function connect() {
  mode = 'local'; const m = location.hash.match(/^#b=(.+)/); // رابط أول مرة يجيب الأهداف معه، وما يلمس بيانات موجودة
  if (m && !ids('').length) try { dirty = unpack(m[1]); cache = {}; keep(); render() } catch { }
  status(); navigator.storage?.persist?.().catch(() => { });
}

/* ===== العادات والأهداف: الأساس هنا، وتعديلاتك فوقه ===== */
const HAB = { quran: { name: 'ورد القرآن', cat: 'deen', ic: 'book' }, water: { name: 'شرب الموية', cat: 'health', ic: 'drop' }, walk: { name: 'المشي', cat: 'health', ic: 'walk' }, brush1: { name: 'تفريش بعد الغداء', cat: 'health', ic: 'brush' }, brush2: { name: 'تفريش قبل النوم', cat: 'health', ic: 'moon' }, english: { name: 'درس الإنجليزي', cat: 'work', ic: 'talk' } };
const GOAL = {}; // الأهداف ما تنكتب هنا لأن الكود عام؛ تجي من رمز النسخة أو يضيفها المستخدم
const REW = { r1: { name: 'قهوة مختصة على كيفي', cost: 300 }, r2: { name: 'طلعة أو عشا حلو', cost: 1000 }, r3: { name: 'أشتري شي في خاطري', cost: 3000 } };
const CATS = { deen: 'ديني', health: 'صحتي', work: 'شغلي', other: 'عادات ثانية' }, GC = { work: 'الشغل', money: 'المالية', deen: 'الدينية', self: 'الصحية والشخصية' };
const all = (p, def) => [...new Set([...Object.keys(def), ...ids(p + '-').map(i => i.slice(p.length + 1))])].map(id => ({ id, ...def[id], ...get(p + '-' + id) }));
const habits = k => all('habit', HAB).filter(h => (!h.from || h.from <= k) && (!h.until || k < h.until));
const goals = () => all('goal', GOAL).filter(g => !g.gone), rewards = () => all('reward', REW).filter(r => !r.gone).sort((a, b) => a.cost - b.cost);
const set = () => ({ cups: 8, ...get('settings') });
const day = k => get('day-' + k), save = (k, o) => put('day-' + k, o);
const cupsOf = d => d.wt || set().cups;
const done = (h, d) => h.id === 'water' ? (d.water || 0) >= cupsOf(d) : !!d['h_' + h.id];
const entries = d => Object.keys(d).filter(k => /^e\d/.test(k) && d[k]).sort().map(k => ({ id: k, ...d[k] }));
const tasks = d => [1, 2, 3].map(i => ({ i, x: d['t' + i] || '', on: !!d['d' + i] }));
function stat(k) {
  const d = day(k), hs = habits(k), ts = tasks(d).filter(t => t.x.trim()), hd = hs.filter(h => done(h, d)).length, td = ts.filter(t => t.on).length;
  const w = hs.some(h => h.id === 'water') && (d.water || 0) < cupsOf(d) ? (d.water || 0) / cupsOf(d) : 0, n = hs.length + ts.length;
  const pct = n ? Math.round((hd + td + w) / n * 100) : 0, full = n > 0 && hd + td === n;
  return { pct, full, n, dn: hd + td, hd, td, pts: hd * 10 + Math.min(d.water || 0, cupsOf(d)) + td * 5 + (d.sleep ? 5 : 0) + (entries(d).length ? 5 : 0) + (full ? 20 : 0) };
}
const start = () => today() < '2027-01-01' ? '2026-01-01' : '2027-01-01'; // أيام التجربة قبل 2027 ما تنحسب بعد ما تبدأ السنة
const season = () => ids('day-').map(i => i.slice(4)).filter(k => k >= start() && k <= today());
const redeems = () => ids('redeem-').map(i => ({ id: i, ...get(i) })).filter(r => !r.gone && r.day >= start());
const earned = () => season().reduce((s, k) => s + stat(k).pts, 0), balance = () => earned() - redeems().reduce((s, r) => s + r.cost, 0);
function streak() { let k = today(), n = 0; if (stat(k).pct < 50) k = shift(k, -1); while (n < 3000 && stat(k).pct >= 50) { n++; k = shift(k, -1) } return n }
function progress(g) {
  const cur = g.type === 'habit' ? season().reduce((s, k) => s + (g.link || '').split(',').filter(l => done({ id: l }, day(k))).length, 0) : +g.cur || 0, t = g.type === 'pct' ? 100 : +g.target || 1;
  const p = cur / t * 100; return { cur, t, pct: Math.max(0, Math.min(100, p > 0 && p < 10 ? Math.round(p * 10) / 10 : Math.floor(p))) };
}

/* ===== الواجهة ===== */
// لون اللمعة، وتحته الخلفية داكنة أو فاتحة (settings.pal و settings.lt)
const PAL = { zinjar: ['زنجار', '#7fd0b0', '#0b6a50'], bone: ['عاجي', '#efe9dc', '#1a1a18'], copper: ['نحاسي', '#e39a6b', '#97481c'], ice: ['جليدي', '#9cc8ee', '#1f5f97'], wine: ['نبيتي', '#e58a97', '#92243a'] };
const paint = () => { const st = set(), p = PAL[st.pal] || PAL.zinjar, r = document.documentElement; r.classList.toggle('lt', !!st.lt); r.style.setProperty('--ac', p[st.lt ? 2 : 1]) };
const TABS = [['today', 'اليوم', 'home'], ['diary', 'يومياتي', 'pen'], ['goals', 'أهدافي', 'flag'], ['rewards', 'المكافآت', 'gift'], ['review', 'المراجعة', 'chart']];
let tab = 'today', cur = today(), seen = today(), rv = 'week', rk = today(), fresh = '', draft = '', undo = null, dict = null, micFor = null, micSup = null;
try { draft = localStorage.getItem(LS + '-draft') || '' } catch { }
const tog = (id, on, body, cls, ex = '') => `<button class="${cls} ${fresh === id ? 'fresh' : ''}" id="${id}" aria-pressed="${!!on}" ${ex}>${body}</button>`;
const field = (f, ph, d) => `<input id="f-${f}" data-f="${f}" value="${esc(d[f])}" placeholder="${ph}" aria-label="${ph}" maxlength="300">`;
const lastOf = f => { for (let i = 1, k = cur; i < 60; i++) { k = shift(k, -1); if (day(k)[f]) return day(k)[f] } return '' };
const mic = f => dict ? `<button class="g row mic" id="mic-${f}" data-a="mic" data-v="${f}">${ico('mic')}<span>سجّل بصوتك</span></button>` : '';
const sec = (title, body, cls = '') => `<section class="sc ${cls}">${title ? `<h2>${title}</h2>` : ''}${body}</section>`;
const MOOD = ['ممتاز', 'زين', 'عادي', 'تعبان', 'ضايق'];
const SHORT = { quran: ['ورد', 'القرآن'], water: ['الموية'], walk: ['المشي'], brush1: ['فرشاة', 'الغداء'], brush2: ['فرشاة', 'النوم'], english: ['درس', 'إنجليزي'] };
let obj = null;
// مقياس: خطوط رفيعة تنوّر بقدر النسبة، من اليمين لليسار
const scale = (p, n = 60) => `<div class="tks" aria-hidden="true" style="--n:${n}">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i / n * 100 <= p && p > 0 ? 'on' : ''} ${i % (n / 4) ? '' : 'mj'}"></i>`).join('')}</div>`;
const pol = (r, a) => [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map(v => v.toFixed(2)).join(' ');
const wedge = (r1, r2, a, b) => { const l = Math.abs(b - a) > Math.PI ? 1 : 0; return `M${pol(r2, a)}A${r2} ${r2} 0 ${l} 0 ${pol(r2, b)}L${pol(r1, b)}A${r1} ${r1} 0 ${l} 1 ${pol(r1, a)}z` };
const yearDays = Y => { const n = Math.round((new Date(Y + 1, 0, 1) - new Date(Y, 0, 1)) / 864e5); return Array.from({ length: n }, (_, i) => key(new Date(Y, 0, 1 + i))) };
// حافة القرص: كل خط يوم من أيام السنة، يطول وينوّر مع إنجازه. عكس عقارب الساعة عشان يقرأ من اليمين
const rays = (Y, r, len, wide) => { const ds = yearDays(Y), t = today(); let off = '', out = ''; ds.forEach((k, i) => { const a = -i / ds.length * 2 * Math.PI, p = k <= t && base2(k) ? stat(k).pct : 0, f = k.slice(8) === '01'; off += `M${pol(r, a)}L${pol(r + (f ? 9 : 4), a)}`; if (p) out += `<path d="M${pol(r, a)}L${pol(r + 5 + p / 100 * len, a)}" stroke-opacity="${.45 + p * .0055}" style="--d:${(i / ds.length).toFixed(3)}s"/>`; if (k === t) out += `<circle cx="${pol(r - 6, a).split(' ')[0]}" cy="${pol(r - 6, a).split(' ')[1]}" r="2.600" fill="var(--ink)" stroke="none"/>` }); return `<path d="${off}" class="ro" stroke-width="${wide}"/><g class="ry" stroke-width="${wide * 1.500}">${out}</g>` };
const base2 = k => ('day-' + k) in base || ('day-' + k) in dirty;
function dial() {
  const d = day(cur), hs = habits(cur), s = stat(cur), T = tasks(d).filter(t => t.x.trim()), c = cupsOf(d), w = d.water || 0;
  const it = [...hs.map(h => { const f = h.id === 'water' ? Math.min(1, w / c) : done(h, d) ? 1 : 0; return { id: 's-' + h.id, v: h.id, nm: h.name, ln: h.id === 'water' ? ['الموية', w + '/' + c] : HAB[h.id] && h.name === HAB[h.id].name ? SHORT[h.id] : h.name.split(' ').slice(0, 2).map(x => x.length > 8 ? x.slice(0, 7) + '…' : x), f } }), ...T.map(t => ({ id: 's-t' + t.i, v: 't' + t.i, nm: t.x, ln: ['مهمة', t.i], f: t.on ? 1 : 0 }))];
  const n = it.length, st = 2 * Math.PI / Math.max(1, n), gap = n > 1 ? .022 : 0, R1 = 92, R2 = 160, z = n > 10 ? 11 : 13.500;
  const say = fresh.startsWith('s-walk') && d.h_walk ? 'كفو' : '';
  return `<svg id="dial" viewBox="0 0 400 400" role="group" aria-label="قرص اليوم، ${s.pct}%"><defs>${it.map((x, i) => { const a = -i * st - gap, b = -(i + 1) * st + gap, r = R1 + (R2 - R1) * x.f; return x.f ? `<clipPath id="cl${i}"><path d="${wedge(R1, r, a, b)}"/></clipPath>` : '' }).join('')}</defs>
  <g class="${fresh && s.pct ? 'wave' : ''}">${rays(+cur.slice(0, 4), 170, 22, .8)}</g>
  ${it.map((x, i) => { const a = -i * st - gap, b = -(i + 1) * st + gap, m = (a + b) / 2, [tx, ty] = pol((R1 + R2) / 2, m).split(' ').map(Number), tt = c => x.ln.map((l, j) => `<text class="${c}" x="${tx}" y="${ty + 5 + (j - (x.ln.length - 1) / 2) * (z + 3)}" text-anchor="middle" font-size="${z}">${esc(l)}</text>`).join('');
    return `<g id="${x.id}" class="sg ${x.f >= 1 ? 'on' : ''} ${obj === x.v ? 'sel' : ''} ${fresh === x.id ? 'fresh' : ''}" role="button" tabindex="0" data-a="touch" data-v="${x.v}" aria-pressed="${x.f >= 1}" aria-label="${esc(x.nm)}${x.v === 'water' ? ` ${w} من ${c}` : ''}"><path class="bk" d="${wedge(R1, R2, a, b)}"/>${tt('t0')}${x.f ? `<g clip-path="url(#cl${i})"><path class="fl" d="${wedge(R1, R2, a, b)}"/>${tt('t1')}</g>` : ''}</g>` }).join('')}
  <g class="ctr ${say ? 'say' : ''}"><text x="200" y="${say ? 222 : 218}" text-anchor="middle" class="big" direction="${say ? 'rtl' : 'ltr'}">${say || s.pct}</text>${say ? '' : `<text x="200" y="246" text-anchor="middle" font-size="13.500" class="t0">${s.full ? 'اكتمل اليوم' : `${s.dn} من ${s.n}`}</text>`}</g></svg>`;
}
function detail() {
  const d = day(cur), h = habits(cur).find(x => x.id === obj), on = h && done(h, d), c = cupsOf(d), w = d.water || 0;
  if (!h) return `<p class="dim" id="tip">${stat(cur).dn ? 'اضغط أي قسم في القرص تعلّمه أو تفتح تفاصيله.' : 'كل قسم في القرص عادة. اضغطه إذا أنجزته.'}</p>`;
  const box = (t, b) => `<div class="row"><h3 style="flex:1">${t}</h3>${on && obj !== 'water' ? `<button class="g" id="un" data-a="habit" data-v="${obj}">إلغاء</button>` : ''}<button class="ic" id="px" data-a="shut" aria-label="إغلاق"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>${b}`;
  if (obj === 'water') return box(w >= c ? 'وصلت هدفك من الموية' : `شربت ${w} من ${c}`, `<div class="row"><button class="b" id="cup+" data-a="cup" data-v="1" style="flex:1" ${w >= c ? 'disabled' : ''}>شربت كوب</button><button class="g" id="cup-" data-a="cup" data-v="-1" ${w ? '' : 'disabled'}>رجّع كوب</button></div>`);
  if (obj === 'walk') return box(d.walk ? `مشيت ${num(d.walk)} دقيقة` : 'كم دقيقة مشيت؟', `<div class="mins">${[15, 30, 45, 60].map(m => tog('m' + m, on && d.walk === m, m, '', `data-a="mins" data-v="${m}" aria-label="${m} دقيقة"`)).join('')}</div>`);
  if (obj === 'quran') return box('ورد القرآن', field('qn', 'وين وقفت؟ سورة أو صفحة', d) + (lastOf('qn') ? `<p class="dim">آخر مرة وقفت عند: ${esc(lastOf('qn'))}</p>` : ''));
  if (obj === 'english') return box('درس الإنجليزي', field('en', 'وش تعلمت اليوم؟', d) + (lastOf('en') ? `<p class="dim">آخر درس: ${esc(lastOf('en'))}</p>` : ''));
  return box(esc(h.name), '<p class="dim">مسجّلة لهذا اليوم.</p>');
}
const V = {
  today() {
    const d = day(cur), T = tasks(d), y = day(shift(cur, -1)).plan, left = Math.round((dt('2027-01-01') - dt(today())) / 864e5), sl = d.sleep || 0;
    return `<div class="td"><div class="dl"><p class="ttl">${esc(set().title || 'سنتي 2027')}</p>${dial()}<p class="dim cap">${left > 0 && cur === today() ? `باقي ${daysW(left)} على 2027` : 'حافة القرص أيام سنتك، وكل خط يوم'}</p></div><div class="rt">
    <section class="sc dt" aria-live="polite">${detail()}</section>
    ${sec('أهم 3 مهام', `${y?.trim() && T.every(t => !t.x.trim()) ? `<div class="plan"><p class="dim">خطتك من أمس</p><p style="white-space:pre-wrap">${esc(y)}</p><button class="g" id="useplan" data-a="usePlan">خلّها مهام اليوم</button></div>` : ''}${T.map(t => `<div class="tk">${tog('tk' + t.i, t.on, t.on ? ico('tick') : t.i, 'ck', `data-a="task" data-v="${t.i}" aria-label="أنجزت المهمة ${t.i}"`)}<input class="${t.on ? 'struck' : ''}" id="f-t${t.i}" data-f="t${t.i}" value="${esc(t.x)}" placeholder="اكتب المهمة" aria-label="المهمة ${t.i}" maxlength="200"></div>`).join('')}`)}
    ${sec('ساعات نومي', `<div class="row slp"><button class="ic rd" id="sl-" data-a="sleep" data-v="-0.5" aria-label="أنقص نص ساعة">−</button><input class="hu" id="f-sleep" inputmode="decimal" value="${sl || ''}" placeholder="–" aria-label="ساعات النوم"><button class="ic rd" id="sl+" data-a="sleep" data-v="0.5" aria-label="زد نص ساعة">+</button></div>${scale(sl / 12 * 100, 48)}<div class="row mk" aria-hidden="true"><span>0</span><span>3</span><span>6</span><span>9</span><span>12</span></div>`)}</div></div>`;
  },
  diary() {
    const d = day(cur), es = entries(d), W = [[7, 1.500], [12, 2], [2, 2], [12, 5], [19, 9]]; // موجة المزاج: هادية لما تكون زين، وحادة لما تضيق
    const wave = i => { let p = 'M4 30'; const [A, f] = W[i]; for (let x = 0; x <= 92; x += 2) { const u = x / 92 * f * 2 * Math.PI, v = i > 2 ? (Math.asin(Math.sin(u)) * .64) : Math.sin(u); p += `L${x + 4} ${(30 - A * v * Math.sin(Math.PI * x / 92)).toFixed(1)}` } return p };
    return `<div class="pg">${sec('كيف مزاجك؟', `<div class="moods">${MOOD.map((n, i) => `<button id="mood${i}" data-a="mood" data-v="${5 - i}" aria-pressed="${d.mood === 5 - i}"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="${wave(i)}"/></svg>${n}</button>`).join('')}</div>`, 'all')}
    ${sec(cur === today() ? 'وش صار اليوم؟' : 'وش صار ذاك اليوم؟', `<textarea id="draft" class="wr" aria-label="يومياتي" placeholder="مشيت نص ساعة وشربت موية">${esc(draft)}</textarea><p class="dim" id="hint" aria-live="polite">${hintText()}</p><div class="row wrap"><button class="b" id="saveE" data-a="saveEntry">احفظ</button>${mic('draft')}</div>${dict ? '' : `<p class="dim" id="nomic">${micMsg()}</p>`}
      <div>${es.map(e => `<div class="en"><p style="flex:1">${esc(e.x)}<br><span class="dim">${new Date(e.t).toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' })}</span></p><button class="ic" id="ed-${e.id}" data-a="editEntry" data-v="${e.id}" aria-label="عدّل">${ico('pen')}</button><button class="ic" id="dl-${e.id}" data-a="delEntry" data-v="${e.id}" aria-label="احذف">${ico('bin')}</button></div>`).join('')}</div>`)}
    ${sec('خطة بكرة', `<textarea id="f-plan" class="wr" data-f="plan" aria-label="خطة بكرة" placeholder="كل مهمة في سطر">${esc(d.plan)}</textarea><p class="dim">تنحفظ وأنت تكتب، وتطلع لك بكرة جاهزة تصير مهامك.</p><div class="row">${mic('f-plan')}</div>`)}</div>`;
  },
  goals() {
    const gs = goals();
    return `<div class="pg">${sec('عنوان سنتي', `<input id="f-title" class="hu2" value="${esc(set().title)}" placeholder="مثل: سنة الالتزام" aria-label="عنوان سنتي" maxlength="60">`, 'all')}
    ${Object.keys(GC).map(c => gs.filter(g => (g.cat in GC ? g.cat : 'self') === c).map(g => { const p = progress(g); return `<section class="sc gl"><div class="row"><p class="dim" style="flex:1">${GC[c]}</p><button class="ic" id="ge-${g.id}" data-a="editGoal" data-v="${g.id}" aria-label="عدّل الهدف">${ico('pen')}</button></div><h2>${esc(g.name)}</h2><p class="hg" dir="ltr"><span class="num">${p.pct}</span><small>%</small></p>${scale(p.pct)}
      ${g.type === 'num' ? `<p>${num(p.cur)} من ${num(p.t)} ${esc(g.unit)}</p><div class="row"><input id="add-${g.id}" inputmode="decimal" placeholder="كم أضفت؟" aria-label="المبلغ أو الكمية"><button class="b" id="ga-${g.id}" data-a="addTo" data-v="${g.id}">أضف</button></div>` : g.type === 'pct' ? `<input type="range" id="rg-${g.id}" data-g="${g.id}" min="0" max="100" step="5" value="${p.cur}" aria-label="نسبة التقدم">` : `<p>${num(p.cur)} من ${num(p.t)} ${esc(g.unit)}</p><p class="dim">يزيد لحاله كل ما علّمت ${esc((g.link || '').split(',').map(l => all('habit', HAB).find(h => h.id === l)?.name).filter(Boolean).join(' أو ') || 'العادة')}.</p>`}</section>` }).join('')).join('')}
    <button class="g all" id="gnew" data-a="editGoal" data-v="">+ هدف جديد</button></div>`;
  },
  rewards() {
    const b = balance(), s = stat(today()), n = streak(), rs = redeems().reverse();
    return `<div class="pg">${sec('رصيدك', `<p class="xl num" id="bal" dir="ltr">${num(b)}</p><div class="row wrap" style="gap:8px 28px"><p>${s.pts ? `اليوم: ${ptsW(s.pts)}` : 'علّم أول عادة اليوم وابدأ تجمع'}</p><p class="dim">${n ? `ملتزم ${n === 1 ? 'من يوم واحد' : daysW(n) + ' ورا بعض'}` : 'خلّص نص يومك وتبدأ سلسلة الالتزام'}</p></div>`, 'all')}
    ${sec('المكافآت', `${rewards().map(r => { const ok = b >= r.cost; return `<div class="rw"><div class="row"><h3 style="flex:1">${esc(r.name)}</h3><button class="ic" id="re-${r.id}" data-a="editRew" data-v="${r.id}" aria-label="عدّل المكافأة">${ico('pen')}</button></div>${scale(Math.max(0, Math.min(100, b / r.cost * 100)))}<div class="row"><p class="dim" style="flex:1">${ok ? `بـ ${ptsW(r.cost)}، ورصيدك يكفي` : `باقي ${ptsW(r.cost - b)} من ${num(r.cost)}`}</p><button class="${ok ? 'b' : 'g'}" id="rd-${r.id}" data-a="redeem" data-v="${r.id}" ${ok ? '' : 'disabled'}>استبدل</button></div></div>` }).join('')}<button class="g" id="rnew" data-a="editRew" data-v="">+ أضف مكافأة</button>`)}
    ${sec('كيف تجمع', `<dl>${[['كل عادة', 10], ['كل كوب موية', 1], ['كل مهمة', 5], ['تسجيل النوم', 5], ['كتابة اليوميات', 5], ['يوم كامل', 20]].map(([a, p]) => `<div><dt>${a}</dt><dd dir="ltr">+${p}</dd></div>`).join('')}</dl>${rs.length ? `<h3>اللي استبدلته</h3><dl>${rs.map(r => `<div><dt>${esc(r.name)} <span class="dim">${nice(r.day)}</span></dt><dd dir="ltr">−${num(r.cost)}</dd></div>`).join('')}</dl>` : ''}`)}</div>`;
  },
  review() {
    const wk = rv === 'week', yr = rv === 'year', d0 = dt(rk), Y = d0.getFullYear(), a = wk ? shift(rk, -d0.getDay()) : rk.slice(0, 8) + '01', len = wk ? 7 : new Date(Y, d0.getMonth() + 1, 0).getDate(), t = today();
    const nav = (title, off) => `<div class="row"><button class="ic" id="rp" data-a="rmove" data-v="-1" aria-label="السابق"><svg class="i" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button><h2 style="flex:1;text-align:center">${title}</h2><button class="ic" id="rn" data-a="rmove" data-v="1" aria-label="التالي" ${off ? 'disabled' : ''}><svg class="i" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button></div>`;
    const seg = `<div class="seg all">${[['week', 'أسبوعية', 'rvw'], ['month', 'شهرية', 'rvm'], ['year', 'السنة', 'rvy']].map(([k, n, i]) => `<button id="${i}" data-a="rv" data-v="${k}" aria-pressed="${rv === k}">${n}</button>`).join('')}</div>`;
    if (yr) {
      const ds = yearDays(Y), N = ds.length, on = ds.filter(k => k <= t && base2(k)), avg = on.length ? Math.round(on.reduce((s, k) => s + stat(k).pct, 0) / on.length) : 0; let i0 = 0;
      const ms = M.map((m, i) => { const n = new Date(Y, i + 1, 0).getDate(), a1 = -i0 / N * 2 * Math.PI, b1 = -(i0 + n) / N * 2 * Math.PI; i0 += n; const [x, y] = pol(96, (a1 + b1) / 2).split(' ').map(Number); return `<g id="mn${i}" class="sg" role="button" tabindex="0" data-a="month" data-v="${Y}-${pad(i + 1)}-01" aria-label="${m}"><path class="bk" d="${wedge(74, 118, a1 - .012, b1 + .012)}"/><text class="t0" x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.500">${m}</text></g>` }).join('');
      return `<div class="pg">${seg}<section class="sc all yr">${nav('قرص ' + Y, Y >= dt(t).getFullYear())}<svg id="disc" viewBox="0 0 400 400" role="group" aria-label="قرص السنة">${rays(Y, 126, 66, .9)}${ms}<text x="200" y="212" text-anchor="middle" class="big" style="font-size:46px" direction="ltr">${avg}%</text><text class="t0" x="200" y="234" text-anchor="middle" font-size="12.500">متوسط سنتك</text></svg><p class="dim" style="text-align:center">كل خط يوم، ويطول مع إنجازك. اضغط أي شهر تدخله.</p></section></div>`;
    }
    const ks = Array.from({ length: len }, (_, i) => shift(a, i)), first = ids('day-')[0]?.slice(4) || t, act = ks.filter(k => k <= t && k >= first), S = Object.fromEntries(ks.map(k => [k, stat(k)]));
    const avg = f => { const v = act.map(f).filter(x => x); return v.length ? v.reduce((p, c) => p + c, 0) / v.length : 0 }, mean = act.length ? Math.round(act.reduce((s, k) => s + S[k].pct, 0) / act.length) : 0;
    const sl = avg(k => day(k).sleep), wa = avg(k => day(k).water), mo = avg(k => day(k).mood), best = act.slice().sort((x, y) => S[y].pct - S[x].pct)[0], doc = (wk ? 'week-' : 'month-') + (wk ? a : a.slice(0, 7)), n = get(doc);
    const hs = all('habit', HAB).filter(h => ks.some(k => habits(k).some(x => x.id === h.id)));
    return `<div class="pg">${seg}
    <section class="sc all">${nav(wk ? `${a.slice(0, 7) === ks[6].slice(0, 7) ? dt(a).getDate() : nice(a)} إلى ${nice(ks[6])}` : `${M[d0.getMonth()]} ${Y}`, ks[len - 1] >= t)}
      ${wk ? `<div class="wk">${ks.map((k, i) => { const p = k > t ? 0 : S[k].pct; return `<button id="rd${i}" data-a="open" data-v="${k}" ${k > t ? 'disabled' : ''} aria-label="${D[i]} ${p}%"><b>${k > t ? '' : p}</b><span class="eq">${Array.from({ length: 24 }, (_, j) => `<i class="${(23 - j) / 24 * 100 < p ? 'on' : ''}"></i>`).join('')}</span><span class="${k === t ? 'now' : 'dim'}">${D[i].replace('ال', '').replace('أربعاء', 'أربعا')}</span></button>` }).join('')}</div>`
      : `<div class="cal">${D.map(x => `<span class="dim">${x.replace('ال', '').slice(0, 3)}</span>`).join('')}${'<u></u>'.repeat(dt(a).getDay())}${ks.map((k, i) => { const p = k > t ? 0 : S[k].pct; return `<button id="rd${i}" class="${k === t ? 't' : ''}" data-a="open" data-v="${k}" ${k > t ? 'disabled' : ''} aria-label="${nice(k)} ${p}%"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="v" cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90 22 22)"/></svg><b>${i + 1}</b></button>` }).join('')}</div>`}<p class="dim">اضغط أي يوم تفتحه وتعدّل عليه.</p></section>
    ${sec('الخلاصة', `<dl>${[['متوسط الإنجاز', mean + '%'], ['نقاط كسبتها', num(ks.reduce((s, k) => s + (k <= t ? S[k].pts : 0), 0))], ['متوسط ساعات النوم', sl ? num(sl) : '–'], ['متوسط أكواب الموية', wa ? num(wa) : '–'], ['متوسط مزاجك', mo ? MOOD[5 - Math.round(mo)] : '–'], ['أفضل يوم', best && S[best].pct ? (wk ? D[dt(best).getDay()] : nice(best)) : '–']].map(([l, x]) => `<div><dt>${l}</dt><dd>${x}</dd></div>`).join('')}</dl>`)}
    ${sec('التزامي بكل عادة', hs.map(h => { const v = act.filter(k => habits(k).some(x => x.id === h.id)), c = v.filter(k => done(h, day(k))).length; return `<div class="hr"><div class="row"><span style="flex:1">${esc(h.name)}</span><b>${c} من ${v.length}</b></div>${scale(v.length ? c / v.length * 100 : 0, 40)}</div>` }).join(''))}
    ${[['good', 'وش اللي ضبط معي؟'], ['fix', 'وش أبي أحسّن؟']].map(([f, l]) => sec(l, `<textarea class="wr" id="${doc}-${f}" data-doc="${doc}" data-f="${f}" aria-label="${l}" placeholder="${wk ? 'مراجعة الأسبوع' : 'مراجعة الشهر'}">${esc(n[f])}</textarea>`)).join('')}</div>`;
  },
};
const label = (a, d) => ({ walk: () => (a.n ? `المشي ${num(a.n)} دقيقة` : 'المشي'), water: () => a.n === 'all' ? 'كل أكواب الموية' : cnt(a.n, 'كوب موية', 'كوبين موية', 'أكواب موية', 'كوب موية'), sleep: () => `نوم ${hrsW(a.n)}` }[a.k]?.() || all('habit', HAB).find(h => h.id === a.k)?.name);
const parse = () => { const hs = habits(cur); return readDiary(draft, hs.filter(h => !HAB[h.id]), new Date().getHours()).filter(a => a.k === 'sleep' || hs.some(h => h.id === a.k)) };
const hintText = () => { const a = draft.trim() ? parse() : []; return a.length ? 'لما تحفظ أعلّم لك: ' + esc(a.map(x => label(x)).join('، ')) : 'اكتب «مشيت» أو «شربت موية» وأعلّم لك العادة.' };
const micMsg = () => micSup === 'denied' ? 'المايك مو مسموح هنا، فاكتب عادي. وتقدر تتكلم من زر المايك اللي في كيبورد جوالك.' : 'تبي تتكلم بدل ما تكتب؟ اضغط داخل الخانة ثم زر المايك اللي في كيبورد جهازك.';

function render() {
  stale = false; cache = {}; paint();
  const f = document.activeElement?.id, el = f && document.activeElement, sel = el && el.selectionStart;
  $('#date b').textContent = cur === today() ? 'اليوم، ' + D[dt(cur).getDay()] : D[dt(cur).getDay()];
  let hij = ''; try { hij = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long' }).format(dt(cur)) } catch { }
  $('#date span').textContent = `${nice(cur)}${cur.slice(0, 4) !== today().slice(0, 4) ? ' ' + cur.slice(0, 4) : ''}${hij ? ' · ' + hij : ''}`;
  const dayTab = tab === 'today' || tab === 'diary';
  $('#prev').style.visibility = dayTab ? '' : 'hidden'; $('#next').style.visibility = dayTab ? '' : 'hidden'; $('#next').disabled = cur >= today();
  document.body.dataset.tab = tab;
  $('#nav').innerHTML = TABS.map(([k, n, i]) => `<button id="n-${k}" data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join('');
  $('#view').innerHTML = V[tab](); drawMic();
  if (f && !$('#dlg').contains(el)) { const e = document.getElementById(f); if (e && e !== document.activeElement) { e.focus({ preventScroll: true }); try { e.setSelectionRange(sel, sel) } catch { } } }
  fresh = '';
}
// تحديث جاي من جهاز ثاني: لا نرسم والمستخدم يكتب أو إصبعه على زر
let stale = false, down = false;
const typing = () => document.activeElement?.matches?.('#view input,#view textarea');
function ask() { if (typing() || down) stale = true; else { render(); if ($('#dlg').hasAttribute('open') && $('#dlg').dataset.k === 'set') settings() } }
addEventListener('pointerdown', () => down = true, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { down = false; setTimeout(() => stale && ask(), 150) }, true);
addEventListener('focusout', () => setTimeout(() => stale && ask(), 150));

let tt; function toast(msg, u) { undo = u || null; $('#toast span').textContent = msg; $('#toast button').hidden = !u; $('#toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('#toast').hidden = true, u ? 7000 : 3500) }
// احتفال هادي: خطوط القرص تنفتح حول كلمة وحدة
let pt; function party(big, small) {
  $('#party').innerHTML = `<div class="wipe"><svg viewBox="-200 -200 400 400" aria-hidden="true">${Array.from({ length: 180 }, (_, i) => { const t = i / 90 * Math.PI, r = 128, l = 14 + 46 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .37)); return `<path d="M${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}L${((r + l) * Math.cos(t)).toFixed(1)} ${((r + l) * Math.sin(t)).toFixed(1)}" pathLength="1" style="animation-delay:${(i / 180 * .5).toFixed(3)}s"/>` }).join('')}</svg><div><b>${big}</b><p>${small}</p></div></div>`;
  clearTimeout(pt); pt = setTimeout(() => $('#party').innerHTML = '', 1950);
}
// أي تعديل على اليوم يمر من هنا: يحفظ، يرسم، ويحتفل إذا يستاهل
function act(o, f) {
  const b = stat(cur), was = day(cur); save(cur, o); fresh = f || ''; render(); const s = stat(cur), d = day(cur);
  if (s.full && !b.full) party('اكتمل', 'خلّصت يومك كله');
  else if (d.h_walk && !was.h_walk) party('كفو', 'مشيت اليوم');
  else if (o.water && d.water >= cupsOf(d) && (was.water || 0) < cupsOf(d)) toast('خلّصت موية اليوم. ' + ptsW(10) + ' لك');
}
const setCups = n => ({ water: Math.max(0, Math.min(cupsOf(day(cur)), n)), wt: cupsOf(day(cur)) });

/* ===== نافذة النماذج ===== */
let onSave = null, onDel = null;
if (!$('#dlg').close) $('#dlg').close = function () { this.removeAttribute('open') }; // iOS أقدم من 15.4
function sheet(title, body, save, del, k = '') { const d = $('#dlg'); d.dataset.k = k; onSave = save; onDel = del; d.innerHTML = `<form method="dialog"><div class="row"><h2 class="f">${title}</h2><button type="button" class="ic" id="dx" data-a="close" aria-label="إغلاق"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>${body}<p id="err" role="alert" style="font-weight:700" hidden></p>${save ? `<div class="row"><button class="b f" id="ok" type="submit">احفظ</button>${del ? '<button type="button" class="g" id="del" data-a="del">احذف</button>' : ''}</div>` : ''}</form>`; if (!d.open) d.showModal ? d.showModal() : (d.classList.add('old'), d.setAttribute('open', '')) }
const fail = m => { $('#err').textContent = m; $('#err').hidden = false; return false };
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
$('#dlg').addEventListener('submit', e => { e.preventDefault(); if (onSave && onSave(id => $('#' + id)?.value.trim() ?? '') !== false) { $('#dlg').close(); render() } });
$('#dlg').addEventListener('click', e => { if (e.target === $('#dlg') && $('#dlg').showModal) $('#dlg').close() });
function settings() {
  const st = set();
  sheet('الإعدادات', `<p class="g">بياناتك محفوظة في هذا الجهاز بس. لا تمسح بيانات المتصفح، وخذ نسخة كل فترة.</p><div class="row wrap"><button type="button" class="b" id="bk" data-a="backup">انسخ نسخة</button><button type="button" class="g" id="rs" data-a="restore">استرجع نسخة</button></div><h3>الخلفية</h3><div class="seg">${[['', 'داكنة'], ['1', 'فاتحة']].map(([v, n]) => `<button type="button" id="lt-${v || 0}" data-a="lt" data-v="${v}" aria-pressed="${!!st.lt === !!v}">${n}</button>`).join('')}</div><h3>لون الإنجاز</h3><div class="pals">${Object.entries(PAL).map(([k, p]) => `<button type="button" id="pal-${k}" data-a="pal" data-v="${k}" aria-pressed="${(PAL[st.pal] ? st.pal : 'zinjar') === k}"><i style="background:${p[st.lt ? 2 : 1]}"></i>${p[0]}</button>`).join('')}</div><div class="row"><h3 class="f">أكواب الموية في اليوم</h3><button type="button" class="ic g" id="c-" data-a="cups" data-v="-1" aria-label="أنقص كوب">−</button><b id="cupn">${st.cups}</b><button type="button" class="ic g" id="c+" data-a="cups" data-v="1" aria-label="زد كوب">+</button></div><div><h3>عاداتي</h3>${habits(today()).map(h => `<div class="row" style="border-top:3px solid currentColor;padding:4px 0"><span class="f">${esc(h.name)}<br><span class="s">${CATS[h.cat] || CATS.other}</span></span><button type="button" class="ic" id="he-${h.id}" data-a="editHabit" data-v="${h.id}" aria-label="عدّل ${esc(h.name)}">${ico('pen')}</button></div>`).join('')}</div><button type="button" class="b" id="hnew" data-a="editHabit" data-v="">أضف عادة</button>`, null, null, 'set');
}
const A = {
  tab: v => { if (tab !== v) { tab = v; obj = null; render(); scrollTo(0, 0) } }, shift: v => { const k = shift(cur, +v); if (k <= today()) { cur = k; obj = null; render() } }, goToday: () => { cur = today(); obj = null; if (tab !== 'diary') tab = 'today'; render(); scrollTo(0, 0) },
  settings, close: () => $('#dlg').close(), del: () => { onDel(); $('#dlg').close(); render() },
  undo: () => { const u = undo; undo = null; $('#toast').hidden = true; u?.(); render() },
  habit(v, el) { const on = !day(cur)['h_' + v]; act({ ['h_' + v]: on, ...(v === 'walk' && !on ? { walk: null } : {}) }, el.id) },
  // لمس قسم في القرص: يعلّم العادة ويفتح تفاصيلها. إذا كانت معلّمة يفتح التفاصيل بس
  touch(v, el) { if (/^t[1-3]$/.test(v)) return act({ ['d' + v[1]]: !day(cur)['d' + v[1]] }, el.id); const again = obj === v; obj = v; if (v === 'water') return A.cup(1); if (day(cur)['h_' + v]) { if (again) obj = null; return render() } act({ ['h_' + v]: true }, el.id) },
  shut() { obj = null; render() },
  backup() { const c = pack(dump()), no = () => sheet('نسخة بياناتك', `<p>حدّد النص وانسخه، واحفظه في الملاحظات.</p><textarea id="bc" readonly dir="ltr">${c}</textarea>`); if (!ids('').length) return toast('ما سجّلت شي للحين'); navigator.clipboard?.writeText ? navigator.clipboard.writeText(c).then(() => { $('#dlg').close(); toast('انتسخت. الصقها في الملاحظات عندك') }, no) : no() },
  restore() { sheet('استرجع نسخة', '<label>الصق النسخة هنا<textarea id="rc2" dir="ltr"></textarea></label><p class="dim">الأيام الموجودة في النسخة تحل محل نفس الأيام في هذا الجهاز، والباقي ما يتغيّر.</p>', f => { let o; try { o = unpack(f('rc2')) } catch { return fail('النص ناقص أو مو نسخة بلانر.') } const back = { ...dirty }; dirty = { ...dirty, ...o }; cache = {}; keep(); toast('رجعت النسخة', () => { dirty = back; cache = {}; keep() }) }) },
  cup(v) { const w = day(cur).water || 0; if (+v > 0 && w >= cupsOf(day(cur))) { toast('وصلت هدفك اليوم'); return render() } act(setCups(w + +v), 's-water') },
  month(v) { rk = v > today() ? today() : v; rv = 'month'; render(); scrollTo(0, 0) },
  mins(v, el) { const same = day(cur).h_walk && day(cur).walk === +v; act({ h_walk: true, walk: same ? null : +v }, el.id) },
  sleep(v) { const s = Math.max(0, Math.min(16, (day(cur).sleep || (+v > 0 ? 6.5 : 7.5)) + +v)); act({ sleep: s || null }) },
  task(v) { const d = day(cur); if (!(d['t' + v] || '').trim()) { $('#f-t' + v)?.focus(); toast('اكتب المهمة أول'); return } act({ ['d' + v]: !d['d' + v] }, 'tk' + v) },
  usePlan() { const L = (day(shift(cur, -1)).plan || '').split('\n').map(s => s.replace(/^[\s\-•*\d.)]+/, '').trim()).filter(Boolean).slice(0, 3); act(Object.fromEntries(L.map((x, i) => ['t' + (i + 1), x.slice(0, 200)]))) },
  mood: (v, el) => act({ mood: day(cur).mood === +v ? null : +v }, el.id),
  saveEntry() {
    if (micFor) dict?.stop(); const x = draft.trim(); if (!x) { $('#draft').focus(); toast('اكتب شي أول'); return }
    const d = day(cur), k = cur, id = 'e' + Date.now(), o = { [id]: { t: Date.now(), x } }, got = parse(), names = [];
    for (const a of got) {
      if (a.k === 'water') { const n = a.n === 'all' ? cupsOf(d) : (d.water || 0) + a.n; if ((d.water || 0) < cupsOf(d)) { Object.assign(o, setCups(n)); names.push(label(a)) } }
      else if (a.k === 'sleep') { o.sleep = a.n; names.push(label(a)) }
      else { if (!d['h_' + a.k] || a.n) names.push(label(a)); o['h_' + a.k] = true; if (a.n) o.walk = a.n }
    }
    const back = Object.fromEntries(Object.keys(o).map(f => [f, d[f] ?? null])); setDraft(''); act(o);
    toast(names.length ? 'حفظت وعلّمت: ' + names.join('، ') : 'انحفظت يومياتك', () => { save(k, back); setDraft(x) });
  },
  delEntry(v) { const k = cur, old = day(k)[v]; save(k, { [v]: null }); render(); toast('حذفتها', () => save(k, { [v]: old })) },
  editEntry(v) { const k = cur, e = day(k)[v]; sheet('عدّل اليومية', `<textarea id="ex" aria-label="النص">${esc(e.x)}</textarea>`, g => g('ex') ? save(k, { [v]: { t: e.t, x: g('ex') } }) : fail('اكتب شي، أو احذفها من زر الحذف.')) },
  addTo(v) { const i = $('#add-' + v), n = parseFloat(west(i.value)); if (!n) { i.focus(); toast('اكتب رقم'); return } const g = goals().find(x => x.id === v), o = +g.cur || 0; put('goal-' + v, { cur: Math.max(0, o + n) }); i.blur(); render(); toast(`${n > 0 ? 'أضفت' : 'خصمت'} ${num(Math.abs(n))} ${g.unit || ''}`, () => put('goal-' + v, { cur: o })); if (progress(goals().find(x => x.id === v)).pct >= 100) party('وصلت', 'حققت هدفك') },
  editGoal(v) {
    const g = goals().find(x => x.id === v) || { type: 'pct', cat: 'self' }, hs = Object.fromEntries(habits(today()).map(h => [h.id, h.name])); if (g.link?.includes(',')) hs[g.link] = 'تفريش الأسنان (المرتين)';
    sheet(v ? 'عدّل الهدف' : 'هدف جديد', `<label>الهدف<input id="gn" value="${esc(g.name)}" maxlength="80"></label><label>النوع<select id="gc">${opt(GC, g.cat)}</select></label><label>كيف نقيس التقدم؟<select id="gt">${opt({ pct: 'أحدد النسبة بنفسي', num: 'رقم أوصل له', habit: 'من التزامي بعادة' }, g.type)}</select></label><label data-for="habit">العادة<select id="gl">${opt(hs, g.link)}</select></label><label data-for="num habit">الرقم المستهدف<input id="gg" inputmode="decimal" value="${g.target || ''}"></label><label data-for="num">وصلت كم الحين؟<input id="gu" inputmode="decimal" value="${g.type === 'num' ? g.cur || 0 : ''}"></label><label data-for="num habit">الوحدة<input id="gw" value="${esc(g.unit)}" placeholder="ريال، كتاب، يوم" maxlength="20"></label>`, f => {
      const type = f('gt'), target = parseFloat(west(f('gg'))); if (!f('gn')) return fail('اكتب اسم الهدف.'); if (type !== 'pct' && !(target > 0)) return fail('اكتب رقم مستهدف أكبر من صفر.');
      put('goal-' + (v || 'g' + Date.now()), { name: f('gn'), cat: f('gc'), type, unit: f('gw'), ...(type !== 'pct' ? { target } : {}), ...(type === 'habit' ? { link: f('gl') } : {}), ...(type === 'num' ? { cur: Math.max(0, parseFloat(west(f('gu'))) || 0) } : g.type !== 'pct' && type === 'pct' ? { cur: 0 } : {}) });
    }, v && (() => { put('goal-' + v, { gone: true }); toast('حذفت الهدف', () => put('goal-' + v, { gone: false })) })); kind();
  },
  editRew(v) { const r = rewards().find(x => x.id === v) || {}; sheet(v ? 'عدّل المكافأة' : 'مكافأة جديدة', `<label>المكافأة<input id="rnm" value="${esc(r.name)}" maxlength="80"></label><label>كم نقطة؟<input id="rc" inputmode="numeric" value="${r.cost || ''}" placeholder="مثال: 500"></label>`, f => { const c = Math.round(parseFloat(west(f('rc')))); if (!f('rnm')) return fail('اكتب اسم المكافأة.'); if (!(c > 0)) return fail('اكتب عدد نقاط أكبر من صفر.'); put('reward-' + (v || 'r' + Date.now()), { name: f('rnm'), cost: c }) }, v && (() => { put('reward-' + v, { gone: true }); toast('حذفت المكافأة', () => put('reward-' + v, { gone: false })) })) },
  redeem(v) { const r = rewards().find(x => x.id === v); if (balance() < r.cost) return; const id = 'redeem-' + Date.now(); put(id, { name: r.name, cost: r.cost, day: today() }); render(); party('تستاهل', esc(r.name)); toast(`خصمت ${ptsW(r.cost)}`, () => put(id, { gone: true })) },
  rv(v) { rv = v; rk = today(); render() }, rmove(v) { if (rv === 'week') rk = shift(rk, 7 * v); else if (rv === 'year') rk = `${dt(rk).getFullYear() + +v}-01-01`; else { const d = dt(rk); rk = key(new Date(d.getFullYear(), d.getMonth() + +v, 1)) } if (rk > today()) rk = today(); render() }, open(v) { cur = v; obj = null; tab = 'today'; render(); scrollTo(0, 0) },
  pal(v) { put('settings', { pal: v }); render(); settings() }, lt(v) { put('settings', { lt: !!v }); render(); settings() },
  cups(v) { const n = Math.max(1, Math.min(16, set().cups + +v)); put('settings', { cups: n }); const d = day(today()); if (d.wt) save(today(), { wt: n, water: Math.min(d.water || 0, n) }); render(); $('#cupn').textContent = n },
  editHabit(v) {
    const h = habits(today()).find(x => x.id === v) || { cat: 'other' }, own = !HAB[v];
    sheet(v ? 'عدّل العادة' : 'عادة جديدة', `<label>اسم العادة<input id="hn" value="${esc(h.name)}" placeholder="مثال: النادي" maxlength="40"></label>${own ? `<label>القسم<select id="hc">${opt(CATS, h.cat)}</select></label><label>كلمة تعلّمها من يومياتك<input id="hw" value="${esc(h.word)}" placeholder="مثال: تمرنت" maxlength="30"></label>` : ''}${v ? '<p class="s">لو حذفتها توقف من اليوم، وسجلك القديم يبقى.</p>' : ''}`, f => { if (!f('hn')) return fail('اكتب اسم العادة.'); put('habit-' + (v || 'h' + Date.now()), { name: f('hn'), ...(own ? { cat: f('hc'), word: f('hw'), ...(v ? {} : { from: today(), ic: 'star' }) } : {}) }) },
      v && (() => { put('habit-' + v, { until: today() }); toast('حذفت العادة', () => put('habit-' + v, { until: null })) }));
  },
  mic(v) { // لازم start تنادى مباشرة من الضغطة
    if (micFor) { dict.stop().catch(() => { }); return }
    micFor = v; dict.start(micSup === 'nolang' ? undefined : { language: 'ar' }).catch(e => {
      micFor = null; if (e?.code === 'not_granted') { micSup = 'denied'; dict = null } else if (e?.code === 'unavailable') { if (micSup === 'nolang') dict = null; else { micSup = 'nolang' } }
      if (e?.code !== 'stopped' && e?.code !== 'dismissed') toast(dict ? 'ما اشتغل المايك، جرّب مرة ثانية أو اكتب' : 'المايك ما يشتغل هنا، اكتب بدالها'); dict ? drawMic() : render();
    });
  },
};
function drawMic() { document.querySelectorAll('.mic').forEach(b => { const on = b.id === 'mic-' + micFor; b.classList.toggle('on', on); b.querySelector('span').textContent = on ? 'وقّف التسجيل' : 'سجّل بصوتك' }) }
const kind = () => { const t = $('#gt')?.value; document.querySelectorAll('#dlg [data-for]').forEach(l => l.hidden = !l.dataset.for.split(' ').includes(t)) };
function setDraft(x) { draft = x; const t = $('#draft'); if (t && t.value !== x) t.value = x; if ($('#hint')) $('#hint').textContent = new DOMParser().parseFromString(hintText(), 'text/html').body.textContent; try { localStorage.setItem(LS + '-draft', x) } catch { } }

/* ===== الأحداث ===== */
const wait = {}; // خانات تنحفظ وأنت تكتب
const later = (id, fn) => { clearTimeout(wait[id]?.t); wait[id] = { fn, t: setTimeout(() => { delete wait[id]; fn() }, 700) } };
const settle = () => { for (const k in wait) { clearTimeout(wait[k].t); const f = wait[k].fn; delete wait[k]; f() } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; down = false; settle(); A[b.dataset.a](b.dataset.v, b) });
document.addEventListener('input', e => {
  const t = e.target, v = t.value, k = cur;
  if (t.id === 'draft') return setDraft(v);
  if (t.id === 'gt') return kind();
  if (t.id === 'f-title') return later(t.id, () => { put('settings', { title: v.trim() }) });
  if (t.id === 'f-sleep') { const n = parseFloat(west(v)); if (v.trim() === '' || (n > 0 && n <= 16)) later(t.id, () => save(k, { sleep: n || null })); else if (n > 16) toast('اكتب رقم بين 0 و16'); return }
  if (t.dataset.g) { t.closest('.gl').querySelector('.num').textContent = v; return later(t.id, () => { put('goal-' + t.dataset.g, { cur: +v }); ask() }) }
  if (t.dataset.f) { const f = t.dataset.f, doc = t.dataset.doc || 'day-' + k; later(t.id, () => { put(doc, { [f]: v, ...(/^t\d$/.test(f) && !v.trim() ? { ['d' + f[1]]: false } : {}) }) }) }
});
document.addEventListener('change', e => { if (e.target.closest('#view')) settle() });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-a]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return } if (e.key === 'Enter' && e.target.matches('#view input')) { const g = e.target.id.startsWith('add-') && $('#ga-' + e.target.id.slice(4)); if (g) g.click(); else e.target.blur() } });
addEventListener('pagehide', settle);
const tick = () => { if (today() !== seen) { settle(); if (cur === seen) cur = today(); seen = today(); ask() } }; // منتصف الليل
document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); else { tick(); flush() } }); setInterval(tick, 30000);

function voice() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R || !window.isSecureContext || navigator.standalone) return null; // داخل أيقونة الآيفون ما يشتغل التعرّف، فنعتمد مايك الكيبورد
  let F, P, S, r = null, why = 'stopped';
  return { onFinal: f => { F = f }, onPartial: f => { P = f }, onState: f => { S = f }, stop: async () => { r?.stop() },
    start: () => new Promise((ok, no) => { try { r = new R(); r.lang = 'ar-SA'; r.interimResults = true; r.continuous = true; why = 'stopped';
      r.onstart = () => { S({ state: 'listening' }); ok() };
      r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) F({ text: ' ' + t.trim() }); else p += t } P({ text: p }) };
      r.onerror = e => { why = /not-allowed|service|audio-capture|language/.test(e.error) ? 'not_granted' : 'stopped'; no({ code: why }) };
      r.onend = () => { r = null; P({ text: '' }); S({ state: 'idle', reason: why }) }; r.start() } catch { no({ code: 'not_granted' }) } }) };
}
const hot = null; hot?.snapshot?.(() => { settle(); return { tab, cur, draft } });
const boot = d => { if (d?.tab in V) { tab = d.tab; if (d.cur <= today()) cur = d.cur; if (d.draft) draft = d.draft } render(); status(); connect() };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
Promise.resolve(voice()).then(d => {
  if (!d) return; dict = d;
  d.onFinal(({ text }) => { const id = micFor || lastMic, t = document.getElementById(id); if (id === 'draft') setDraft(draft ? draft + text : text.trimStart()); else if (t) { t.value = t.value ? t.value + text : text.trimStart(); t.dispatchEvent(new Event('input', { bubbles: true })) } });
  d.onPartial(({ text }) => { if (micFor === 'draft' && $('#hint')) $('#hint').textContent = text ? 'أسمعك: ' + text : 'أسمعك…' });
  d.onState(({ state, reason }) => { if (state !== 'idle') lastMic = micFor || lastMic; else { micFor = null; if (reason === 'not_granted') { micSup = 'denied'; dict = null; ask() } } drawMic() });
  ask();
}).catch(() => { });
let lastMic = 'draft';
}
