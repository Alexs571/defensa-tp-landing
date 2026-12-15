// Interacciones de la landing de la defensa.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Barra de progreso de lectura y sección activa
const bar = $('#progress');
const links = $$('.bar nav a');
const onScroll = () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
};
addEventListener('scroll', onScroll, { passive: true });
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  links.forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
links.forEach((a) => { const t = $(a.hash); if (t) io.observe(t); });

// Hero: registrar una serie en 3 toques
let taps = 0, set = 1;
$$('.tap').forEach((b) => b.addEventListener('click', () => {
  const n = +b.dataset.tap;
  if (n === 1) $('#reps').textContent = +$('#reps').textContent === 8 ? 10 : 8;
  if (n === 2) $('#kg').textContent = +$('#kg').textContent + 2.5;
  taps = Math.min(taps + 1, 3);
  b.classList.add('done');
  if (n === 3) {
    setTimeout(() => {
      set = set % 4 + 1; taps = 0;
      $('#setNo').textContent = set;
      $$('.tap').forEach((x) => x.classList.remove('done'));
      $('#tapCount').textContent = 0;
    }, 700);
  }
  $('#tapCount').textContent = taps;
}));

// Antes / después
const ba = $('#ba');
$$('.switch button').forEach((b) => b.addEventListener('click', () => {
  $$('.switch button').forEach((x) => x.setAttribute('aria-selected', x === b));
  ba.dataset.state = b.dataset.view;
}));

// Roles
const roleTexts = {
  coach: 'Da de alta a sus atletas, arma y asigna rutinas, revisa sesiones, deja notas y recibe alertas. Solo ve a sus propios atletas.',
  athlete: 'Ve su rutina, registra entrenamientos en vivo, comidas, peso, medidas y fotos. Solo ve sus propios datos.',
};
const setRole = (r) => {
  $$('.roles button').forEach((x) => x.setAttribute('aria-selected', x.dataset.role === r));
  $('#roleText').textContent = roleTexts[r];
};
$$('.roles button').forEach((b) => b.addEventListener('click', () => setRole(b.dataset.role)));
setRole('coach');

// Pipeline de trabajo
const pipe = [
  'Cada historia de usuario (US-XX) es un issue de GitHub con su historia y sus criterios de aceptación.',
  'Una rama por issue, creada desde main actualizado. Nadie trabaja directo sobre main.',
  'Conventional Commits en español (feat:, fix:, test:…), validados por commitlint con husky.',
  'Pull request hacia main con revisión del compañero.',
  'GitHub Actions corre tests, e2e y build en ambos repos. Sin CI verde no se mergea.',
  'Merge con squash: cada historia queda como un único commit limpio en main.',
];
const pipeBtns = $$('#pipeline button');
const showPipe = (i) => {
  pipeBtns.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('#pipeExplain').textContent = pipe[i];
};
pipeBtns.forEach((b) => b.addEventListener('click', () => showPipe(+b.dataset.i)));
showPipe(0);

// Arquitectura
const nodes = {
  front: ['Frontend SPA', ['React 19 + TypeScript + Vite', 'TanStack Query para el estado del servidor', 'axios como cliente REST', 'Mobile-first y accesible']],
  back: ['API REST /api', ['Spring Boot 4 sobre Java 17', 'Spring Security con JWT', 'JPA para la persistencia', 'Swagger documenta los endpoints']],
  db: ['PostgreSQL 16', ['34 tablas', 'Flyway aplica 20 migraciones versionadas', 'Hibernate solo valida la estructura']],
  storage: ['Supabase Storage', ['Guarda las fotos de progreso', 'Bucket privado', 'Se accede con URL firmada que genera el backend']],
  smtp: ['SMTP', ['Envía los correos de recuperación de contraseña', 'En desarrollo se usa Mailpit']],
};
const nodeBtns = $$('.node');
const showNode = (k) => {
  nodeBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.node === k));
  const [t, items] = nodes[k];
  $('#archDetail').innerHTML = `<h4>${t}</h4><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
};
nodeBtns.forEach((b) => b.addEventListener('click', () => showNode(b.dataset.node)));
showNode('back');

// Capas: seguir un pedido
$('#traceBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget; btn.disabled = true;
  const ls = $$('#layers li');
  ls.forEach((l, i) => setTimeout(() => {
    ls.forEach((x) => x.classList.remove('lit'));
    l.classList.add('lit');
    if (i === ls.length - 1) setTimeout(() => { l.classList.remove('lit'); btn.disabled = false; }, 900);
  }, i * 650));
});

// Autenticación paso a paso
let step = 0;
const steps = $$('#authSteps li');
const renderAuth = () => {
  steps.forEach((s, i) => { s.classList.toggle('now', i === step); s.classList.toggle('past', i < step); });
  $('#authPrev').disabled = step === 0;
  $('#authNext').textContent = step === steps.length - 1 ? 'Volver a empezar' : 'Siguiente paso';
};
$('#authNext').addEventListener('click', () => { step = step === steps.length - 1 ? 0 : step + 1; renderAuth(); });
$('#authPrev').addEventListener('click', () => { step = Math.max(0, step - 1); renderAuth(); });
renderAuth();

// Simulador de autorización
const sim = $('#sim');
const runSim = () => {
  const f = new FormData(sim);
  const roleOk = f.get('role') === f.get('ep');
  const own = f.get('own') === 'yes';
  const g1 = $('#g1'), g2 = $('#g2'), g3 = $('#g3');
  g1.className = roleOk ? 'pass' : 'fail';
  g2.className = !roleOk ? 'skip' : own ? 'pass' : 'fail';
  const ok = roleOk && own;
  g3.className = 'result' + (ok ? '' : ' deny');
  $('#status').textContent = ok ? '200 OK' : '403 Forbidden';
  $('#statusWhy').textContent = ok
    ? 'Rol permitido y el atleta le pertenece.'
    : !roleOk ? 'El rol no puede usar este endpoint: se corta en el nivel 1.'
    : 'El rol es correcto, pero el atleta no es suyo: se corta en el nivel 2.';
};
sim.addEventListener('change', runSim);
runSim();
