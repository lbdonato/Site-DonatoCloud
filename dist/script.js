const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');}));
document.querySelectorAll('[data-wa]').forEach(link => { link.href = 'https://wa.me/5528999617266?text=' + encodeURIComponent('Olá! Gostaria de conhecer as soluções de servidores da Donato Cloud para minha empresa.'); link.target='_blank'; link.rel='noopener noreferrer'; });
document.getElementById('year').textContent = new Date().getFullYear();

/* ===================== Motion ===================== */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* Setas: troca diagonal no hover (a seta sai e outra entra) */
  const wrapArrow = (span, glyph) => {
    span.classList.add('arw');
    if (glyph === '↓') span.classList.add('arw-down');
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<i>' + glyph + '</i>';
  };
  document.querySelectorAll('a').forEach(a => {
    a.querySelectorAll(':scope > span').forEach(s => {
      const t = s.textContent.trim();
      if (!s.children.length && (t === '↗' || t === '↓')) wrapArrow(s, t);
    });
    const last = a.lastChild;
    if (last && last.nodeType === 3 && /\s↗\s*$/.test(last.nodeValue) && !getComputedStyle(a).display.includes('flex')) {
      last.nodeValue = last.nodeValue.replace(/\s*↗\s*$/, ' ');
      const s = document.createElement('span');
      a.appendChild(s);
      wrapArrow(s, '↗');
    }
  });

  /* Títulos h2: cada linha (separada por <br>) ganha uma máscara */
  const splitLines = el => {
    const parts = [[]];
    [...el.childNodes].forEach(n => (n.nodeName === 'BR' ? parts.push([]) : parts[parts.length - 1].push(n)));
    el.textContent = '';
    parts.forEach((nodes, i) => {
      if (i) el.append(' ', document.createElement('br'));
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'ln';
      outer.style.setProperty('--i', i);
      nodes.forEach(n => { if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s+|\s+$/g, ''); inner.append(n); });
      outer.append(inner);
      el.append(outer);
    });
  };

  const groups = [
    ['.section-heading .eyebrow, .business-grid > div:last-child > .eyebrow, .faq-grid > div:first-child > .eyebrow, .contact .eyebrow', 'rv-fade'],
    ['.section .section-heading h2, .business h2, .faq h2, .contact h2', 'rv-lines'],
    ['.section-heading > p, .section-heading > a, .business-grid > div:last-child > p, .benefit, .business-grid > div:last-child > a, .faq-grid > div:first-child > p, .faq-grid > div:first-child > a, .faq details, .contact p, .contact .button, .contact-options', 'rv-sm'],
    ['.solution, .pillars article, .steps article', 'rv-card'],
    ['.work-visual', 'rv-scene'],
  ];
  const targets = [];
  groups.forEach(([sel, cls]) => document.querySelectorAll(sel).forEach(el => {
    if (cls === 'rv-lines') splitLines(el);
    el.classList.add('rv', cls);
    targets.push(el);
  }));

  /* Itens que entram juntos são escalonados por ordem de leitura, com intervalos decrescentes */
  const GAPS = [0, 90, 170, 240, 300, 350, 390, 420, 445];
  const byDocOrder = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      const hits = entries
        .filter(e => e.isIntersecting || e.boundingClientRect.bottom < 0)
        .map(e => e.target)
        .sort(byDocOrder);
      hits.forEach((el, i) => {
        el.style.setProperty('--d', GAPS[Math.min(i, GAPS.length - 1)] + 'ms');
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(el => io.observe(el));

    /* Loops ambientes pausam quando saem da tela */
    const ambient = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)));
    document.querySelectorAll('.hero, .work-visual, .contact').forEach(el => ambient.observe(el));
  } else {
    targets.forEach(el => el.classList.add('in'));
  }

  /* Parallax sutil da cena do hero seguindo o cursor (com amortecimento) */
  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.cloud-scene');
  if (hero && scene) {
    const layers = [['.orb', 8], ['.orbit-one', 14], ['.orbit-two', 11], ['.server-stack', 18], ['.card-erp', 30], ['.card-backup', 26]]
      .map(([s, depth]) => [scene.querySelector(s), depth])
      .filter(([el]) => el);
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last = 0, enabled = false, ready = false;
    const tick = t => {
      const dt = Math.min(64, last ? t - last : 16.67);
      last = t;
      const k = 1 - Math.pow(1 - 0.075, dt / 16.67);
      x += (tx - x) * k;
      y += (ty - y) * k;
      layers.forEach(([el, depth]) => { el.style.translate = (x * depth).toFixed(2) + 'px ' + (y * depth).toFixed(2) + 'px'; });
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) raf = requestAnimationFrame(tick);
      else { raf = 0; last = 0; }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const clamp = v => Math.max(-1, Math.min(1, v));
    hero.addEventListener('pointermove', e => {
      if (!enabled) return;
      const r = scene.getBoundingClientRect();
      tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 240));
      ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 240));
      kick();
    });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
    const update = () => {
      enabled = ready && finePointer.matches && !reduce.matches;
      if (!enabled) { tx = ty = 0; kick(); }
    };
    /* Só começa depois da entrada do hero, para não brigar com ela */
    setTimeout(() => { ready = true; update(); }, 1700);
    reduce.addEventListener('change', update);
    finePointer.addEventListener('change', update);
  }
})();

/* Header fixo: estado "rolado" */
(() => {
  const header = document.querySelector('header');
  if (!header) return;
  let ticking = false;
  const sync = () => { header.classList.toggle('is-scrolled', scrollY > 8); ticking = false; };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
  sync();
})();
