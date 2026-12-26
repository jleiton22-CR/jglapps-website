(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const t_ = window.i18n.t;

  /* Menú móvil */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  const setMenu = open => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Submenús (Apps, Otros servicios) */
  const subs = $$('.has-sub').map(li => ({ li, btn: $('.sub-btn', li) }));
  const setSub = (x, open) => { x.btn.setAttribute('aria-expanded', open); x.li.classList.toggle('open', open); };
  const closeSubs = except => subs.forEach(x => { if (x !== except) setSub(x, false); });
  subs.forEach(x => {
    x.btn.addEventListener('click', () => { const open = x.btn.getAttribute('aria-expanded') !== 'true'; closeSubs(x); setSub(x, open); });
    x.li.addEventListener('click', e => { if (e.target.closest('.dd a')) setSub(x, false); });
    x.li.addEventListener('focusout', e => { if (!x.li.contains(e.relatedTarget)) setSub(x, false); });
  });
  document.addEventListener('click', e => subs.forEach(x => { if (!x.li.contains(e.target)) setSub(x, false); }));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = subs.find(x => x.btn.getAttribute('aria-expanded') === 'true');
    if (o) { o.btn.focus(); closeSubs(); }
  });

  /* Modo claro / oscuro: sigue al sistema hasta que la persona elige */
  const themeBtn = $('.theme-btn'), systemDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  const paintTheme = () => {
    themeBtn.classList.toggle('is-dark', isDark());
    themeBtn.setAttribute('aria-label', t_(isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'));
    $$('img[data-dark]').forEach(img => img.setAttribute('src', isDark() ? img.dataset.dark : img.dataset.light));
    showShot(current, false);
  };
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    // Elegir el tema del sistema borra la preferencia guardada: la página vuelve a seguir al sistema
    const followsSystem = next === (systemDark.matches ? 'dark' : 'light');
    if (followsSystem) delete root.dataset.theme; else root.dataset.theme = next;
    try { followsSystem ? localStorage.removeItem('jgl-theme') : localStorage.setItem('jgl-theme', next); } catch (e) {}
    paintTheme();
  });
  systemDark.addEventListener('change', () => paintTheme());

  /* Idioma */
  const langBtns = $$('.lang [data-lang]');
  const paintLang = () => langBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === window.i18n.lang));
  langBtns.forEach(b => b.addEventListener('click', () => window.i18n.choose(b.dataset.lang)));
  $('.prefs').hidden = false;

  /* Galería de jplus2 */
  const gallery = $('[data-gallery]'), tabs = $$('[role=tab]', gallery), shot = $('#shot-jplus2'),
        caption = $('#cap-jplus2'), panel = $('#shot-panel'), playBtn = $('.play', gallery);
  const DURATION = 6000;
  let current = 0, elapsed = 0, playing = !calm.matches, visible = false, holding = false, ticket = 0;
  function showShot(i, animate = true) {
    current = (i + tabs.length) % tabs.length;
    const tab = tabs[current], mine = ++ticket;
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; t.style.removeProperty('--p'); });
    panel.setAttribute('aria-labelledby', tab.id);
    caption.textContent = tab.dataset.caption;
    const next = new Image();
    next.src = `assets/img/g-${tab.dataset.img}-${isDark() ? 'dark' : 'light'}.webp`;
    if (animate) shot.classList.add('swap');
    const swap = () => { if (mine !== ticket) return; shot.src = next.src; shot.alt = tab.dataset.alt; shot.classList.remove('swap'); };
    Promise.all([next.decode().catch(() => {}), new Promise(r => setTimeout(r, animate ? 220 : 0))]).then(swap);
  }
  const setPlaying = on => {
    playing = on; playBtn.classList.toggle('paused', !on);
    playBtn.setAttribute('aria-label', t_(on ? 'Pausar el recorrido' : 'Reproducir el recorrido'));
  };
  const select = i => { elapsed = 0; showShot(i); const s = $('.seg', gallery), t = tabs[current]; s.scrollTo({ left: t.offsetLeft - (s.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' }); };
  $('.seg-wrap', gallery).hidden = false;
  tabs.forEach((t, i) => t.addEventListener('click', () => { setPlaying(false); select(i); }));
  $('.seg', gallery).addEventListener('keydown', e => {
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); setPlaying(false); select(to); tabs[current].focus();
  });
  playBtn.addEventListener('click', () => setPlaying(!playing));
  panel.addEventListener('pointerenter', () => holding = true);
  panel.addEventListener('pointerleave', () => holding = false);
  setPlaying(playing);
  setInterval(() => {
    if (!playing || !visible || holding || document.hidden) return;
    elapsed += 100;
    tabs[current].style.setProperty('--p', Math.min(elapsed / DURATION, 1));
    if (elapsed >= DURATION) select(current + 1);
  }, 100);

  /* Demostraciones con capturas: cada una maneja solo sus botones y sus imágenes */
  $$('.demo').forEach(demo => {
    const steps = $$('.steps button', demo), screens = $$('.device img', demo);
    steps.forEach((b, i) => b.addEventListener('click', () => {
      steps.forEach(x => x.setAttribute('aria-pressed', x === b));
      screens.forEach((img, n) => { img.classList.toggle('on', n === i); img.toggleAttribute('aria-hidden', n !== i); });
    }));
  });

  /* Buscador y filtros */
  const finder = $('.finder'), input = $('input[type=search]', finder), onlyNow = $('#only-now'),
        filterBtns = $$('[data-filter]', finder), items = $$('.list > li'), empty = $('.empty'), count = $('.count');
  const plain = t => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  // Se recalcula al cambiar de idioma, para buscar con las palabras que se ven
  const index = () => new Map(items.map(li => [li, plain(`${li.textContent} ${li.dataset.keys}`)]));
  let haystack = index();
  let device = 'all';
  const apply = () => {
    const words = plain(input.value).split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach(li => {
      // Dentro de cada app se muestran solo las versiones que cumplen los filtros
      let matches = 0;
      $$('.versions li', li).forEach(v => {
        v.hidden = !((device === 'all' || v.dataset.os.split(' ').some(os => device === 'apple' ? os !== 'windows' : os === device)) && (!onlyNow.checked || v.dataset.now === '1'));
        if (!v.hidden) matches++;
      });
      const ok = matches > 0 && words.every(w => haystack.get(li).includes(w));
      const was = li.hidden;
      li.hidden = !ok;
      li.classList.toggle('pop', ok && was);
      if (ok) n++;
    });
    empty.hidden = n > 0;
    count.textContent = n === 1 ? '1 app' : `${n} apps`;
  };
  const setDevice = f => { device = f; filterBtns.forEach(x => x.setAttribute('aria-pressed', x.dataset.filter === f)); apply(); };
  finder.hidden = false;
  filterBtns.forEach(b => b.addEventListener('click', () => setDevice(b.dataset.filter)));
  input.addEventListener('input', apply);
  onlyNow.addEventListener('change', apply);
  $('button', empty).addEventListener('click', () => { input.value = ''; onlyNow.checked = false; setDevice('all'); input.focus(); });

  /* Al desplazarse: progreso, sección activa, volver arriba y crecimiento de la ventana */
  const bar = $('.progress'), top_ = $('.to-top'), links = $$('#menu a[href^="#"]'),
        sections = links.map(a => $(a.hash)), win = $('.window');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    top_.classList.toggle('show', scrollY > innerHeight);
    const atEnd = scrollY >= max - 2;
    let active = -1;
    // El orden del menú no es el de la página: gana la sección más cercana por encima de la línea
    let best = -Infinity;
    sections.forEach((s, i) => { const t = s.getBoundingClientRect().top; if (t <= innerHeight * .4 && t > best) { best = t; active = i; } });
    if (atEnd) active = sections.length - 1;
    // El mosaico y el buscador no están en el menú: ahí no se marca ninguna sección
    if ($$('.grid, #apps').some(el => { const r = el.getBoundingClientRect(); return r.top <= innerHeight * .4 && r.bottom > innerHeight * .4; })) active = -1;
    links.forEach((a, i) => i === active ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const t = Math.min(Math.max((innerHeight - win.parentElement.getBoundingClientRect().top) / (innerHeight * .8), 0), 1);
    win.style.setProperty('--grow', (.9 + .1 * t).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  /* Aparición suave y reproducción solo cuando la galería está a la vista */
  const reveals = $$('.reveal, .points');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { threshold: .08 });
    reveals.forEach(el => io.observe(el));
    new IntersectionObserver(([x]) => visible = x.isIntersecting, { threshold: .35 }).observe(panel);
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* Contador de lenguajes */
  const giant = $('.giant');
  if (giant && !calm.matches && 'IntersectionObserver' in window) {
    const node = giant.firstChild;
    const once = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      once.disconnect();
      const start = performance.now();
      const step = now => { const k = Math.min((now - start) / 1200, 1); node.textContent = Math.round(95 * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      setTimeout(() => node.textContent = 95, 1500); // por si el navegador pausa la animación
    }, { threshold: .5 });
    once.observe(giant);
  }

  window.i18n.onChange(() => {
    paintLang();
    paintTheme();
    setPlaying(playing);
    haystack = index();
    // Un texto escrito en el otro idioma ya no coincidiría
    input.value = '';
    apply();
    queue();
  });

  paintLang();
  paintTheme();
  onScroll();
})();


/* Dock de macOS: el ícono bajo el ratón (o el dedo al deslizar) crece hasta 1.5x, los vecinos un poco menos y la fila se abre para no solaparse */
(function () {
  var dock = document.querySelector('.dock');
  if (!dock) return;
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var items = Array.prototype.slice.call(dock.querySelectorAll('li'));
  var MAX = 1.5, SIGMA = 0.85; // MAX = escala del ícono bajo el ratón; SIGMA = alcance en "íconos" vecinos
  function reset() {
    dock.classList.remove('mag');
    items.forEach(function (li) { li.style.transform = ''; li.firstElementChild.querySelector('img').style.transform = ''; });
  }
  dock.addEventListener('pointermove', function (e) {
    if (items[items.length - 1].offsetTop !== items[0].offsetTop) return; // en dos filas (teléfono) no se amplía
    var max = e.pointerType === 'touch' ? 1.3 : MAX; // en el celular un poco menos, para que quepa en la pantalla
    var rects = items.map(function (li) { return li.getBoundingClientRect(); });
    var img = items[0].querySelector('img').getBoundingClientRect().width;
    var step = rects.length > 1 ? rects[1].left - rects[0].left : rects[0].width;
    var scales = rects.map(function (r) {
      var d = (e.clientX - (r.left + r.width / 2)) / step;
      return 1 + (max - 1) * Math.exp(-(d * d) / (2 * SIGMA * SIGMA * 0.5));
    });
    var extra = scales.map(function (s) { return (s - 1) * img; });
    var total = extra.reduce(function (a, b) { return a + b; }, 0), acc = 0;
    dock.classList.add('mag');
    items.forEach(function (li, i) {
      var shift = acc + extra[i] / 2 - total / 2; // cada ícono se mueve lo que ocupan los anteriores, y la fila queda centrada
      acc += extra[i];
      li.style.transform = 'translateX(' + shift.toFixed(1) + 'px)';
      li.querySelector('img').style.transform = 'scale(' + scales[i].toFixed(3) + ')';
    });
  });
  dock.addEventListener('pointerleave', reset);
  dock.addEventListener('pointercancel', reset);
  dock.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') setTimeout(reset, 180); });
  // Al deslizar el dedo no se abre ninguna app: solo un toque quieto sigue el enlace
  var startX = null, moved = false;
  dock.addEventListener('pointerdown', function (e) { startX = e.clientX; moved = false; });
  dock.addEventListener('pointermove', function (e) { if (startX !== null && Math.abs(e.clientX - startX) > 10) moved = true; });
  dock.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
})();
