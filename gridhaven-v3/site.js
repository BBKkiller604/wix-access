(() => {
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu */
  const btn = $('menuBtn'), menu = $('menu'), main = document.querySelector('main'), foot = document.querySelector('footer');
  const setMenu = open => {
    menu.hidden = !open; main.inert = foot.inert = open;
    btn.setAttribute('aria-expanded', open); btn.firstChild.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); } });

  /* Headline types the kinds of place we wire */
  const typed = $('typed'), words = ['your home.', 'your shop.', 'your build.', 'your EV.'];
  if (!reduce) {
    let w = 0, n = words[0].length, dir = -1;
    const tick = () => {
      if (document.hidden) return setTimeout(tick, 500);
      n += dir;
      typed.textContent = words[w].slice(0, n);
      if (n <= 5 && dir < 0) { w = (w + 1) % words.length; dir = 1; }
      setTimeout(tick, dir > 0 && n >= words[w].length ? (dir = -1, 2600) : dir > 0 ? 90 : 45);
    };
    setTimeout(tick, 2600);
  }

  /* Scroll-linked bits */
  const run = $('run'), steps = [...run.querySelectorAll('li')], head = document.querySelector('header');
  let queued = false;
  const draw = () => {
    queued = false;
    const h = innerHeight, r = run.getBoundingClientRect();
    $('wire').style.transform = 'scaleY(' + scrollY / (document.documentElement.scrollHeight - h) + ')';
    head.classList.toggle('solid', $('promise').getBoundingClientRect().top < 90);
    const p = reduce ? 1 : Math.min(1, Math.max(0, (h * .8 - r.top) / (h * .55)));
    run.style.setProperty('--p', p);
    steps.forEach((s, i) => s.classList.toggle('on', innerWidth > 900 ? p > i / 4 + .06 : reduce || s.getBoundingClientRect().top < h * .75));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();

  /* Touch screens: photos gain colour as they pass the middle */
  if (matchMedia('(hover: none)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    document.querySelectorAll('.shots figure').forEach(f => io.observe(f));
  }

  /* Service-area grid: rough geography, name / lon / lat / label side */
  const C = [['West Vancouver', -123.2, 49.335, 'u'], ['North Vancouver', -123.03, 49.325, 'u'], ['Vancouver', -123.12, 49.258, 'l'], ['Burnaby', -122.98, 49.25, 'd'], ['Richmond', -123.13, 49.165, 'l'], ['Delta', -123.03, 49.085, 'l'], ['New Westminster', -122.905, 49.2, 'd'], ['Port Moody', -122.88, 49.29, 'u'], ['Coquitlam', -122.79, 49.297, 'r'], ['Port Coquitlam', -122.755, 49.25, 'r'], ['Surrey', -122.81, 49.125, 'r'], ['White Rock', -122.8, 49.02, 'r'], ['Pitt Meadows', -122.68, 49.21, 'd'], ['Maple Ridge', -122.55, 49.22, 'r'], ['Langley', -122.62, 49.09, 'r'], ['Abbotsford', -122.3, 49.05, 'd'], ['Mission', -122.305, 49.14, 'u'], ['Chilliwack', -121.98, 49.16, 'u']];
  const E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [4, 5], [4, 6], [3, 6], [3, 7], [7, 8], [8, 9], [6, 9], [6, 10], [5, 10], [5, 11], [10, 11], [9, 12], [10, 12], [12, 13], [10, 14], [11, 14], [13, 14], [13, 16], [14, 15], [15, 16], [16, 17], [15, 17], [1, 7]];
  const P = C.map(([n, x, y, s]) => [(x + 123.25) * 965 + 40, (49.36 - y) * 1680 + 30, n, s]);
  const ln = c => E.map(([a, b], i) => `<line ${c ? `class="f" style="animation-delay:${-(i * 1.7 % 5)}s"` : ''} x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
  const at = { u: [0, -20, 'middle'], d: [0, 36, 'middle'], l: [-18, 7, 'end'], r: [18, 7, 'start'] };
  $('map').innerHTML = ln(0) + ln(1) + P.map(([x, y, n, s]) => `<g><circle cx="${x}" cy="${y}" r="9"/><text x="${x + at[s][0]}" y="${y + at[s][1]}" text-anchor="${at[s][2]}">${n}</text></g>`).join('');

  /* Background video */
  const bv = $('bandVid'), bb = $('bandBtn');
  const label = () => { bb.textContent = bv.paused ? 'Play video' : 'Pause video'; };
  const play = () => { const p = bv.play(); if (p) p.catch(label); };
  bv.addEventListener('play', label); bv.addEventListener('pause', label);
  if (reduce) { bv.autoplay = false; bv.pause(); } else play();
  label();
  bb.addEventListener('click', () => (bv.paused ? play() : bv.pause()));

  /* "Ask about" links choose the type of work */
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => { $('woService').value = a.dataset.service; }));

  /* Quote request opens the visitor's own text or email app */
  const form = $('woForm'), msg = $('woErr');
  form.addEventListener('input', e => { e.target.closest('label').classList.remove('bad'); msg.textContent = ''; msg.className = 'wide'; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements, val = n => f[n].value.trim();
    const missing = ['name', 'phone'].filter(n => !val(n));
    ['name', 'phone'].forEach(n => { const bad = missing.includes(n); f[n].closest('label').classList.toggle('bad', bad); f[n].setAttribute('aria-invalid', bad); });
    if (missing.length) {
      msg.className = 'wide';
      msg.textContent = 'Add your ' + missing.join(' and ') + ' so we can get back to you.';
      f[missing[0]].focus();
      return;
    }
    const email = e.submitter && e.submitter.dataset.via === 'email';
    const body = encodeURIComponent(['Free quote request', 'Name: ' + val('name'), 'Phone: ' + val('phone'), 'Work: ' + val('service'),
      val('where') && 'Location: ' + val('where'), val('details')].filter(Boolean).join('\n'));
    msg.className = 'wide ok';
    msg.textContent = email ? 'Opening your email app. If nothing opens, write to gridhavenetc@gmail.com.' : 'Opening your messages. If nothing opens, text 604-368-0334.';
    location.href = email ? 'mailto:gridhavenetc@gmail.com?subject=' + encodeURIComponent('Free quote request: ' + val('service')) + '&body=' + body
      : 'sms:+16043680334?&body=' + body;
  });
  /* No 3D support: fall back to a photo */
  addEventListener('load', () => setTimeout(() => { if (!window.gridReady) document.documentElement.classList.add('nogl'); }, 4000));
  $('yr').textContent = new Date().getFullYear();
})();
