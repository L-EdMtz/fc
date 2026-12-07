const rand = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- Estrellas de fondo ---------- */
const stars = document.getElementById('stars');
for (let i = 0; i < 90; i++) {
  const s = document.createElement('span');
  s.className = 'star';
  const size = rand(1, 3);
  s.style.width = s.style.height = size + 'px';
  s.style.left = rand(0, 100) + '%';
  s.style.top = rand(0, 100) + '%';
  s.style.animationDuration = rand(2, 5) + 's';
  s.style.animationDelay = rand(0, 4) + 's';
  stars.appendChild(s);
}

/* ---------- Destellos alrededor del ramo ---------- */
const sparkles = document.getElementById('sparkles');
for (let i = 0; i < 24; i++) {
  const sp = document.createElement('span');
  sp.className = 'sparkle';
  sp.style.left = rand(0, 95) + '%';
  sp.style.top = rand(0, 70) + '%';
  sp.style.setProperty('--s', rand(8, 20) + 'px');
  sp.style.setProperty('--t', rand(1.5, 3.5) + 's');
  sp.style.setProperty('--d', rand(0, 3) + 's');
  sparkles.appendChild(sp);
}

/* ---------- Pétalos cayendo ---------- */
const petalColors = [
  ['#c084fc', '#7e22ce'],
  ['#e9d5ff', '#a855f7'],
  ['#f5d0fe', '#c026d3'],
  ['#f9a8d4', '#db2777'],
  ['#fbcfe8', '#c084fc'],
];
const petalsBox = document.getElementById('petals');

function spawnPetal(fromX) {
  const p = document.createElement('span');
  const [c1, c2] = pick(petalColors);
  p.className = 'petal';
  p.style.left = (fromX ?? rand(-5, 100)) + 'vw';
  p.style.setProperty('--w', rand(8, 16) + 'px');
  p.style.setProperty('--c1', c1);
  p.style.setProperty('--c2', c2);
  p.style.setProperty('--dur', rand(7, 13) + 's');
  p.style.setProperty('--drift', rand(-25, 25) + 'vw');
  p.style.setProperty('--rot', rand(-720, 720) + 'deg');
  p.addEventListener('animationend', () => p.remove());
  petalsBox.appendChild(p);
}

/* ---------- Campanitas (generadas con Web Audio, sin archivos) ---------- */
let audioCtx = null;

function bell(freq, start, duration = 1.8, volume = 0.18, bright = 0.25, attack = 0.01) {
  const t = audioCtx.currentTime + start;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  gain.connect(audioCtx.destination);
  // Tono principal + armónico agudo (bright) = sonido de campanita
  [[freq, 'sine', 1], [freq * 2.76, 'sine', bright]].forEach(([f, type, v]) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    g.gain.value = v;
    osc.connect(g).connect(gain);
    osc.start(t);
    osc.stop(t + duration);
  });
}

/* ============================================================
   🔔 ELIGE EL SONIDO DE CAMPANITAS (cambia el texto entre comillas):
   'clasica' → arpegio brillante y rápido
   'cajita'  → cajita musical, más lenta y dulce
   'hada'    → cascada mágica de campanitas que sube y baja
   --- Suaves ---
   'suave'   → campanitas graves y lentas, muy delicadas
   'brisa'   → como campanas de viento moviéndose con la brisa
   'cuna'    → melodía de cuna, lenta y tranquila
   ============================================================ */
const CHIME_STYLE = 'cuna';
const SOFT_STYLES = ['suave', 'brisa', 'cuna'];

/* ============================================================
   🔁 REPETIR LA MELODÍA TODO EL RATO
   true  → la melodía se repite sin parar
   false → suena solo una vez al abrir la sorpresa
   LOOP_PAUSE = segundos de silencio entre cada repetición
   ============================================================ */
const LOOP_MELODY = true;
const LOOP_PAUSE = 2;

// Cuánto dura cada melodía (segundos) antes de poder repetirla
const MELODY_LENGTH = { suave: 3.6, brisa: 4, cuna: 5.4, cajita: 3.6, hada: 2.2, clasica: 1.6 };

function startMelody() {
  if (!document.hidden) playChimes();
  if (!LOOP_MELODY) return;
  const wait = (MELODY_LENGTH[CHIME_STYLE] ?? 2) + LOOP_PAUSE;
  setTimeout(startMelody, wait * 1000);
}

function playChimes() {
  if (CHIME_STYLE === 'suave') {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99];
    notes.forEach((f, i) => bell(f, i * 0.45, 3.5, 0.07, 0.05, 0.08));
  } else if (CHIME_STYLE === 'brisa') {
    const scale = [784, 880, 1046.5, 1174.7, 1318.5, 1568];
    for (let i = 0; i < 14; i++) {
      bell(pick(scale), rand(0, 3.5), 3, rand(0.03, 0.06), 0.1, 0.03);
    }
  } else if (CHIME_STYLE === 'cuna') {
    const notes = [659.25, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25];
    notes.forEach((f, i) => bell(f, i * 0.6, 3, 0.06, 0, 0.1));
  } else if (CHIME_STYLE === 'cajita') {
    const notes = [1318.5, 1568, 1760, 1568, 2093, 1760, 1568, 1318.5, 1568, 2093];
    notes.forEach((f, i) => bell(f, i * 0.32, 2.6, 0.12));
  } else if (CHIME_STYLE === 'hada') {
    const up = [1568, 1760, 2093, 2349, 2637, 3136, 3520, 4186];
    up.forEach((f, i) => bell(f, i * 0.07, 1.6, 0.08));
    [...up].reverse().forEach((f, i) => bell(f, 0.7 + i * 0.09, 1.8, 0.06));
    bell(1046.5, 0, 3, 0.1);
  } else {
    const notes = [1046.5, 1318.5, 1568, 2093, 1568, 2093, 2637];
    notes.forEach((f, i) => bell(f, i * 0.16, 2.2, 0.14));
  }
}

function playSparkleSound() {
  if (!audioCtx) return;
  if (SOFT_STYLES.includes(CHIME_STYLE)) {
    [783.99, 1046.5].forEach((f, i) => bell(f, i * 0.12, 1.8, 0.04, 0.05, 0.05));
    return;
  }
  [1568, 2093, 2637].forEach((f, i) => bell(f, i * 0.07, 1, 0.08));
}

/* ---------- Pantalla negra: al tocar aparece todo ---------- */
const intro = document.getElementById('intro');

intro.addEventListener('click', () => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) { audioCtx = new Ctx(); startMelody(); }

  document.body.classList.add('revealed');
  intro.classList.add('hide');
  setTimeout(() => intro.remove(), 1800);

  setInterval(() => { if (!document.hidden) spawnPetal(); }, 500);
}, { once: true });

/* ---------- Ráfaga de brillos al tocar el ramo ---------- */
const bouquet = document.getElementById('bouquet');
const burstColors = ['#fde68a', '#ffffff', '#f9a8d4', '#c084fc', '#e879f9'];

function burst(x, y) {
  for (let i = 0; i < 34; i++) {
    const b = document.createElement('span');
    const angle = rand(0, Math.PI * 2);
    const dist = rand(60, 200);
    const color = pick(burstColors);
    b.className = 'burst';
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.background = color;
    b.style.color = color;
    b.style.setProperty('--size', rand(4, 10) + 'px');
    b.style.setProperty('--x', Math.cos(angle) * dist + 'px');
    b.style.setProperty('--y', Math.sin(angle) * dist + 'px');
    b.addEventListener('animationend', () => b.remove());
    document.body.appendChild(b);
  }
  for (let i = 0; i < 8; i++) spawnPetal(rand(0, 100));
}

bouquet.addEventListener('click', (e) => {
  burst(e.clientX, e.clientY);
  playSparkleSound();
  bouquet.classList.remove('pulse');
  void bouquet.offsetWidth; // reinicia la animación
  bouquet.classList.add('pulse');
});

/* ---------- Nota secreta ---------- */
const noteModal = document.getElementById('noteModal');
document.getElementById('noteBtn').addEventListener('click', () => {
  noteModal.classList.add('open');
  playSparkleSound();
});
document.getElementById('noteClose').addEventListener('click', () => noteModal.classList.remove('open'));
noteModal.addEventListener('click', (e) => {
  if (e.target === noteModal) noteModal.classList.remove('open');
});
