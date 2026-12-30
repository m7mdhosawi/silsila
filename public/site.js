// سلسلة: مشهد الهيرو، وتكسّر الحلقتين مع النزول، والأسعار
{
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---------- مشهد الهيرو (رندر Blender) ----------
const film = document.querySelector('.film');
if (film && !CALM) {
  const small = matchMedia('(max-width:700px)');
  const load = () => { film.classList.remove('on'); film.src = small.matches ? film.dataset.tall : film.dataset.wide; film.play().catch(() => {}); };
  film.addEventListener('playing', () => film.classList.add('on')); small.addEventListener('change', load); load();
  new IntersectionObserver((r) => { if (r[r.length - 1].isIntersecting) film.play().catch(() => {}); else film.pause(); }).observe(film);
}
// ---------- الحلقتين تنكسر مع النزول وترجع مع الطلوع: صور Blender متسلسلة ----------
const ATLAS = {src: '/media/b/break.webp', w: 540, h: 360, cols: 6, n: 30}, BR = [];
const AT = new Image();
const cl = (x) => Math.min(1, Math.max(0, x));
const HIT = .36;
const paint = (o, now) => {
  const {cv, g} = o, W = cv.width, H = cv.height, p = o.p, q = cl((p - HIT) / (1 - HIT)), broke = p >= HIT;
  g.clearRect(0, 0, W, H); if (!AT.complete || !AT.naturalWidth) return;
  // هالة خوخي وقت الضربة
  const heat = broke ? Math.pow(1 - q, 2) : Math.pow(cl(p / HIT), 3) * .5;
  if (heat > .01) { const L = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * .5); L.addColorStop(0, `rgba(255,214,180,${.55 * heat})`); L.addColorStop(.4, `rgba(80,140,255,${.28 * heat})`); L.addColorStop(1, 'rgba(31,85,245,0)'); g.fillStyle = L; g.fillRect(0, 0, W, H); }
  const f = broke ? 1 + Math.min(ATLAS.n - 2, Math.floor(q * (ATLAS.n - 1))) : 0, bob = broke || CALM ? 0 : Math.sin(now / 900) * H * .018, shake = broke ? 0 : Math.pow(cl(p / HIT), 4) * Math.sin(now / 17) * W * .004;
  g.globalAlpha = 1 - cl((q - .7) / .3); g.drawImage(AT, (f % ATLAS.cols) * ATLAS.w, Math.floor(f / ATLAS.cols) * ATLAS.h, ATLAS.w, ATLAS.h, shake, bob, W, H); g.globalAlpha = 1;
};
let raf = 0;
const loop = (now) => {
  raf = 0; let live = false;
  BR.forEach((o) => { if (!o.seen) return; const r = o.el.getBoundingClientRect(), vh = innerHeight || 800, to = CALM ? 0 : cl((vh * .78 - (r.top + r.height / 2)) / (vh * .62)); o.p += (to - o.p) * .18; if (Math.abs(to - o.p) < .001) o.p = to; paint(o, now); if (!CALM && !(o.p === to && o.p >= HIT)) live = true; });
  if (live && !document.hidden) raf = requestAnimationFrame(loop);
};
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
document.querySelectorAll('.brk').forEach((el) => {
  const cv = el.querySelector('canvas'), o = {el, cv, g: cv.getContext('2d'), p: 0, seen: false}; cv.width = 1080; cv.height = 720; BR.push(o);
  new IntersectionObserver((r) => { o.seen = r[r.length - 1].isIntersecting; if (o.seen) { if (!AT.src) AT.src = ATLAS.src; wake(); } }, {rootMargin: '300px 0px'}).observe(el);
});
AT.onload = wake; addEventListener('scroll', wake, {passive: true}); document.addEventListener('visibilitychange', wake); addEventListener('resize', wake);
// ---------- أسعار العملات ----------
// على الاستضافة: CoinGecko مباشرة. داخل Claude: موصل Crypto.com حق اللي فاتح الصفحة.
const COINS = [
  {id: 'bitcoin', s: 'BTC', n: 'بتكوين'},
  {id: 'ethereum', s: 'ETH', n: 'إيثيريوم'},
  {id: 'solana', s: 'SOL', n: 'سولانا'},
  {id: 'ripple', s: 'XRP', n: 'ريبل'},
  {id: 'dogecoin', s: 'DOGE', n: 'دوجكوين'},
];
const SAR = 3.75; // الريال مربوط بالدولار
const ul = document.getElementById('coins'), st = document.getElementById('pxst');
if (ul) {
  const P = {}; let cur = 'usd', last = null;
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const money = (v) => { const x = cur === 'sar' ? v * SAR : v, d = x >= 1000 ? 0 : x >= 1 ? 2 : 4; const n = x.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d}); return cur === 'sar' ? n + ' SAR' : '$' + n; };
  const ROW = Object.fromEntries(COINS.map((c) => {
    const li = el('li'), i = el('img'), nm = el('span', c.n + ' '), ch = el('em'), b = el('b', '—'); i.src = '/media/b/' + c.s.toLowerCase() + '.webp'; i.alt = ''; i.width = i.height = 72; nm.append(ch); li.append(i, nm, b); ul.append(li); return [c.s, {li, ch, b, v: null}];
  }));
  const draw = () => COINS.forEach((c) => {
    const p = P[c.s], r = ROW[c.s]; if (!p) return;
    const was = r.v, up = p.ch >= 0; r.v = p.v; r.ch.textContent = (up ? '+' : '−') + Math.abs(p.ch).toFixed(2) + '%'; r.ch.className = up ? 'up' : 'dn';
    cancelAnimationFrame(r.raf); clearTimeout(r.t); r.li.classList.remove('hi', 'lo');
    if (CALM || document.hidden || was === p.v) { r.b.textContent = money(p.v); return; }
    const from = was == null ? p.v * .97 : was, t0 = performance.now(), step = (n) => { const k = Math.min(1, (n - t0) / 900), e = 1 - Math.pow(1 - k, 3); r.b.textContent = money(from + (p.v - from) * e); if (k < 1) r.raf = requestAnimationFrame(step); }; r.raf = requestAnimationFrame(step);
    if (was != null) { void r.li.offsetWidth; r.li.classList.add(p.v > was ? 'hi' : 'lo'); r.t = setTimeout(() => r.li.classList.remove('hi', 'lo'), 1800); }
  });
  const say = (t) => { st.textContent = t; };
  const got = (src) => { last = new Date(); draw(); say('آخر تحديث ' + last.toLocaleTimeString('ar-SA-u-nu-latn', {hour: 'numeric', minute: '2-digit', second: '2-digit'}) + '. التغيّر خلال 24 ساعة. المصدر: ' + src + '.'); };
  const bad = () => say(last ? 'ما قدرنا نحدّث الآن، هذي آخر أسعار وصلتنا.' : 'الأسعار مو متاحة الآن. حدّث الصفحة بعد شوي.');
  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { cur = b.dataset.c; document.querySelectorAll('.seg button').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); COINS.forEach((c) => { if (P[c.s]) { cancelAnimationFrame(ROW[c.s].raf); ROW[c.s].b.textContent = money(P[c.s].v); } }); }));
  const live = document.getElementById('live'), num = live.querySelector('span'), ring = live.querySelector('.rg');
  let BEAT = 0, EVERY = 30, busy = false, ask = null;
  const tag = (t, c) => { num.textContent = t; live.className = 'live' + (c ? ' ' + c : ''); };
  const pulse = async () => { if (busy || !ask) return; busy = true; tag('نحدّث…', 'busy'); let ok = false; try { ok = await Promise.race([ask(), new Promise((r) => setTimeout(() => r(false), 2e4))]); } catch {} if (!ok) bad(); busy = false; BEAT = Date.now(); tick(); };
  const tick = () => { if (busy || document.hidden) return; const left = Math.max(0, EVERY - Math.round((Date.now() - BEAT) / 1000)); ring.style.strokeDashoffset = String(60 - 60 * left / EVERY); if (!left) return pulse(); const old = !last || Date.now() - last > EVERY * 3e3; tag(old ? 'نعيد بعد ' + left + ' ث' : 'مباشر ' + left + ' ث', old ? 'off' : ''); };
  live.addEventListener('click', pulse); setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  const web = async () => {
    try {
      const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + COINS.map((c) => c.id).join(',') + '&vs_currencies=usd&include_24hr_change=true');
      if (!r.ok) throw 0; const d = await r.json();
      COINS.forEach((c) => { const x = d[c.id]; if (x && x.usd > 0) P[c.s] = {v: x.usd, ch: x.usd_24h_change || 0}; }); got('CoinGecko'); return true;
    } catch { return false; }
  };
  const inClaude = async () => {
    const mcp = await window.claude.use('mcp'); if (!mcp) { bad(); tag('مو متصل', 'off'); return; }
    const one = async (c) => {
      const {result, payload} = await mcp.callTool('Crypto.com', 'get_ticker', {instrument_name: c.s + '_USD'}).then((a) => a.result ? a : {result: a, payload: a.payload});
      let t = result?.payload ?? payload; if (t == null) t = result?.content?.find((x) => x.type === 'text')?.text;
      if (typeof t === 'string') t = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
      const v = Number(t.last); if (!(v > 0)) throw new Error('no price'); P[c.s] = {v, ch: Number(t.change) * 100};
    };
    const run = async () => { const r = await Promise.allSettled(COINS.map(one)); const ok = r.some((x) => x.status === 'fulfilled'); if (ok) got('Crypto.com'); return ok; };
    ask = run; await pulse();
  };
  if (window.claude?.use) inClaude().catch(() => { bad(); tag('مو متصل', 'off'); });
  else { EVERY = 60; ask = web; pulse(); }
}
// ---------- الحلقة الجاية بعدّاد ----------
const nx = document.getElementById('next');
if (nx) {
  const L = JSON.parse(nx.dataset.plan), tt = nx.querySelector('b'), ct = nx.querySelector('time'), two = (n) => String(n).padStart(2, '0');
  const run = () => { const e = L.find((x) => Date.parse(x[1]) > Date.now()); nx.hidden = !e; if (!e) return; const s = Math.floor((Date.parse(e[1]) - Date.now()) / 1000); if (tt.textContent !== e[0]) tt.textContent = e[0]; ct.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); };
  run(); setInterval(() => { if (!document.hidden) run(); }, 1000);
}
// ---------- كل قسم يطلع بهدوء لمّا توصله ----------
if (!CALM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((r) => r.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), {rootMargin: '0px 0px -7% 0px'});
  document.querySelectorAll('.px .slab,.hd,.ep,.list a,.abt .w>div,.acc li').forEach((e, i) => { e.classList.add('mv'); e.style.setProperty('--d', (e.matches('.ep') ? Math.min(3, [...e.parentNode.children].indexOf(e)) : 0) * 90 + 'ms'); io.observe(e); });
}
// ---------- شريط الحلقات ----------
const rail = document.getElementById('rail');
document.querySelectorAll('.arr button').forEach((b) => b.addEventListener('click', () => rail.scrollBy({left: b.dataset.d * 290, behavior: 'smooth'})));
document.addEventListener('play', (e) => e.target !== film && document.querySelectorAll('video').forEach((v) => { if (v !== e.target) v.pause(); }), true);
// ---------- المقالات داخل صفحة وحدة (نسخة Claude) ----------
const home = document.getElementById('home');
if (home && document.querySelector('.view')) {
  const go = () => {
    const id = location.hash.slice(1), v = [...document.querySelectorAll('.view')].find((x) => x.id === id);
    document.querySelectorAll('.view').forEach((x) => { x.hidden = x !== v; if (x !== v) x.querySelectorAll('video').forEach((y) => y.pause()); }); home.hidden = !!v;
    if (v) scrollTo(0, 0); else if (id) document.getElementById(id)?.scrollIntoView();
  };
  addEventListener('hashchange', go); go();
}
}

// ===== ماتركس سايبر بهوية سلسلة: مطر الرموز، وفك تشفير العناوين =====
{
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, G = 'سلسةبتكوينعملرقمحفظ0123456789₿ΞABCDEF<>/=+';
const pick = () => G[Math.floor(Math.random() * G.length)];
const cv = document.createElement('canvas'); cv.id = 'rain'; cv.setAttribute('aria-hidden', 'true'); document.querySelector('#home').prepend(cv);
const g = cv.getContext('2d', {alpha: false}); let W = 0, H = 0, S = 20, D = [], raf = 0, last = 0;
// كل عمود: موقع وسرعة وذيل. الراس أبيض ثلجي، الذيل أزرق سلسلة، وعمود من كل 9 خوخي
const drop = (i, y) => ({x: i * S, y, v: .1 + Math.random() * .2, peach: Math.random() < .11, dim: .5 + Math.random() * .5});
const size = () => {
  const w = cv.clientWidth || innerWidth, h = cv.clientHeight || 500; if (w === W && Math.abs(h - H) < 130) return;
  W = w; H = h; S = w < 700 ? 17 : 21; cv.width = w; cv.height = h; g.fillStyle = '#00020f'; g.fillRect(0, 0, w, h);
  D = Array.from({length: Math.ceil(w / S / 3)}, (_, i) => drop(i * 3 + Math.floor(Math.random() * 2), Math.random() * -40)); g.textBaseline = 'top'; g.textAlign = 'center';
  for (let k = 0; k < 170; k++) step(1);
};
const step = (k) => {
  g.fillStyle = 'rgba(0,2,15,.05)'; g.fillRect(0, 0, W, H); g.font = `500 ${S - 3}px Alexandria,Tahoma,sans-serif`;
  D.forEach((d, i) => {
    const was = Math.floor(d.y); d.y += d.v * k; const now = Math.floor(d.y); if (now === was) return;
    const X = d.x + S / 2;
    g.fillStyle = '#00020f'; g.fillRect(d.x, was * S, S, S); g.fillStyle = d.peach ? `rgba(255,178,132,${.8 * d.dim})` : `rgba(74,134,255,${d.dim})`; g.fillText(pick(), X, was * S);
    g.fillStyle = d.peach ? '#ffe6d6' : '#dfe9ff'; g.globalAlpha = .45 + .55 * d.dim; g.fillText(pick(), X, now * S); g.globalAlpha = 1;
    if (d.y * S > H && Math.random() > .86) D[i] = drop(d.x / S, Math.random() * -14);
  });
};
const run = (t) => { raf = requestAnimationFrame(run); if (t - last < 48) return; last = t; step(1); };
size(); addEventListener('resize', size);
document.fonts?.load('500 20px Alexandria', 'س0').catch(() => {});
if (!CALM) {
  const go = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(run); }; go(); document.addEventListener('visibilitychange', go);
  new IntersectionObserver((r) => { if (r[r.length - 1].isIntersecting) go(); else cancelAnimationFrame(raf); }).observe(cv);
}
// رقم الحلقة تحت كل فيديو
document.querySelectorAll('.ep').forEach((e) => { const v = e.querySelector('video'), n = /ep(\d+)\.mp4/.exec(v?.getAttribute('src') || ''); if (!n) return; const t = document.createElement('span'); t.className = 'epn'; t.textContent = 'EP ' + n[1].padStart(3, '0'); v.after(t); });
// العنوان ينفك تشفيره أول ما يظهر
const decode = (h) => {
  const txt = h.textContent, n = txt.length, t0 = performance.now(), T = 500 + n * 26; h.setAttribute('aria-label', txt); h.style.minHeight = h.offsetHeight + 'px';
  const f = (t) => { const k = Math.min(1, (t - t0) / T), c = Math.floor(k * n); h.textContent = txt.slice(0, c) + [...txt.slice(c, c + 7)].map((x) => x === ' ' ? ' ' : pick()).join(''); if (k < 1) requestAnimationFrame(f); else { h.textContent = txt; h.style.minHeight = ''; h.removeAttribute('aria-label'); } };
  requestAnimationFrame(f);
};
if (!CALM) { const io = new IntersectionObserver((r) => r.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); decode(x.target); } }), {rootMargin: '0px 0px -10% 0px'}); document.querySelectorAll('#home h1 span').forEach((h) => io.observe(h)); }
}
