{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hover = matchMedia('(hover:hover)').matches;

// Кнопка скачивания: не на Mac она копирует ссылку. iPad называет себя Mac, но у него сенсорный экран.
const cta = $('.hero .cta');
// На Mac файл скачивается сразу, а страница показывает, что делать при первом запуске.
if (cta && /download/.test(cta.getAttribute('href'))) cta.addEventListener('click', () => setTimeout(() => $('#get').scrollIntoView(), 300));
if (cta && (!/Mac/.test(navigator.userAgent) || /iPhone|iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1)) {
  cta.textContent = cta.dataset.link; cta.nextElementSibling.textContent = cta.dataset.note;
  cta.addEventListener('click', e => {
    e.preventDefault();
    navigator.clipboard.writeText(location.origin + location.pathname).then(() => { cta.textContent = cta.dataset.done; setTimeout(() => { cta.textContent = cta.dataset.link; }, 2000); }, () => prompt(cta.dataset.link, location.origin + location.pathname));
  });
}

// Чёлка
const notch = $('.notch'), grip = $('button', notch);
const setNotch = on => { notch.classList.toggle('open', on); grip.setAttribute('aria-expanded', on); };
let late;
if (hover) {
  notch.addEventListener('pointerenter', () => { clearTimeout(late); setNotch(true); });
  notch.addEventListener('pointerleave', () => { late = setTimeout(() => setNotch(false), 250); });
  grip.addEventListener('click', () => setNotch(true));
} else grip.addEventListener('click', () => setNotch(!notch.classList.contains('open')));
notch.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) setNotch(true); });
notch.addEventListener('focusout', e => { if (!notch.contains(e.relatedTarget)) setNotch(false); });
$$('nav a', notch).forEach(a => a.addEventListener('click', () => setNotch(false)));

addEventListener('keydown', e => { if (e.key === 'Escape') setNotch(false); });

// Подсказки под примером отмечаются, когда человек попробовал
const did = i => { const l = $$('.tips li')[i]; if (l) l.classList.add('did'); };

// Край экрана: раскрыто всегда одно окно
$$('.edge').forEach(edge => {
  const tabs = $$('.rail button', edge), pages = $$('.page>div', edge);
  const show = i => {
    edge.classList.toggle('open', i >= 0);
    tabs.forEach((t, n) => t.setAttribute('aria-expanded', n === i));
    if (i >= 0) { pages.forEach((p, n) => p.classList.toggle('on', n === i)); did(2); panel(false); }
  };
  let leave;
  tabs.forEach((t, i) => {
    if (hover) t.addEventListener('pointerenter', () => { clearTimeout(leave); show(i); });
    t.addEventListener('click', () => show(!hover && t.getAttribute('aria-expanded') === 'true' ? -1 : i));
  });
  if (hover) {
    edge.addEventListener('pointerenter', () => clearTimeout(leave));
    edge.addEventListener('pointerleave', () => { leave = setTimeout(() => show(-1), 300); });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') show(-1); });
});

// Живой пример: панель из чёлки
const mnotch = $('.mnotch');
let panel = () => {};
if (mnotch) {
  const mgrip = $('.grip', mnotch), left = $('span', mgrip);
  let closing, ends = 0, beat, minutes = 25;
  const card = $('.clockcard'), num = $('.set b', card), go = $('.go', card), word = go.textContent;
  const stop = () => { clearInterval(beat); ends = 0; card.classList.remove('running'); mnotch.classList.remove('busy'); num.textContent = minutes; left.textContent = ''; go.textContent = word; };
  const tick = () => {
    const n = Math.max(0, Math.round((ends - Date.now()) / 1000)), t = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    num.textContent = t; left.textContent = mnotch.classList.contains('open') ? '' : t;
    if (!n) stop();
  };
  panel = on => { clearTimeout(closing); mnotch.classList.toggle('open', on); mgrip.setAttribute('aria-expanded', on); if (ends) tick(); };
  const mine = () => { panel(true); did(0); };
  const typing = () => mnotch.contains(document.activeElement) && document.activeElement.matches('input[type=text]') && document.activeElement.value;
  if (hover) {
    mnotch.addEventListener('pointerenter', e => { if (!e.buttons) mine(); });
    mnotch.addEventListener('pointerleave', () => { closing = setTimeout(() => { if (!typing()) panel(false); }, 450); });
    mgrip.addEventListener('click', mine);
  } else {
    mgrip.addEventListener('click', () => { did(0); panel(!mnotch.classList.contains('open')); });
    mnotch.parentElement.addEventListener('pointerdown', e => { if (!mnotch.contains(e.target)) panel(false); });
  }
  mnotch.addEventListener('focusout', e => { if (e.relatedTarget && !mnotch.contains(e.relatedTarget)) panel(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') panel(false); });

  // Буфер: нажатие «копирует» запись. Настоящий буфер посетителя не трогаем.
  $$('.clips li', mnotch).forEach(li => {
    const say = $('span', li), text = say.textContent;
    li.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      li.classList.add('used'); say.textContent = mnotch.dataset.copied;
      setTimeout(() => { li.classList.remove('used'); say.textContent = text; }, 900);
    });
  });

  // Таймер
  $$('.set button', card).forEach(b => b.addEventListener('click', () => { minutes = Math.max(5, Math.min(90, minutes + +b.dataset.step)); num.textContent = minutes; }));
  go.addEventListener('click', () => {
    if (ends) return stop();
    ends = Date.now() + minutes * 60000; card.classList.add('running'); mnotch.classList.add('busy'); go.textContent = go.dataset.stop;
    beat = setInterval(tick, 1000); tick();
  });

  // Напоминания: время берётся из текста
  const box = $('.todo-card'), list = $('ul', box), field = $('input[type=text]', box);
  const when = line => {
    let t = ' ' + line + ' ', d = new Date(), day = 0, named = false;
    const take = re => { const r = t.match(re); if (r) t = t.replace(r[0], ' '); return r; };
    let m = take(/\s(?:через|in)\s+(\d{1,3})\s*(мин\S*|м|ч\S*|min\S*|m|h\S*)(?=\s)/i);
    if (m) d = new Date(+d + m[1] * (/^[мm]/i.test(m[2]) ? 6e4 : 36e5));
    else {
      if (take(/\s(завтра|tomorrow)(?=\s)/i)) { day = 1; named = true; }
      m = take(/\s(?:в|at)\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?=\s)/i);
      if (!m && !named) return [line.trim(), box.dataset.today];
      let h = m ? +m[1] : 9;
      if (m && m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0);
      d.setHours(h, m && m[2] ? +m[2] : 0, 0, 0);
      if (!day && d < new Date()) day = 1;
      d.setDate(d.getDate() + day);
    }
    const text = t.trim().replace(/\s+/g, ' ') || line.trim(), far = d.getDate() !== new Date().getDate();
    return [text.charAt(0).toUpperCase() + text.slice(1), (far ? box.dataset.tomorrow + ', ' : '') + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')];
  };
  $('form', box).addEventListener('submit', e => {
    e.preventDefault();
    const [text, time] = when(field.value.trim() || field.placeholder);
    const li = list.firstElementChild.cloneNode(true);
    $('input', li).checked = false; $('span', li).textContent = text; $('time', li).textContent = time;
    list.prepend(li);
    if (list.children.length > 5) list.lastElementChild.remove();
    field.value = '';
  });

  // Панель открывается сама один раз, когда пример появился на экране
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => panel(true), 700); } }, { threshold: .45 }).observe(mnotch.parentElement);
}

// Ролики идут, только пока их видно. При «уменьшить движение» их запускает человек.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, films = $$('video');
if (calm) films.forEach(v => { v.controls = true; });
else {
  const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    v.dataset.on = on ? 1 : '';
    if (on && getComputedStyle(v).visibility !== 'hidden') v.play().catch(() => {}); else v.pause();
  }), { threshold: .35 });
  films.forEach(v => seen.observe(v));
}
$$('.ways').forEach(w => {
  const all = $$('article', w), wide = matchMedia('(min-width:900px)');
  const pick = (i, stay) => {
    if (!wide.matches) return;
    all.forEach((a, n) => {
      const v = $('video', a);
      a.classList.toggle('on', n === i); $('button', a).setAttribute('aria-expanded', n === i);
      v.loop = !!stay;
      if (n !== i) v.pause(); else if (!calm) { v.currentTime = 0; v.play().catch(() => {}); }
    });
  };
  all.forEach((a, i) => {
    const v = $('video', a);
    $('button', a).addEventListener('click', () => pick(i, true));
    if (wide.matches && !calm) { v.loop = false; v.addEventListener('ended', () => { if (v.dataset.on) pick((i + 1) % all.length); }); }
  });
});

// Рисунки оживают, когда до них докрутили
if (!calm) {
  const awake = new IntersectionObserver(es => es.forEach(({ target: x, isIntersecting: on }) => {
    if (x.matches('.five')) x.classList.toggle('play', on); else if (on) x.classList.add('see');
  }), { threshold: .3 });
  $$('.five,.bento article').forEach(x => awake.observe(x));
  const clock = $('.tick .tnotch span');
  if (clock) { let n = 1499; setInterval(() => { if (!clock.closest('.see')) return; n = n > 1440 ? n - 1 : 1499; clock.textContent = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }, 1000); }
}

// Снимок: пометки двигаются, надпись правится, инструменты показывают и прячут своё
const shot = $('.shot');
if (shot) {
  const box = $('.canvas', shot), marks = $$('.mark', shot);
  $$('.tools button', shot).forEach((b, i) => b.addEventListener('click', () => {
    const m = marks.find(x => +x.dataset.n === i); m.hidden = !m.hidden; b.setAttribute('aria-pressed', !m.hidden);
  }));
  marks.forEach(m => {
    let from, x = 0, y = 0;
    const hold = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    m.addEventListener('pointerdown', e => {
      if (m.isContentEditable) return;
      const a = m.getBoundingClientRect(), b = box.getBoundingClientRect();
      from = { x: e.clientX - x, y: e.clientY - y, l: x + b.left - a.left, r: x + b.right - a.right, t: y + b.top - a.top, d: y + b.bottom - a.bottom };
      m.setPointerCapture(e.pointerId); e.preventDefault();
    });
    m.addEventListener('pointermove', e => {
      if (!from) return;
      x = hold(e.clientX - from.x, from.l, from.r); y = hold(e.clientY - from.y, from.t, from.d);
      m.style.translate = `${x}px ${y}px`;
    });
    ['pointerup', 'pointercancel'].forEach(t => m.addEventListener(t, () => { from = null; }));
  });
  const word = $('.word', shot);
  word.addEventListener('dblclick', () => { word.contentEditable = 'true'; word.focus(); getSelection().selectAllChildren(word); });
  word.addEventListener('blur', () => { word.contentEditable = 'false'; });
  word.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); word.blur(); } });
}

// Буфер: звёздочка поднимает запись наверх
$$('.clips li button').forEach(b => b.addEventListener('click', () => {
  const li = b.closest('li'), on = b.getAttribute('aria-pressed') !== 'true', list = $(on ? '.fav' : '.rest', b.closest('.clips'));
  b.setAttribute('aria-pressed', on);
  list.insertBefore(li, on ? null : $$('li', list).find(x => +x.dataset.n > +li.dataset.n) || null);
  b.focus();
}));

// Пути: показываем, что оказалось бы в буфере. Буфер посетителя не трогаем.
const said = $('.said');
if (said) {
  const tell = list => { said.innerHTML = '<b></b>'; said.firstChild.textContent = said.dataset.done; said.append(list.join('\n')); };
  const all = $$('.paths li');
  all.forEach(li => $('button', li).addEventListener('click', () => tell([li.dataset.path])));
  $('.paths .all').addEventListener('click', () => tell(all.map(li => li.dataset.path)));
}

// Полка: файл берут, встряхивают, рядом появляется место
if ($('.stage')) {
const stage = $('.stage'), shelf = $('.shelf'), pile = $('.pile'), count = $('i', shelf), files = $$('.file');
let held = 0;
const place = (x, y) => {
  if (shelf.classList.contains('on')) return;
  const b = stage.getBoundingClientRect();
  shelf.style.left = Math.max(12, Math.min(x + 60, b.width - 202)) + 'px';
  shelf.style.top = Math.max(12, Math.min(y - 95, b.height - 262)) + 'px';
  shelf.classList.add('on'); did(1);
};
const inside = (x, y) => { const s = shelf.getBoundingClientRect(); return shelf.classList.contains('on') && x > s.left - 12 && x < s.right + 12 && y > s.top - 12 && y < s.bottom + 12; };
const keep = f => {
  const icon = $('svg', f).cloneNode(true);
  icon.style.rotate = [0, -8, 7][held % 3] + 'deg';
  pile.append(icon);
  held++;
  count.textContent = held + ' ' + count.dataset.of + ' ' + files.length;
  f.hidden = true;
  f.style.display = 'none';
};
files.forEach(f => {
  let from, last, dir, turns;
  f.addEventListener('pointerdown', e => {
    from = { x: e.clientX, y: e.clientY }; last = e.clientX; dir = 0; turns = [];
    f.setPointerCapture(e.pointerId); f.classList.add('drag'); e.preventDefault(); panel(false);
  });
  f.addEventListener('pointermove', e => {
    if (!from) return;
    f.style.translate = `${e.clientX - from.x}px ${e.clientY - from.y}px`;
    const dx = e.clientX - last;
    if (Math.abs(dx) > 14) {
      const d = Math.sign(dx), now = performance.now();
      if (dir && d !== dir) turns.push(now);
      dir = d; last = e.clientX;
      turns = turns.filter(t => now - t < 900);
      if (turns.length >= 3) { const b = stage.getBoundingClientRect(); place(e.clientX - b.left, e.clientY - b.top); }
    }
    shelf.classList.toggle('over', inside(e.clientX, e.clientY));
  });
  const end = e => {
    if (!from) return;
    from = null; f.classList.remove('drag'); shelf.classList.remove('over');
    if (inside(e.clientX, e.clientY)) keep(f); else f.style.translate = '0 0';
  };
  f.addEventListener('pointerup', end);
  f.addEventListener('pointercancel', end);
});
($('.hint button') || $('.help')).addEventListener('click', () => {
  panel(false);
  if (held === files.length) {
    held = 0; pile.textContent = ''; count.textContent = count.dataset.empty; shelf.classList.remove('on');
    files.forEach(f => { f.hidden = false; f.style.display = ''; f.style.translate = '0 0'; });
    return;
  }
  const b = stage.getBoundingClientRect();
  place(b.width * .5, b.height * (mnotch ? .55 : .42));
  setTimeout(() => { const f = files.find(x => !x.hidden); if (f) keep(f); }, 350);
});
}
}
