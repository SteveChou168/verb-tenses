(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = JSON.parse($('#data').textContent), Z = ['past', 'now', 'next'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // Speech uses the voices of the visitor's own device.
  const synth = window.speechSynthesis;
  const speak = (text) => {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang.replace('_', '-') === 'en-US');
    if (voice) u.voice = voice;
    synth.speak(u);
  };
  $('#speak').hidden = !synth;

  // ---- the time machine ----
  const box = $('#machine'), track = $('#track'), art = $('#mark'), tag = $('#tag');
  let v = 0, t = 1, a = 0, now = TENSE.shape(1, 0), frame = 0;
  const line = () => {
    const x = TENSE.verbs[v];
    return ['I ', TENSE.predicate(x, t, a), ' ' + x[4] + ' ', TENSE.cue[t][a]];
  };
  const draw = (to) => {
    cancelAnimationFrame(frame);
    const from = now, start = performance.now(), keys = Object.keys(to);
    const step = (time) => {
      const p = calm.matches ? 1 : Math.max(0, Math.min(1, (time - start) / 420)), e = 1 - (1 - p) ** 3;
      now = Object.fromEntries(keys.map((k) => [k, from[k] + (to[k] - from[k]) * e]));
      art.innerHTML = TENSE.mark(now);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  const show = () => {
    const [i, verb, object, cue] = line();
    box.classList.remove(...Z);
    box.classList.add(Z[t]);
    $('#name').textContent = D.names[t][a];
    $('#line').innerHTML = i + '<em>' + verb + '</em>' + object + '<small>' + cue + '</small>';
    $('#mean').textContent = D.means ? TENSE.mean(D.means[t][a], TENSE.verbs[v]) : D.usage[t][a];
    $('#formula').textContent = D.formulas[t][a];
    $('#usage').textContent = D.usage[t][a];
    tag.textContent = a ? D.ref[t] : D.day[t];
    tag.style.left = TENSE.at[t] / 10 + '%';
    for (const [name, value] of [['v', v], ['t', t], ['a', a]]) $$('button[data-' + name + ']', box).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset[name] === value)));
    draw(TENSE.shape(t, a));
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v], button[data-t], button[data-a]');
    if (!b) return;
    if (b.dataset.v) v = +b.dataset.v;
    if (b.dataset.t) t = +b.dataset.t;
    if (b.dataset.a) a = +b.dataset.a;
    show();
  });
  $('#speak').addEventListener('click', () => speak(line().join('')));
  // Dragging along the timeline picks the nearest time.
  const slide = $('.tl', track);
  const reach = (e) => {
    const r = slide.getBoundingClientRect(), to = Math.max(0, Math.min(2, Math.floor(((e.clientX - r.left) / r.width) * 3)));
    if (to !== t) { t = to; show(); }
  };
  slide.addEventListener('pointerdown', (e) => { slide.setPointerCapture(e.pointerId); reach(e); });
  slide.addEventListener('pointermove', (e) => { if (slide.hasPointerCapture(e.pointerId)) reach(e); });
  $$('.cell').forEach((c) => c.addEventListener('click', () => { t = +c.dataset.t; a = +c.dataset.a; show(); }));

  // ---- five questions ----
  const ask = $('#ask'), Q = D.quiz, n = Q.items.length;
  let q = 0, right = 0;
  const fill = (s, x) => s.replace(/\{(\w)\}/g, (m, k) => x[k]);
  const question = (focus) => {
    const [text, options] = Q.items[q], [before, after] = text.split('___');
    ask.innerHTML = '<p class="ask__no" tabindex="-1">' + fill(Q.of, { i: q + 1, n }) + '</p><p class="ask__line" lang="en">' + before + '<span class="gap">&nbsp;</span>' + after + '</p>' +
      '<div class="ask__pick" lang="en">' + options.map((o, i) => '<button type="button" data-i="' + i + '">' + o + '</button>').join('') + '</div><div class="ask__why" role="status"></div>';
    if (focus) $('.ask__no', ask).focus({ preventScroll: true });
  };
  const score = () => {
    ask.innerHTML = '<p class="ask__score" tabindex="-1">' + fill(Q.score[0], { k: right, n }) + '</p><p>' + Q.score[right > 3 ? 1 : 2] + '</p><button type="button" class="go" data-go="again">' + Q.again + '</button>';
    $('.ask__score', ask).focus({ preventScroll: true });
  };
  ask.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) {
      if (b.dataset.go === 'again') { q = right = 0; question(true); } else if (++q < n) question(true); else score();
      return;
    }
    const [, options, answer, why] = Q.items[q], ok = +b.dataset.i === answer;
    right += ok;
    $$('.ask__pick button', ask).forEach((x, i) => { x.disabled = true; x.className = i === answer ? 'yes' : x === b ? 'no' : ''; });
    const gap = $('.gap', ask);
    gap.textContent = options[answer];
    gap.classList.add('full');
    $('.ask__why', ask).innerHTML = '<p class="' + (ok ? 'good' : 'bad') + '"><b>' + (ok ? Q.right : fill(Q.wrong, { a: options[answer] })) + '</b> ' + esc(why) + '</p><button type="button" class="go" data-go="next">' + (q + 1 < n ? Q.next : Q.end) + '</button>';
  });
  question();

  // ---- flash cards ----
  $$('.card').forEach((c) => c.addEventListener('click', () => {
    const open = c.getAttribute('aria-pressed') !== 'true';
    c.setAttribute('aria-pressed', String(open));
    if (open) speak(c.dataset.say);
  }));

  // ---- menu and the download button of phones ----
  const menu = $('.menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });
  const dock = $('.dock'), seen = new Set();
  const watch = new IntersectionObserver((list) => {
    list.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
    dock.classList.toggle('off', seen.size > 0);
  });
  $$('.hero__get, #end, footer').forEach((x) => watch.observe(x));
})();
