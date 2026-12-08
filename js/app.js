/* つなぐるみ：着せ替え・予約の動き（データと絵は parts.js） */
{
  const $ = id => document.getElementById(id);
  const esc = escapeText;
  const KEY = 'tsunagurumi-draft-v1';
  const CATS = [
    { id: 'home', list: HOME, ja: '出身国', en: 'Home country', part: ['スカーフ', 'Scarf'] },
    { id: 'lang', list: LANGS, ja: '言語', en: 'Languages', part: ['言語プレート', 'Language plate'] },
    { id: 'hobby', list: HOBBY, ja: '好きなもの', wrap: '好きな<wbr>もの', en: 'Interests', part: ['帽子', 'Hat'] },
    { id: 'status', list: STATUS, ja: '交流のきっかけ', wrap: '交流の<wbr>きっかけ', en: 'Ways to connect', part: ['手に持つパーツ', 'Hand-held part'] }
  ];
  const cat = id => CATS.find(c => c.id === id);

  /* order: 予約するパーツ。'home:jp' 'lang:en:speak' 'hobby:arts' 'status:eat' の形
     worn : いま着けているパーツ（言語だけ2枚まで） */
  const fresh = () => ({ ui: 'ja', kind: 'set', tab: 'home', order: [], worn: [], custom: { home: '', lang: '', hobby: '' } });
  let S = fresh();

  const L = (ja, en) => (S.ui === 'ja' ? ja : en);
  const name = o => L(o.ja, o.en);
  const wrapName = o => L(o.wrap || o.ja, o.en); // 狭い場所での折り返し位置つき（HTML）
  const parse = key => {
    const [c, id, mode] = key.split(':');
    const group = cat(c);
    return { key, c, id, mode, group, item: group && group.list.find(i => i.id === id) };
  };
  const valid = key => {
    if (typeof key !== 'string') return false;
    const p = parse(key);
    return !!p.item && (p.c === 'lang' ? p.mode === 'speak' || p.mode === 'learn' : !p.mode);
  };

  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.order) && Array.isArray(d.worn)) {
      S.ui = d.ui === 'en' ? 'en' : 'ja';
      S.kind = d.kind === 'parts' ? 'parts' : 'set';
      S.order = [...new Set(d.order.filter(valid))];
      S.worn = d.worn.filter(k => S.order.includes(k));
      for (const k in S.custom) S.custom[k] = String((d.custom && d.custom[k]) || '').slice(0, 24);
    }
  } catch (e) { /* 保存が使えない環境でもそのまま動く */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 同上 */ } };

  /* ---------- パーツを着ける・外す ---------- */
  const wear = key => {
    const c = parse(key).c;
    const same = S.worn.filter(k => parse(k).c === c && k !== key);
    const keep = c === 'lang' ? same.slice(-1) : [];
    S.worn = S.worn.filter(k => parse(k).c !== c).concat(keep, key);
  };
  const add = key => {
    const p = parse(key);
    // 同じ言語は「話せる」か「学習中」のどちらか一方。切り替えは、その場で置き換える
    if (p.c === 'lang') {
      const twin = `lang:${p.id}:${p.mode === 'speak' ? 'learn' : 'speak'}`;
      S.order = S.order.map(k => (k === twin ? key : k));
      S.worn = S.worn.map(k => (k === twin ? key : k));
    }
    if (!S.order.includes(key)) S.order.push(key);
    wear(key);
  };
  const drop = key => {
    if (!S.order.includes(key)) return;
    const c = parse(key).c;
    S.order = S.order.filter(k => k !== key);
    if (!S.worn.includes(key)) return;
    S.worn = S.worn.filter(k => k !== key);
    const spare = S.order.filter(k => parse(k).c === c && !S.worn.includes(k)).pop();
    if (spare) wear(spare);
  };
  const toggle = key => (S.worn.includes(key) ? drop(key) : S.order.includes(key) ? wear(key) : add(key));

  /* ---------- 表示 ---------- */
  const SAMPLE = ['home:id', 'lang:id:speak', 'lang:ja:learn', 'hobby:arts', 'status:eat'];
  const plateName = p => (p.item.custom ? S.custom.lang.trim() || '?' : p.item.name);
  const outfit = keys => {
    const ps = keys.map(parse);
    const one = c => (ps.find(p => p.c === c) || {}).item;
    return {
      home: one('home'), hobby: one('hobby'), status: one('status'),
      plates: ps.filter(p => p.c === 'lang').sort((a, b) => b.mode.localeCompare(a.mode)).map(p => ({ name: plateName(p), mode: p.mode }))
    };
  };
  const svg = (box, inner, filter) => `<svg viewBox="${box}" aria-hidden="true" focusable="false">${filter ? `<g filter="url(#felt)">${inner}</g>` : inner}</svg>`;
  const plushSvg = (keys, filter) => svg('-260 -410 1440 1210', plushInner(outfit(keys)), filter);
  const partSvg = p => {
    if (p.c === 'home') return svg('406 500 270 210', pendantArt(p.item.flag));
    if (p.c === 'hobby') return svg('-280 -190 560 330', p.item.art);
    if (p.c === 'status') return svg('-150 -116 300 232', p.item.art);
    return svg('-200 -64 400 128', plateArt(-56, { name: plateName(p), mode: p.mode }));
  };
  const label = p => {
    let n = name(p.item);
    if (p.item.custom) n = S.custom[p.c].trim() || n;
    return p.mode ? `${n}${p.mode === 'speak' ? L('（話せる）', ' (I speak)') : L('（学習中）', ' (learning)')}` : n;
  };
  const partsCount = () => L(`パーツ ${S.order.length}個を選択中`, `${S.order.length} ${S.order.length === 1 ? 'part' : 'parts'} chosen`);
  const yen = n => `${n.toLocaleString('ja-JP')}${L('円', ' yen')}`;
  const total = () => CONFIG.price && (S.kind === 'set' ? CONFIG.price.plush : 0) + CONFIG.price.part * S.order.length;
  const totalText = () => (CONFIG.price ? yen(total()) : L('準備中', 'To be announced'));

  const HELP = {
    home: () => L('スカーフの柄で出身国を伝えます。柄は国旗をもとに簡略化したものです。', 'The scarf shows where you come from. Patterns are simplified from each flag.'),
    lang: () => L('吹き出しに2枚まで入ります。<span class="key">緑</span> は話せる言語、<span class="key learn">ピンク</span> は学んでいる言語です。', 'The speech bubble holds two plates. <span class="key">Green</span> is a language you speak, <span class="key learn">pink</span> is one you’re learning.'),
    hobby: () => L('帽子で好きなものを伝えます。いくつか選ぶと、気分で付け替えられます。', 'The hat shows what you love. Choose a few and swap them whenever you like.'),
    status: () => L('手に持たせて、いまの気持ちを伝えます。', 'Put one in its hand to show what you’re open to right now.')
  };
  const ASK = {
    home: () => L('国・地域の名前', 'Country or region'),
    lang: () => L('プレートに入れる言語名', 'Language name for the plate'),
    hobby: () => L('好きなもの', 'Your interest')
  };

  const renderTabs = () => {
    $('tabs').setAttribute('aria-label', L('パーツの種類', 'Part type'));
    $('tabs').innerHTML = CATS.map(c => {
      const n = S.order.filter(k => parse(k).c === c.id).length;
      const on = c.id === S.tab;
      return `<button type="button" role="tab" id="tab-${c.id}" data-tab="${c.id}" aria-controls="panel" aria-selected="${on}" tabindex="${on ? 0 : -1}">${wrapName(c)}${n ? ` <b>${n}</b>` : ''}</button>`;
    }).join('');
    $('panel').setAttribute('aria-labelledby', 'tab-' + S.tab);
  };

  const tile = (c, item) => {
    const key = `${c}:${item.id}`;
    const on = S.order.includes(key), worn = S.worn.includes(key);
    const state = worn ? L('着けています', 'Wearing') : on ? L('追加済み', 'Added') : '';
    return `<div class="tile${worn ? ' worn' : ''}"><button type="button" class="pick" id="pick-${c}-${item.id}" data-toggle="${key}" aria-pressed="${on}">${partSvg(parse(key))}<span>${wrapName(item)}</span>${state || c !== 'home' ? `<span class="state">${state}</span>` : ''}</button>` +
      (on ? `<button type="button" class="drop" id="drop-${c}-${item.id}" data-drop="${key}" aria-label="${esc(L(`${label(parse(key))}を予約から外す`, `Remove ${label(parse(key))}`))}">×</button>` : '') + '</div>';
  };
  const langRow = l => {
    const b = (mode, text) => {
      const key = `lang:${l.id}:${mode}`;
      return `<button type="button" class="${mode}" id="pick-lang-${l.id}-${mode}" data-flip="${key}" aria-pressed="${S.order.includes(key)}" aria-label="${esc(`${name(l)} ${text}`)}">${text}</button>`;
    };
    const title = l.custom || l.name === name(l) ? `<b>${name(l)}</b>` : `<b>${l.name}</b><small>${name(l)}</small>`;
    return `<li><div>${title}</div><div class="modes">${b('speak', L('話せる', 'Speak'))}${b('learn', L('学習中', 'Learning'))}</div></li>`;
  };
  const renderPanel = () => {
    const c = cat(S.tab);
    const other = S.order.some(k => parse(k).c === c.id && parse(k).item.custom);
    $('panel').innerHTML = `<p>${HELP[c.id]()}</p>` +
      (c.id === 'lang' ? `<ul class="langs">${c.list.map(langRow).join('')}</ul>` : `<div class="grid ${c.id}">${c.list.map(i => tile(c.id, i)).join('')}</div>`) +
      (other ? `<div class="custom"><label for="custom-${c.id}">${ASK[c.id]()}</label><input id="custom-${c.id}" data-custom="${c.id}" maxlength="24" autocomplete="off" value="${esc(S.custom[c.id])}"></div>` : '');
  };

  const renderPlush = () => {
    const sample = !S.order.length;
    const keys = sample ? SAMPLE : S.worn;
    $('plush').innerHTML = plushSvg(keys, true);
    $('mini').innerHTML = plushSvg(S.worn);
    const said = keys.map(k => label(parse(k))).join(L('、', ', '));
    $('plush').setAttribute('aria-label', L(`つなぐるみの完成イメージ：${said}`, `Preview of your Tsunagurumi: ${said}`));
    $('caption').textContent = sample ? L('これは見本です。パーツを選ぶと着せ替わります。', 'This is an example. Choose a part to dress yours.') : '';
    $('count').textContent = $('dockcount').textContent = partsCount();
  };

  const renderOrder = () => {
    const plush = S.kind === 'set'
      ? `<li>${svg('20 30 1042 750', BEAR)}<div><b>${L('ぬいぐるみ本体', 'Plush')}</b><small>${L('キーホルダー金具つき', 'With keychain clasp')}</small></div><div class="acts">${CONFIG.price ? yen(CONFIG.price.plush) : ''}</div></li>` : '';
    const parts = CATS.flatMap(c => S.order.filter(k => parse(k).c === c.id)).map(parse).map(p => {
      const id = p.key.replace(/:/g, '-');
      const worn = S.worn.includes(p.key);
      return `<li>${partSvg(p)}<div><b>${esc(label(p))}</b><small>${L(...p.group.part)}${worn ? L('・着けています', ', wearing') : ''}</small></div><div class="acts">${CONFIG.price ? yen(CONFIG.price.part) : ''}` +
        (worn ? '' : `<button type="button" class="link" id="wear-${id}" data-wear="${p.key}" aria-label="${esc(L(`${label(p)}を着ける`, `Wear ${label(p)}`))}">${L('着ける', 'Wear')}</button>`) +
        `<button type="button" class="link" id="out-${id}" data-drop="${p.key}" aria-label="${esc(L(`${label(p)}を予約から外す`, `Remove ${label(p)}`))}">${L('外す', 'Remove')}</button></div></li>`;
    }).join('');
    $('items').innerHTML = (plush || parts ? `<ul class="rows">${plush}${parts}</ul>` : '') +
      (parts ? '' : `<p class="empty">${L('パーツはまだ選ばれていません。', 'No parts chosen yet.')} <a href="#build">${L('パーツを選ぶ', 'Choose parts')}</a></p>`) +
      `<p class="total"><span>${L('合計', 'Total')}</span><span>${CONFIG.price ? totalText() : L('価格は準備中です', 'Prices to be announced')}</span></p>`;
    $('kind-' + S.kind).checked = true;
  };

  const renderNext = () => {
    const n = CATS[CATS.findIndex(c => c.id === S.tab) + 1];
    $('next').textContent = n ? L(`次は「${n.ja}」`, `Next: ${n.en}`) : L('予約内容へ進む', 'Go to preorder');
  };

  const renderMeanings = () => {
    const bubble = svg('-250 -180 500 400', bubbleArt([{ name: '日本語', mode: 'speak' }, { name: 'English', mode: 'learn' }]));
    const four = svg('0 0 520 440', STATUS.map((s, i) => `<g transform="translate(${130 + (i % 2) * 260} ${110 + (i > 1) * 220}) scale(.9)">${s.art}</g>`).join(''));
    const data = [
      [svg('406 500 270 210', pendantArt(HOME[0].flag)), L('スカーフは出身国', 'Scarf: home country'), L('国旗をもとにした柄です。行ってみたい場所や地元の料理の話から始められます。', 'A pattern based on the flag. Ask about hometown food or places worth visiting.')],
      [bubble, L('吹き出しは言語', 'Bubble: languages'), L('<span class="key">緑</span> は話せる言語、<span class="key learn">ピンク</span> は学んでいる言語。どの言語で話しかければいいか分かります。', '<span class="key">Green</span> is spoken, <span class="key learn">pink</span> is being learned, so you know which language to try.')],
      [svg('-280 -190 560 330', HOBBY[0].art), L('帽子は好きなもの', 'Hat: interests'), L('同じ趣味の人がすぐに見つかります。知らない趣味なら、教えてもらうきっかけになります。', 'Spot someone who shares your hobby, or ask about one that’s new to you.')],
      [four, L('手のパーツは交流のきっかけ', 'Hand: ways to connect'), L('おにぎりは「一緒にごはん」、カップは「一緒にのんびり」、星は「言語交換の相手を募集」、ハートは「友だちを募集」。', 'Rice ball: let’s eat. Cup: let’s chill. Star: language exchange partner wanted. Heart: new friends wanted.')]
    ];
    $('meanings').innerHTML = data.map(d => `<div><div class="art">${d[0]}</div><h3>${d[1]}</h3><p>${d[2]}</p></div>`).join('');
  };
  const renderCrowd = () => {
    $('crowd').innerHTML = Array.from({ length: 13 }, (_, i) =>
      svg('20 -150 1062 940', plushInner(i < 12 ? { hobby: HOBBY[i % 8], home: HOME[(i * 5 + 1) % 17] } : {}, false)).replace('<svg', i < 12 ? '<svg' : '<svg class="off"')).join('');
  };

  // 描き直しのあともキーボードの位置を保つ
  const render = swing => {
    const active = document.activeElement && document.activeElement.id;
    renderTabs(); renderPanel(); renderPlush(); renderOrder(); renderNext();
    if (active && document.activeElement.id !== active) {
      const back = $(active) || $(active.replace(/^drop-/, 'pick-')) || (/^(out|wear)-/.test(active) && $('kind-' + S.kind));
      if (back) back.focus({ preventScroll: true });
    }
    if (swing) { $('plush').classList.remove('swing'); void $('plush').offsetWidth; $('plush').classList.add('swing'); }
    save();
  };
  const renderAll = () => {
    document.documentElement.lang = S.ui;
    document.title = L('つなぐるみ 予約注文', 'Tsunagurumi Preorder');
    for (const e of document.querySelectorAll('.err')) e.textContent = '';
    render(); renderMeanings();
  };

  /* ---------- 操作 ---------- */
  const setTab = (id, focus) => { S.tab = id; render(); if (focus) $('tab-' + id).focus({ preventScroll: true }); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.tab) return setTab(d.tab);
    if (d.toggle) toggle(d.toggle);
    else if (d.flip) S.order.includes(d.flip) ? drop(d.flip) : add(d.flip);
    else if (d.drop) drop(d.drop);
    else if (d.wear) wear(d.wear);
    else return;
    $('order-err').textContent = '';
    render(true);
    const key = d.toggle || d.flip;
    if (key && S.order.includes(key) && parse(key).item.custom && !S.custom[parse(key).c]) $('custom-' + parse(key).c).focus();
  });
  $('tabs').addEventListener('keydown', e => {
    const i = CATS.findIndex(c => c.id === S.tab);
    const to = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setTab(CATS[to].id, true);
  });
  $('panel').addEventListener('input', e => {
    const c = e.target.dataset.custom;
    if (!c) return;
    S.custom[c] = e.target.value;
    e.target.removeAttribute('aria-invalid');
    $('order-err').textContent = '';
    renderPlush(); renderOrder(); save();
  });
  $('next').addEventListener('click', () => {
    const n = CATS[CATS.findIndex(c => c.id === S.tab) + 1];
    if (!n) return $('order').scrollIntoView();
    setTab(n.id);
    $('panel').focus({ preventScroll: true });
    if ($('tabs').getBoundingClientRect().top < 0) $('tabs').scrollIntoView({ block: 'start' });
  });
  $('lang').addEventListener('click', () => { S.ui = S.ui === 'ja' ? 'en' : 'ja'; renderAll(); });
  for (const r of document.querySelectorAll('[name=kind]')) r.addEventListener('change', () => { S.kind = r.value; $('order-err').textContent = ''; render(); });

  /* ---------- 入力の確認と送信 ---------- */
  const check = id => {
    const el = $(id);
    const v = el.value.trim();
    const msg = !v ? (id === 'name' ? L('お名前を入力してください。', 'Enter your name.') : L('メールアドレスを入力してください。', 'Enter your email address.'))
      : id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? L('メールアドレスの形を確認してください（例：name@example.com）。', 'Check the email format, for example name@example.com.') : '';
    $(id + '-err').textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };
  for (const id of ['name', 'email']) $(id).addEventListener('input', () => { if ($(id).getAttribute('aria-invalid') === 'true') check(id); });

  const orderData = () => ({
    kind: S.kind,
    parts: S.order.map(parse).map(p => ({ category: p.c, id: p.id, mode: p.mode || null, label: p.item.custom ? S.custom[p.c].trim() : p.item.ja })),
    name: $('name').value.trim(), email: $('email').value.trim(), note: $('note').value.trim(),
    total: total(), language: S.ui
  });
  const summary = o => [
    [L('予約するもの', 'Order'), o.kind === 'set' ? L('ぬいぐるみ本体とパーツ', 'Plush and parts') : L('パーツだけ', 'Parts only')],
    ...CATS.map(c => [name(c), S.order.map(parse).filter(p => p.c === c.id).map(label).join('\n')]),
    [L('合計', 'Total'), totalText()],
    [L('お名前', 'Name'), o.name], [L('メール', 'Email'), o.email], [L('希望・質問', 'Requests'), o.note]
  ].filter(r => r[1]);

  const dialog = $('dialog');
  const show = html => {
    $('dialog-body').innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('dialog-title').focus();
  };
  const title = t => `<h2 id="dialog-title" tabindex="-1">${t}</h2>`;

  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const blank = S.order.map(parse).find(p => p.item.custom && !S.custom[p.c].trim());
    const problem = S.kind === 'parts' && !S.order.length ? L('パーツを1つ以上選んでください。', 'Choose at least one part.')
      : blank ? L(`「${blank.group.ja}」の「その他」の内容を入力してください。`, `Fill in what “Other” is under ${blank.group.en}.`) : '';
    $('order-err').textContent = problem;
    const bad = ['name', 'email'].filter(id => !check(id));
    if (bad.length) return $(bad[0]).focus();
    if (problem) {
      if (blank) { setTab(blank.c); $('custom-' + blank.c).setAttribute('aria-invalid', 'true'); $('custom-' + blank.c).focus(); $('custom-' + blank.c).scrollIntoView({ block: 'center' }); }
      return;
    }
    const o = orderData();
    show(title(L('この内容で予約しますか', 'Place this preorder?')) +
      (S.order.length ? `<div class="plushbox">${plushSvg(S.worn)}</div>` : '') +
      `<dl>${summary(o).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>` +
      (CONFIG.endpoint ? '' : `<p class="notice">${L('このサイトは試作版です。予約を確定しても、まだ送信はされません。', 'This site is a prototype. Confirming will not send your preorder yet.')}</p>`) +
      `<p class="err" id="send-err" role="alert"></p><div class="actions"><button type="button" class="btn plain" id="back">${L('内容を直す', 'Make changes')}</button><button type="button" class="btn" id="send">${L('予約を確定する', 'Confirm preorder')}</button></div>`);
    $('back').onclick = () => dialog.close();
    $('send').onclick = () => send(o);
  });

  const send = async o => {
    $('send-err').textContent = '';
    if (CONFIG.endpoint) {
      $('send').disabled = $('back').disabled = true;
      $('send').textContent = L('送信しています', 'Sending');
      try {
        const r = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) });
        if (!r.ok) throw new Error(r.status);
      } catch (err) {
        if (!$('send')) return;
        $('send').disabled = $('back').disabled = false;
        $('send').textContent = L('もう一度送信する', 'Try again');
        $('send-err').textContent = L('送信できませんでした。通信状態を確認して、もう一度お試しください。', 'We couldn’t send your preorder. Check your connection and try again.');
        return;
      }
    }
    const text = summary(o).map(r => `${r[0]}: ${r[1].replace(/\n/g, ' / ')}`).join('\n');
    const live = !!CONFIG.endpoint;
    show(title(live ? L('予約を受け付けました', 'Preorder received') : L('予約の流れはここまでです', 'That’s the whole preorder flow')) +
      `<div class="plushbox">${plushSvg(S.worn)}</div>` +
      (live ? `<p>${L('ありがとうございます。内容の控えが必要な場合は、コピーして保存してください。', 'Thank you. Copy the details if you’d like to keep a record.')}</p>`
        : `<p class="notice">${L('試作版のため、予約は送信されていません。', 'This is a prototype, so nothing was sent.')}</p>`) +
      `<div class="actions"><button type="button" class="btn plain" id="copy">${L('内容をコピー', 'Copy details')}</button><button type="button" class="btn" id="done">${L('閉じる', 'Close')}</button></div>`);
    $('copy').onclick = async () => {
      try { await navigator.clipboard.writeText(text); $('copy').textContent = L('コピーしました', 'Copied'); }
      catch (err) { $('copy').textContent = L('コピーできませんでした', 'Couldn’t copy'); }
    };
    $('done').onclick = () => dialog.close();
    if (live) { // 受付が済んだら二重予約を防ぐため空に戻す
      S = { ...fresh(), ui: S.ui };
      $('form').reset();
      render();
    }
  };
  // 送信中は Esc で閉じない
  dialog.addEventListener('cancel', e => { if ($('send') && $('send').disabled) e.preventDefault(); });

  renderAll();
  renderCrowd();
  new IntersectionObserver(es => $('dock').classList.toggle('show', es[0].isIntersecting), { rootMargin: '0px 0px -35% 0px' })
    .observe(document.querySelector('.picker'));
}
