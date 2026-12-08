/* ============================================================
   🔔 AVISOS A TU CELULAR CON NTFY
   NTFY_TOPIC = el nombre de tu canal secreto (el mismo que
   suscribas en la app ntfy). Déjalo vacío ('') para apagar los avisos.
   ============================================================ */
const NTFY_TOPIC = '24-11-23';

/* ============================================================
   🌅 BOTÓN "TOCA AQUÍ SI LO NECESITAS"
   NOTIFY_HELP = true  → te avisa por ntfy cuando lo toquen
   NOTIFY_HELP = false → no te avisa
   ============================================================ */
const NOTIFY_HELP = true;

/* ============================================================
   🎵 MÚSICA DEL PAISAJE
   SCENE_KEYBOARD_SOUND = true/false → acordes suaves de fondo
   SCENE_BELLS_SOUND    = true/false → campanadas sobre la música del paisaje
                                       (pon false para quitar las campanas)
   ============================================================ */
const SCENE_KEYBOARD_SOUND = true;
const SCENE_BELLS_SOUND = false;

/* ============================================================
   🧍 PERSONA EN EL PAISAJE
   SHOW_SCENE_PERSON = true  → se muestra la persona sentada en el pasto
   SHOW_SCENE_PERSON = false → quita la persona del paisaje
   ============================================================ */
const SHOW_SCENE_PERSON = false;

/* ============================================================
   🌸 PAISAJE Y MOMENTO DEL DÍA (SON INDEPENDIENTES ENTRE SÍ)
   SCENE_STYLE = elige el paisaje:
   'playa'  → mar y playa con olas y reflejos en el agua
   'cerezo' → prado japonés poblado de árboles de cerezo y Monte Fuji
   'campo'  → el prado clásico con colinas moradas

   SKY_MODE = elige qué momento quieres ver (funciona en cualquier paisaje):
   'hora_real'         → cambia automáticamente según la hora real del dispositivo
   'bucle'             → ciclo continuo: atardecer → noche → amanecer → atardecer...
   'atardecer_a_noche' → empieza en atardecer, anochece y se queda de noche
   'amanecer'          → solo amanecer (fijo)
   'dia'               → solo día despejado (fijo)
   'atardecer'         → solo atardecer (fijo)
   'anochecer'         → solo noche con luna, estrellas y constelación (fijo)

   PHASE_HOLD_SECONDS       → segundos que dura cada momento antes de cambiar
   PHASE_TRANSITION_SECONDS → segundos que tarda la transición entre momentos

   🦋 AVES O MARIPOSAS EN EL PAISAJE (SCENE_FLYERS):
   'aves'      → pajaritos cruzando el cielo
   'mariposas' → mariposas de colores volando por el prado
   'ambas'     → aves y mariposas al mismo tiempo
   'ninguna'   → sin aves ni mariposas

   ⭐ CONSTELACIÓN (elige una escribiendo su nombre):
   'corazon' | 'orion' | 'osa_mayor' | 'casiopea' | 'cruz_del_sur'
   'personalizada' → dibuja la tuya en CUSTOM_CONSTELLATION (abajo)
   'ninguna'       → sin constelación (solo estrellas y luna)
   SHOW_CONSTELLATION_LINES = false → solo puntos, sin líneas
   ============================================================ */
const SCENE_STYLE = 'cerezo';
const SKY_MODE = 'hora_real';
const PHASE_HOLD_SECONDS = 30;
const PHASE_TRANSITION_SECONDS = 18;

// Horarios de inicio (formato 24 h) cuando SKY_MODE = 'hora_real'
const REAL_TIME_HOURS = {
  amanecer: 6,   // 06:00 a 09:59 → amanecer
  dia: 10,       // 10:00 a 16:59 → día despejado (pon 17 si prefieres pasar directo de amanecer a atardecer)
  atardecer: 17, // 17:00 a 19:59 → atardecer
  anochecer: 20, // 20:00 a 05:59 → noche
};
const SCENE_FLYERS = 'mariposas';
const CONSTELLATION = 'orion';
const SHOW_CONSTELLATION_LINES = true;

// Tu constelación propia (se usa si CONSTELLATION = 'personalizada').
// stars: puntos [x, y] de 0 a 100. lines: pares de números de estrella a unir.
// Ejemplo: un triángulo.
const CUSTOM_CONSTELLATION = {
  stars: [[50, 10], [15, 85], [85, 85]],
  lines: [[0, 1], [1, 2], [2, 0]],
};

const notifyQueue = [];
let notifyBusy = false;

function sendNextNotice() {
  if (notifyBusy || !notifyQueue.length) return;
  notifyBusy = true;
  const item = notifyQueue.shift();
  const url = 'https://ntfy.sh/' + encodeURIComponent(NTFY_TOPIC);

  fetch(url, { method: 'POST', body: item.text })
    .then((res) => {
      if (!res.ok && item.tries < 3) {
        item.tries++;
        notifyQueue.unshift(item);
        setTimeout(() => { notifyBusy = false; sendNextNotice(); }, res.status === 429 ? 2500 : 1000);
        return;
      }
      setTimeout(() => { notifyBusy = false; sendNextNotice(); }, 350);
    })
    .catch(() => {
      fetch(url, { method: 'POST', body: item.text, mode: 'no-cors' }).catch(() => {});
      setTimeout(() => { notifyBusy = false; sendNextNotice(); }, 500);
    });
}

function notify(text) {
  if (!NTFY_TOPIC || NTFY_TOPIC === 'cambia-esto-por-tu-canal-secreto') return;
  notifyQueue.push({ text, tries: 0 });
  sendNextNotice();
}

// Avisa en cuanto entran a la página (antes incluso de tocar la pantalla negra)
notify('👀 ¡Alguien entró a la página!');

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

function bell(freq, start, duration = 1.8, volume = 0.18, bright = 0.25, attack = 0.01, dest = null) {
  const t = audioCtx.currentTime + start;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  gain.connect(dest || audioCtx.destination);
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

let melodyPaused = false;

function startMelody() {
  if (!document.hidden && !melodyPaused) playChimes();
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

  notify('✨ ¡Abrieron tu sorpresa de cumpleaños!');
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
  notify('💐 ¡Tocaron el ramo!');
  burst(e.clientX, e.clientY);
  playSparkleSound();
  bouquet.classList.remove('pulse');
  void bouquet.offsetWidth; // reinicia la animación
  bouquet.classList.add('pulse');
});

/* ---------- Paisaje tranquilo ---------- */
const scene = document.getElementById('scene');
const SVGNS = 'http://www.w3.org/2000/svg';

function svgEl(name, attrs, parent) {
  const el = document.createElementNS(SVGNS, name);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.appendChild(el);
  return el;
}

// Pasto, florecitas y luciérnagas (se generan una sola vez)
(function buildField() {
  const back = document.getElementById('grassBack');
  const front = document.getElementById('grassFront');
  const motes = document.getElementById('motes');
  const greens = ['#4f7a4f', '#5f8d57', '#3f6b49', '#6f9a5d', '#2f5a46'];
  const flowerColors = ['#fbcfe8', '#fff', '#e9d5ff', '#fde68a', '#f9a8d4'];

  function blade(parent, x, y, h) {
    const sway = rand(-6, 6);
    const p = svgEl('path', {
      d: `M${x - 2} ${y} Q${x + sway / 2} ${y - h / 2} ${x + sway} ${y - h} Q${x + 1} ${y - h / 2} ${x + 2} ${y} Z`,
      fill: pick(greens),
      class: 'blade',
    }, parent);
    p.style.setProperty('--gt', rand(2.5, 4.5) + 's');
    p.style.setProperty('--gd', rand(0, 3) + 's');
  }

  function flower(parent, x, y, h) {
    const g = svgEl('g', { class: 'gflower' }, parent);
    g.style.setProperty('--gt', rand(3, 5) + 's');
    g.style.setProperty('--gd', rand(0, 3) + 's');
    svgEl('line', { x1: x, y1: y, x2: x, y2: y - h, stroke: '#4f7a4f', 'stroke-width': 1.4 }, g);
    const c = pick(flowerColors);
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2;
      svgEl('circle', { cx: x + Math.cos(ang) * 3, cy: y - h + Math.sin(ang) * 3, r: 2.4, fill: c }, g);
    }
    svgEl('circle', { cx: x, cy: y - h, r: 1.8, fill: '#f59e0b' }, g);
  }

  for (let i = 0; i < 160; i++) blade(back, rand(-120, 920), rand(398, 450), rand(14, 32));
  for (let i = 0; i < 30; i++) flower(back, rand(-120, 920), rand(405, 470), rand(18, 34));
  for (let i = 0; i < 190; i++) blade(front, rand(-120, 920), rand(440, 505), rand(22, 50));
  for (let i = 0; i < 20; i++) flower(front, rand(-120, 920), rand(450, 500), rand(26, 48));

  for (let i = 0; i < 22; i++) {
    const m = svgEl('circle', { cx: rand(-100, 900), cy: rand(340, 470), r: rand(1.2, 2.4), class: 'mote' }, motes);
    m.style.setProperty('--mt', rand(5, 10) + 's');
    m.style.setProperty('--md', rand(0, 8) + 's');
    m.style.setProperty('--mx', rand(-30, 30) + 'px');
  }

  // Pétalos de cerezo cayendo en el paisaje japonés
  const sakuraBox = document.getElementById('sakuraPetals');
  for (let i = 0; i < 46; i++) {
    const p = svgEl('ellipse', {
      cx: rand(-60, 860),
      cy: rand(170, 320),
      rx: rand(2.2, 3.8),
      ry: rand(1.3, 2.2),
      class: 'sakura-petal',
    }, sakuraBox);
    p.style.setProperty('--st', rand(7, 13) + 's');
    p.style.setProperty('--sd', rand(0, 10) + 's');
    p.style.setProperty('--sx', rand(-90, 40) + 'px');
  }

  // Olas y reflejos brillantes en el agua para el paisaje de mar y playa
  const wavesBox = document.getElementById('seaWaves');
  for (let i = 0; i < 38; i++) {
    const y = rand(336, 422);
    const depth = (y - 332) / 95;
    const len = rand(18, 52) * (0.55 + depth);
    const x = rand(-140, 940);
    const w = svgEl('line', {
      x1: x - len / 2,
      y1: y,
      x2: x + len / 2,
      y2: y,
      'stroke-width': (0.7 + depth * 1.1).toFixed(2),
      class: 'sea-wave',
    }, wavesBox);
    w.style.setProperty('--wt', rand(5, 9) + 's');
    w.style.setProperty('--wd', -rand(0, 8) + 's');
  }

  function buildWaterReflection(parentId, centerX, colors, maxHalfW) {
    const box = document.getElementById(parentId);
    for (let i = 0; i < 18; i++) {
      const t = i / 17; // 0 cerca del horizonte, 1 cerca de la orilla
      const y = 335 + t * 86;
      const halfW = (14 + Math.sin(t * Math.PI) * maxHalfW) * rand(0.72, 1.08);
      const offset = rand(-8, 8) * (0.4 + t);
      const r = svgEl('ellipse', {
        cx: centerX + offset,
        cy: y,
        rx: halfW.toFixed(1),
        ry: (1.0 + t * 1.7).toFixed(2),
        fill: colors[i % colors.length],
        class: 'water-ripple',
      }, box);
      r.style.setProperty('--rt', rand(2.4, 4.4) + 's');
      r.style.setProperty('--rd', -rand(0, 4) + 's');
    }
  }
  buildWaterReflection('ripplesSunset', 400, ['#fff6d6', '#ffd6a5', '#ff9ec4'], 46);
  buildWaterReflection('ripplesDawn', 285, ['#fffbe6', '#ffe3a3', '#ffc4b8'], 42);
  buildWaterReflection('ripplesDay', 430, ['#ffffff', '#fef9c3', '#e0f2fe'], 38);
  buildWaterReflection('ripplesNight', 555, ['#fffef2', '#e0e7ff', '#c7d2fe'], 32);

  // Pequeños destellos de estrellas reflejadas en el mar nocturno
  const nightBox = document.getElementById('ripplesNight');
  for (let i = 0; i < 16; i++) {
    const st = svgEl('circle', {
      cx: rand(140, 650),
      cy: rand(338, 412),
      r: rand(0.7, 1.3),
      class: 'nstar',
      opacity: '.45',
    }, nightBox);
    st.style.setProperty('--tt', rand(2.5, 5) + 's');
    st.style.setProperty('--td', rand(0, 4) + 's');
  }

  // Mariposas volando sobre el prado
  const bfBox = document.getElementById('butterflies');
  const bfPalettes = [
    ['#fbcfe8', '#ec4899'],
    ['#fde68a', '#f59e0b'],
    ['#e9d5ff', '#a855f7'],
    ['#fecdd3', '#fb7185'],
    ['#bae6fd', '#38bdf8'],
    ['#fed7aa', '#fb923c'],
  ];
  for (let i = 0; i < 11; i++) {
    const [frontC, backC] = bfPalettes[i % bfPalettes.length];
    const toRight = i % 3 !== 0;
    const dur = rand(18, 28);
    const fly = svgEl('g', { class: toRight ? 'bf-fly-r' : 'bf-fly-l' }, bfBox);
    fly.style.setProperty('--bt', dur + 's');
    fly.style.setProperty('--bd', -rand(0, dur) + 's');

    const bob = svgEl('g', { class: 'bf-bob' }, fly);
    bob.style.setProperty('--bb', rand(2.1, 3.6) + 's');
    bob.style.setProperty('--bbd', -rand(0, 3) + 's');

    const sc = rand(0.75, 1.18);
    const pose = svgEl('g', {
      transform: `translate(0 ${rand(215, 430)}) scale(${toRight ? sc : -sc} ${sc})`,
    }, bob);

    const flapSpeed = rand(0.36, 0.54) + 's';
    const wb = svgEl('g', { class: 'bf-wing-back', fill: backC, opacity: '.72' }, pose);
    wb.style.setProperty('--wf', flapSpeed);
    svgEl('path', { d: 'M0 0 C-3 -14 10 -15 8 -3 C7 0 3 0 0 0 Z' }, wb);
    svgEl('path', { d: 'M-1 0 C-11 -11 -12 -1 -5 1 C-2 1 -1 1 -1 0 Z' }, wb);

    svgEl('path', { d: 'M-4 1 L4 -1', stroke: '#3b1f2b', 'stroke-width': '1.3', 'stroke-linecap': 'round' }, pose);
    svgEl('path', { d: 'M4 -1 Q7 -5 9 -4 M4 -1 Q6 -6 7 -7', stroke: '#3b1f2b', 'stroke-width': '.7', fill: 'none', 'stroke-linecap': 'round' }, pose);

    const wf = svgEl('g', { class: 'bf-wing', fill: frontC }, pose);
    wf.style.setProperty('--wf', flapSpeed);
    svgEl('path', { d: 'M0 0 C-3 -15 11 -16 9 -3 C8 0 3 0 0 0 Z' }, wf);
    svgEl('path', { d: 'M-1 0 C-12 -12 -13 -1 -5 1 C-2 1 -1 1 -1 0 Z' }, wf);
    svgEl('circle', { cx: 4, cy: -8, r: 1.4, fill: '#fff', opacity: '.8' }, wf);
    svgEl('circle', { cx: -6, cy: -5, r: 1.0, fill: '#fff', opacity: '.75' }, wf);
  }
})();

/* ---------- Música tranquila (pad suave + notas, generada en el navegador) ---------- */
let sceneGain = null;
let sceneTimer = null;
let sceneStopTimer = null;

// Acordes: Do - La menor - Fa - Sol
const CALM_CHORDS = [
  [130.81, 261.63, 329.63, 392],
  [110, 220, 261.63, 329.63],
  [87.31, 174.61, 220, 261.63],
  [98, 196, 246.94, 293.66],
];
const CALM_CHORD_SECONDS = 8;

// Melodía del paisaje (la que se sigue oyendo aunque quites el teclado):
// una frase por acorde, cada nota = [frecuencia, segundo en que suena]
const CALM_MELODY = [
  [[659.25, .5], [783.99, 2], [880, 3.5], [783.99, 5], [659.25, 6.5]],
  [[659.25, .5], [880, 2], [1046.5, 3.5], [987.77, 5], [880, 6.5]],
  [[523.25, .5], [698.46, 2], [880, 3.5], [783.99, 5], [698.46, 6.5]],
  [[587.33, .5], [783.99, 2], [987.77, 3.5], [880, 5], [783.99, 6.5]],
];

function padNote(freq, t, dur) {
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  osc.detune.value = rand(-6, 6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 2.5);
  g.gain.linearRampToValueAtTime(0.05, t + dur);
  g.gain.linearRampToValueAtTime(0, t + dur + 3);
  osc.connect(g).connect(sceneGain);
  osc.start(t);
  osc.stop(t + dur + 3.1);
}

function calmStep(i) {
  const t = audioCtx.currentTime + 0.05;
  const idx = i % CALM_CHORDS.length;
  // Acordes suaves de fondo
  if (SCENE_KEYBOARD_SOUND) CALM_CHORDS[idx].forEach((f) => padNote(f, t, CALM_CHORD_SECONDS));
  // Campanadas de la música del paisaje
  if (SCENE_BELLS_SOUND) {
    CALM_MELODY[idx].forEach(([f, s]) => {
      bell(f, 0.05 + s, 3.8, SCENE_KEYBOARD_SOUND ? 0.05 : 0.09, 0.06, 0.04, sceneGain);
    });
  }
  sceneTimer = setTimeout(() => calmStep(i + 1), CALM_CHORD_SECONDS * 1000);
}

function startCalmMusic() {
  if (!audioCtx) return;
  clearTimeout(sceneStopTimer);
  clearTimeout(sceneTimer);
  melodyPaused = true;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  sceneGain = audioCtx.createGain();
  sceneGain.gain.setValueAtTime(0, audioCtx.currentTime);
  sceneGain.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 3);
  sceneGain.connect(audioCtx.destination);
  calmStep(0);
}

function stopCalmMusic() {
  clearTimeout(sceneTimer);
  melodyPaused = false;
  if (!sceneGain) return;
  const g = sceneGain;
  sceneGain = null;
  g.gain.cancelScheduledValues(audioCtx.currentTime);
  g.gain.setValueAtTime(g.gain.value, audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
  sceneStopTimer = setTimeout(() => g.disconnect(), 1800);
}

/* ---------- Constelaciones ---------- */
// Cada punto es [x, y] de 0 a 100 dentro del recuadro del cielo
// (x: 0 = izquierda, 100 = derecha / y: 0 = arriba, 100 = abajo).
// Opcional: un tercer número para el tamaño de la estrella, ej. [50, 20, 3.5].
// "lines" une las estrellas por su número (la primera es la 0).
const CONSTELLATIONS = {
  corazon: {
    stars: [[50, 30], [35, 12], [16, 20], [10, 42], [28, 66], [50, 92], [72, 66], [90, 42], [84, 20], [65, 12]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]],
  },
  orion: {
    stars: [[30, 18, 3.4], [68, 15], [42, 52], [50, 50], [58, 48], [32, 88], [72, 85, 3.4]],
    lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
  },
  osa_mayor: {
    stars: [[6, 22], [20, 30], [34, 40], [48, 48], [50, 70], [78, 66], [80, 44]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  casiopea: {
    stars: [[8, 30], [28, 70], [50, 40], [72, 72], [92, 28]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  cruz_del_sur: {
    stars: [[50, 5], [50, 92], [20, 45], [80, 55], [66, 72, 1.6]],
    lines: [[0, 1], [2, 3]],
  },
};

function drawConstellation() {
  const box = { x: 200, y: 45, w: 290, h: 185 }; // zona del cielo donde se dibuja
  const data = CONSTELLATION === 'personalizada' ? CUSTOM_CONSTELLATION : CONSTELLATIONS[CONSTELLATION];
  const bg = document.getElementById('bgStars');
  const cons = document.getElementById('constellation');

  // Estrellitas de fondo
  for (let i = 0; i < 70; i++) {
    const s = svgEl('circle', { cx: rand(-100, 900), cy: rand(0, 250), r: rand(.6, 1.6), class: 'nstar' }, bg);
    s.style.setProperty('--tt', rand(2, 5) + 's');
    s.style.setProperty('--td', rand(0, 4) + 's');
  }
  if (!data) return;

  const pt = ([px, py]) => [box.x + (px / 100) * box.w, box.y + (py / 100) * box.h];
  if (SHOW_CONSTELLATION_LINES) {
    data.lines.forEach(([a, b]) => {
      if (!data.stars[a] || !data.stars[b]) return;
      const [x1, y1] = pt(data.stars[a]);
      const [x2, y2] = pt(data.stars[b]);
      svgEl('path', { d: `M${x1} ${y1} L${x2} ${y2}`, pathLength: 1, class: 'cline' }, cons);
    });
  }
  data.stars.forEach((st) => {
    const [x, y] = pt(st);
    const c = svgEl('circle', { cx: x, cy: y, r: st[2] ?? 2.4, class: 'cstar' }, cons);
    c.style.setProperty('--td', rand(0, 3) + 's');
  });
}
drawConstellation();

/* ---------- Paisaje elegido, criaturas voladoras y persona ---------- */
scene.classList.toggle('cerezo', SCENE_STYLE === 'cerezo');
scene.classList.toggle('playa', SCENE_STYLE === 'playa');
const scenePerson = document.querySelector('.person');
if (scenePerson) scenePerson.style.display = SHOW_SCENE_PERSON ? '' : 'none';
const sceneBirds = document.querySelector('.birds');
const sceneButterflies = document.getElementById('butterflies');
if (sceneBirds) sceneBirds.style.display = (SCENE_FLYERS === 'aves' || SCENE_FLYERS === 'ambas') ? '' : 'none';
if (sceneButterflies) sceneButterflies.style.display = (SCENE_FLYERS === 'mariposas' || SCENE_FLYERS === 'ambas') ? '' : 'none';

/* ---------- Ajustar el paisaje a cualquier pantalla ---------- */
const sceneSvg = document.getElementById('sceneSvg');
function fitScene() {
  const aspect = window.innerWidth / window.innerHeight;
  const w = Math.min(1000, Math.max(420, aspect * 500));
  sceneSvg.setAttribute('viewBox', `${400 - w / 2} 0 ${w} 500`);
}
fitScene();
window.addEventListener('resize', fitScene);

/* ---------- Atardecer / noche / amanecer / día (bucle u hora real) ---------- */
let skyTimer = null;
let currentSkyPhase = null;
const CYCLE_PHASES = ['atardecer', 'anochecer', 'amanecer'];

function applySkyPhase(phase, instant = false) {
  currentSkyPhase = phase;
  if (instant) scene.classList.add('no-trans');
  scene.classList.toggle('night', phase === 'anochecer');
  scene.classList.toggle('dawn', phase === 'amanecer');
  scene.classList.toggle('day', phase === 'dia');
  if (instant) {
    void scene.offsetWidth;
    scene.classList.remove('no-trans');
  }
}

function getRealTimePhase() {
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  const { amanecer, dia, atardecer, anochecer } = REAL_TIME_HOURS;
  if (h >= anochecer || h < amanecer) return 'anochecer';
  if (h >= atardecer) return 'atardecer';
  if (h >= dia) return 'dia';
  return 'amanecer';
}

function watchRealTime() {
  skyTimer = setTimeout(() => {
    const nextPhase = getRealTimePhase();
    if (nextPhase !== currentSkyPhase) applySkyPhase(nextPhase, false);
    watchRealTime();
  }, 30000);
}

function scheduleNextPhase(index) {
  const next = (index + 1) % CYCLE_PHASES.length;
  skyTimer = setTimeout(() => {
    applySkyPhase(CYCLE_PHASES[next]);
    skyTimer = setTimeout(() => scheduleNextPhase(next), PHASE_TRANSITION_SECONDS * 1000);
  }, PHASE_HOLD_SECONDS * 1000);
}

function startSkyCycle() {
  clearTimeout(skyTimer);
  scene.style.setProperty('--night-t', PHASE_TRANSITION_SECONDS + 's');

  if (SKY_MODE === 'hora_real') {
    applySkyPhase(getRealTimePhase(), true);
    watchRealTime();
    return;
  }
  if (SKY_MODE === 'anochecer' || SKY_MODE === 'amanecer' || SKY_MODE === 'atardecer' || SKY_MODE === 'dia') {
    applySkyPhase(SKY_MODE, true);
    return;
  }
  applySkyPhase('atardecer', true);
  if (SKY_MODE === 'atardecer_a_noche') {
    skyTimer = setTimeout(() => applySkyPhase('anochecer'), PHASE_HOLD_SECONDS * 1000);
    return;
  }
  // 'bucle': atardecer → anochecer → amanecer → atardecer...
  scheduleNextPhase(0);
}

document.getElementById('helpBtn').addEventListener('click', () => {
  if (NOTIFY_HELP) notify('🫂 ¡Tocaron "Toca aquí si lo necesitas"!');
  fitScene();
  startSkyCycle();
  scene.classList.add('open');
  scene.setAttribute('aria-hidden', 'false');
  startCalmMusic();
});

document.getElementById('sceneClose').addEventListener('click', () => {
  scene.classList.remove('open');
  scene.setAttribute('aria-hidden', 'true');
  clearTimeout(skyTimer);
  stopCalmMusic();
});

/* ---------- Nota secreta ---------- */
const noteModal = document.getElementById('noteModal');
document.getElementById('noteBtn').addEventListener('click', () => {
  notify('💌 ¡Están leyendo la nota!');
  noteModal.classList.add('open');
  playSparkleSound();
});
document.getElementById('noteClose').addEventListener('click', () => noteModal.classList.remove('open'));
noteModal.addEventListener('click', (e) => {
  if (e.target === noteModal) noteModal.classList.remove('open');
});
