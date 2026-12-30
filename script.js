// JS işlədiyini bildirir (görünmə animasiyaları üçün)
document.documentElement.classList.add('js');
const $ = id => document.getElementById(id);

/* ===== Geri sayım: 1 yanvar 2027 ===== */
const newYear = new Date(2027, 0, 1).getTime();
function tick() {
  const left = Math.max(0, Math.floor((newYear - Date.now()) / 1000));
  const pad = n => String(n).padStart(2, '0');
  $('d').textContent = Math.floor(left / 86400);
  $('h').textContent = pad(Math.floor(left / 3600) % 24);
  $('m').textContent = pad(Math.floor(left / 60) % 60);
  $('s').textContent = pad(left % 60);
  if (left === 0) $('countTitle').textContent = 'Yeni ilin mübarək, Arzu xala! 🎉';
}
tick();
setInterval(tick, 1000);

/* ===== Smooth keçidlər: başlıq yuxarıdan 150px aşağıda dayanır ===== */
const menu = $('menu'), burger = $('burger');
let scrollFrame;

function smoothScroll(endY) {
  cancelAnimationFrame(scrollFrame);
  const startY = window.scrollY;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const goal = Math.max(0, Math.min(endY, maxY));
  const startTime = performance.now();
  function step(now) {
    const p = Math.max(0, Math.min((now - startTime) / 800, 1)); // 0.8 saniyə
    const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    window.scrollTo(0, startY + (goal - startY) * ease);
    if (p < 1) scrollFrame = requestAnimationFrame(step);
  }
  scrollFrame = requestAnimationFrame(step);
}

document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', e => {
  e.preventDefault();
  menu.classList.remove('open-menu');
  burger.setAttribute('aria-expanded', 'false');
  const id = link.getAttribute('href').slice(1);
  const targetY = id === 'home' ? 0
    : $(id).querySelector('h2').getBoundingClientRect().top + window.scrollY - 150;
  smoothScroll(targetY);
}));
burger.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', menu.classList.toggle('open-menu'));
});

/* ===== Yeni il işıqları ===== */
function makeLights() {
  const colors = ['#ff3b55', '#2ee68a', '#ffd35a', '#ffffff'];
  const count = Math.floor(window.innerWidth / 36);
  $('lights').innerHTML = Array.from({ length: count }, (_, i) =>
    `<i style="color:${colors[i % 4]};animation-delay:${(i % 4) * 0.4}s"></i>`).join('');
}

/* ===== Qar ===== */
const canvas = $('snow'), ctx = canvas.getContext('2d');
let flakes = [];
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  flakes = Array.from({ length: Math.min(90, innerWidth / 10) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 2.2 + 0.8, v: Math.random() * 0.7 + 0.3
  }));
  makeLights();
}
function snow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (const f of flakes) {
    f.y += f.v;
    f.x += Math.sin(f.y / 40) * 0.3;
    if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(snow);
}
resize();
snow();
addEventListener('resize', () => {
  if (innerWidth !== canvas.width) resize();
  else canvas.height = innerHeight;
});

/* ===== Görünmə animasiyası ===== */
const observer = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('show'); observer.unobserve(en.target); }
}), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ===== Sürpriz qutusu ===== */
const boxArea = $('boxArea'), boxBtn = $('boxBtn');
boxBtn.addEventListener('click', () => {
  const open = boxArea.classList.toggle('open');
  boxBtn.textContent = open ? 'Qutunu bağla' : 'Qutunu aç';
  boxBtn.setAttribute('aria-expanded', open);
});

/* ===== Böyük foto ===== */
const lightbox = $('lightbox'), bigImg = $('bigImg');
function showBig(img) { bigImg.src = img.src; bigImg.alt = img.alt; lightbox.showModal(); }
document.querySelectorAll('.photo').forEach(b =>
  b.addEventListener('click', () => showBig(b.querySelector('img'))));
document.querySelectorAll('.pop').forEach(img => img.addEventListener('click', () => {
  if (boxArea.classList.contains('open')) showBig(img);
}));
$('closeBox').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });

/* ===== Musiqi (yalnız kliklə başlayır) ===== */
const audio = $('audio'), musicBtn = $('musicBtn');
musicBtn.addEventListener('click', () => {
  if (audio.paused) audio.play().catch(() => { musicBtn.textContent = '⚠️ Musiqi tapılmadı'; });
  else audio.pause();
});
audio.addEventListener('play', () => { musicBtn.textContent = '⏸ Dayandır'; musicBtn.setAttribute('aria-pressed', 'true'); });
audio.addEventListener('pause', () => { musicBtn.textContent = '🎵 Musiqi'; musicBtn.setAttribute('aria-pressed', 'false'); });