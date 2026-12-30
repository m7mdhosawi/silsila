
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
