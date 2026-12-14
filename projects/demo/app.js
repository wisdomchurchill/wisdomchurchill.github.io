{
  /* ---------- State (cart and orders stay in this browser) ---------- */
  const KEY = 'demo-store-v1';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const S = { cart: saved.cart || [], orders: saved.orders || [], q: '', sort: 'new', device: 'desktop' };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ cart: S.cart, orders: S.orders })); } catch {} };

  const $ = s => document.querySelector(s);
  const view = $('#view');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));
  const slug = c => c.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-');
  const CAT = Object.fromEntries(CATEGORIES.map(c => [slug(c), c]));
  const count = c => TEMPLATES.filter(t => t.cat === c).length;
  const LIC = { regular: ['Regular licence', 'One website, for you or one client', 1], extended: ['Extended licence', 'A product that end users pay for', 5] };
  const money = n => '$' + n.toLocaleString('en-US');
  const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const newest = [...TEMPLATES].sort((a, b) => b.released.localeCompare(a.released));
  const isNew = t => newest.indexOf(t) < 3;
  const starTxt = r => '★★★★★'.slice(0, Math.round(r)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(r));

  /* ---------- Pieces ---------- */
  const card = t => `<article class="tcard">
    <div class="shot"><a href="#t-${t.id}" aria-label="${esc(t.name)} template"><img src="thumbs/${t.id}.jpg" alt="${esc(t.name)} template preview" loading="lazy" width="800" height="500"></a>
      ${isNew(t) ? '<span class="badge">New release</span>' : ''}
      <div class="hover"><a class="btn btn-sm btn-line" href="#live-${t.id}">Live preview</a><button class="btn btn-sm btn-accent" data-add="${t.id}">Add to cart</button></div></div>
    <div class="tmeta"><h3><a href="#t-${t.id}">${esc(t.name)}</a></h3><span class="price">${money(t.price)}</span>
      <span class="sub"><a href="#cat-${slug(t.cat)}">${esc(t.cat)}</a><span>HTML template</span><span>${t.sales.toLocaleString()} sales</span></span></div>
  </article>`;

  const chips = active => `<div class="chips-wrap"><div class="wrap chips" role="navigation" aria-label="Categories">
    <a class="chip" href="#home" aria-current="${!active}">All <small>${TEMPLATES.length}</small></a>
    ${CATEGORIES.map(c => `<a class="chip" href="#cat-${slug(c)}" aria-current="${active === c}">${esc(c)} <small>${count(c)}</small></a>`).join('')}</div></div>`;

  function list(cat) {
    const q = S.q.trim().toLowerCase();
    let l = TEMPLATES.filter(t => (!cat || t.cat === cat) && (!q || (t.name + ' ' + t.cat + ' ' + t.tagline).toLowerCase().includes(q)));
    const sorts = { new: (a, b) => b.released.localeCompare(a.released), best: (a, b) => b.sales - a.sales, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating };
    return l.sort(sorts[S.sort]);
  }

  const gridSection = (title, cat) => {
    const l = list(cat);
    const q = S.q.trim();
    return `<section class="sec" id="all"><div class="wrap">
      <div class="sec-head"><div><h2>${title}</h2><p>${l.length} template${l.length === 1 ? '' : 's'}${q ? ` matching “${esc(q)}”` : ''}</p></div>
        <label class="sort">Sort by <select id="sort">${[['new', 'Newest'], ['best', 'Best selling'], ['rating', 'Top rated'], ['low', 'Price: low to high'], ['high', 'Price: high to low']].map(([v, n]) => `<option value="${v}" ${S.sort === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : `<div class="empty"><h3>No templates match “${esc(q)}”</h3><p>Try a different word, or browse a category above.</p><button class="btn btn-ink" id="clearSearch">Clear search</button></div>`}
    </div></section>`;
  };

  /* ---------- Views ---------- */
  function home(scrollTo) {
    const [a, b, c] = newest;
    view.innerHTML = `
      <section class="hero"><div class="wrap">
        <div><h1>Website templates that look finished on day one</h1>
          <p>Hand-built HTML templates for ${CATEGORIES.length} kinds of business. Pick one, change the words and photos, and launch this week.</p>
          <div class="acts"><a class="btn btn-accent" href="#all">Browse templates</a><a class="btn btn-line" href="#live-${a.id}">See a live preview</a></div>
          <div class="facts"><div><b>${TEMPLATES.length}</b><span>templates</span></div><div><b>${CATEGORIES.length}</b><span>categories</span></div><div><b>${money(Math.min(...TEMPLATES.map(t => t.price)))}</b><span>starting price</span></div></div></div>
        <div class="fan" aria-hidden="true"><a class="f1" href="#t-${b.id}" tabindex="-1"><img src="thumbs/${b.id}.jpg" alt=""></a><a class="f2" href="#t-${c.id}" tabindex="-1"><img src="thumbs/${c.id}.jpg" alt=""></a><a class="f3" href="#t-${a.id}" tabindex="-1"><img src="thumbs/${a.id}.jpg" alt=""></a></div>
      </div></section>
      ${chips()}
      <section class="sec" id="new"><div class="wrap">
        <div class="sec-head"><div><h2>New releases</h2><p>The three newest templates in the store.</p></div></div>
        <div class="feature">
          ${[a, b, c].map((t, i) => `${i === 1 ? '<div class="side">' : ''}<a class="fcard" href="#t-${t.id}"><img src="thumbs/${t.id}.jpg" alt="${esc(t.name)} template" loading="lazy"><span class="badge">New release</span>
            <span class="cap"><span><b>${esc(t.name)}</b><span>${esc(t.tagline)}</span></span><b>${money(t.price)}</b></span></a>${i === 2 ? '</div>' : ''}`).join('')}
        </div></div></section>
      ${gridSection('All templates')}
      <section class="sec" id="licences"><div class="wrap band">
        <div><h3>Clean, readable code</h3><p>Semantic HTML, one stylesheet and a little JavaScript. No build step needed.</p></div>
        <div><h3>Simple licences</h3><p>Regular for one website. Extended when people pay to use what you build.</p></div>
        <div><h3>Free updates</h3><p>Every purchase includes updates and six months of email support.</p></div>
      </div></section>`;
    if (scrollTo) requestAnimationFrame(() => document.getElementById(scrollTo)?.scrollIntoView());
    else scrollTo0();
  }

  function category(c) {
    view.innerHTML = `${chips(c)}<section class="sec" style="padding-bottom:0"><div class="wrap"><p class="crumbs"><a href="#home">All templates</a> › ${esc(c)}</p></div></section>${gridSection(esc(c) + ' templates', c)}`;
    scrollTo0();
  }

  let tpLic = 'regular';
  function templatePage(id) {
    const t = T[id]; if (!t) return notFound();
    tpLic = 'regular';
    const more = TEMPLATES.filter(x => x.cat === t.cat && x.id !== t.id).concat(newest.filter(x => x.cat !== t.cat && x.id !== t.id)).slice(0, 3);
    view.innerHTML = `<div class="wrap">
      <p class="crumbs"><a href="#home">Templates</a> › <a href="#cat-${slug(t.cat)}">${esc(t.cat)}</a> › ${esc(t.name)}</p>
      <div class="tp-head"><div><h1>${esc(t.name)}</h1><p>${esc(t.tagline)}</p></div>
        <div class="meta"><span><span class="stars" aria-hidden="true">${starTxt(t.rating)}</span> ${t.rating} rating</span><span>${t.sales.toLocaleString()} sales</span><span>Updated ${date(t.released)}</span></div></div>
      <div class="tp">
        <div>
          <div class="stage">
            <div class="devices" role="group" aria-label="Preview size">${['desktop', 'tablet', 'phone'].map(d => `<button data-device="${d}" aria-pressed="${S.device === d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div>
            <div class="frame ${S.device}" id="frame"><div class="chrome"><i></i><i></i><i></i><span>${esc(t.name.toLowerCase().replace(/[^a-z]/g, ''))}.com</span></div><div class="vp" id="vp"><iframe id="pv" src="preview.html#${t.id}" title="Live preview of ${esc(t.name)}" loading="lazy"></iframe></div></div>
          </div>
          <div class="about-t">
            <div><h2>About ${esc(t.name)}</h2><p>${esc(t.name)} is a one-page HTML template for ${esc(t.tagline.toLowerCase())}. It opens with a ${t.layout === 'overlay' ? 'full-width photo hero' : t.layout === 'center' ? 'centred headline over a wide photo' : 'split headline and photo'}, then moves through services, ${esc(t.cards[0].toLowerCase())}, key numbers and a clear call to action.</p>
              <p>Swap the text and photos in one HTML file and it's ready to publish.</p></div>
            <div><h2>Features</h2><ul>${t.feats.map(f => `<li>${esc(f)}</li>`).join('')}<li>${esc(t.font[0])}${t.font[1] !== t.font[0] ? ' and ' + esc(t.font[1]) : ''} from Google Fonts</li></ul></div>
          </div>
        </div>
        <aside class="buy" aria-label="Buy ${esc(t.name)}">
          <div class="lic" role="radiogroup" aria-label="Licence">${Object.entries(LIC).map(([k, [n, d, m]]) => `<label><input type="radio" name="lic" value="${k}" ${k === 'regular' ? 'checked' : ''}><span>${n}<small>${d}</small></span><b>${money(t.price * m)}</b></label>`).join('')}</div>
          <button class="btn btn-accent btn-block" data-add="${t.id}" data-from-page>Add to cart</button>
          <a class="btn btn-line btn-block" href="#live-${t.id}">Open live preview</a>
          <ul><li>All HTML, CSS and JavaScript files</li><li>Free updates</li><li>Six months of email support</li><li>Documentation for editing</li></ul>
          <dl class="details"><dt>Category</dt><dd>${esc(t.cat)}</dd><dt>Released</dt><dd>${date(t.released)}</dd><dt>Layout</dt><dd>Responsive</dd><dt>Files</dt><dd>HTML, CSS, JS</dd><dt>Browsers</dt><dd>Chrome, Safari, Firefox, Edge</dd></dl>
        </aside>
      </div>
      <section class="sec"><div class="sec-head"><h2>You might also like</h2></div><div class="grid">${more.map(card).join('')}</div></section>
    </div>`;
    scrollTo0(); sizeFrame();
  }

  /* Fit a full-size page into the device frame */
  const SIZES = { desktop: [1280, 800], tablet: [820, 1100], phone: [390, 780] };
  function sizeFrame() {
    const frame = $('#frame'), vp = $('#vp'), f = $('#pv');
    if (!frame) return;
    const [w, h] = SIZES[S.device];
    const stageW = frame.parentElement.clientWidth - 36;
    const target = S.device === 'desktop' ? stageW : Math.min(stageW, S.device === 'tablet' ? 440 : 260);
    frame.style.width = target + 'px';
    const inner = target - (S.device === 'desktop' ? 0 : 20);
    const s = inner / w;
    f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = `scale(${s})`;
    vp.style.height = Math.round(h * s) + 'px';
  }
  new ResizeObserver(() => sizeFrame()).observe(document.body);

  function live(id) {
    const t = T[id]; if (!t) return notFound();
    document.body.classList.add('locked');
    view.innerHTML = `<div class="live" role="dialog" aria-label="Live preview of ${esc(t.name)}">
      <div class="live-bar"><a class="logo" href="#home" style="color:#fff"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Demo</a>
        <select id="liveSel" aria-label="Switch template">${newest.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.name)}, ${esc(x.cat)}</option>`).join('')}</select>
        <div class="devices" role="group" aria-label="Preview size">${['desktop', 'tablet', 'phone'].map(d => `<button data-live-device="${d}" aria-pressed="${d === 'desktop'}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div>
        <b class="price-l">${money(t.price)}</b>
        <button class="btn btn-sm btn-accent" data-add="${t.id}">Add to cart</button>
        <a class="x" href="#t-${t.id}" aria-label="Close preview"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></a>
      </div>
      <div class="live-stage" id="liveStage"><iframe src="preview.html#${t.id}" title="${esc(t.name)} live preview"></iframe></div></div>`;
  }

  function cart() {
    const lines = S.cart.filter(l => T[l.id]);
    const sub = lines.reduce((a, l) => a + T[l.id].price * LIC[l.lic][2], 0);
    view.innerHTML = `<div class="wrap cart"><div><h1>Your cart</h1>
      ${lines.length ? lines.map((l, i) => { const t = T[l.id]; return `<div class="line"><a href="#t-${t.id}"><img src="thumbs/${t.id}.jpg" alt=""></a>
        <div><h3><a href="#t-${t.id}">${esc(t.name)}</a></h3><p>${esc(t.tagline)}</p>
          <label><span class="sr">Licence</span> <select data-lic="${i}" aria-label="Licence for ${esc(t.name)}">${Object.entries(LIC).map(([k, [n]]) => `<option value="${k}" ${l.lic === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="rm" data-rm="${i}">Remove</button></div>
        <span class="amt">${money(t.price * LIC[l.lic][2])}</span></div>`; }).join('')
      : `<div class="empty"><h3>Your cart is empty</h3><p>Add a template and it will wait for you here.</p><a class="btn btn-ink" href="#home">Browse templates</a></div>`}</div>
      <aside class="summary"><div class="row"><span>Templates</span><span>${lines.length}</span></div><div class="row"><span>Subtotal</span><span>${money(sub)}</span></div><div class="row"><span>Tax</span><span>$0</span></div>
        <div class="row total"><span>Total</span><span>${money(sub)}</span></div>
        ${lines.length ? `<a class="btn btn-accent btn-block" href="#checkout">Check out</a>` : ''}<p style="margin:0;font-size:13px;color:var(--muted)">Demo store: no payment is taken.</p></aside></div>`;
    scrollTo0();
  }

  function checkout() {
    const lines = S.cart.filter(l => T[l.id]);
    if (!lines.length) { location.hash = '#cart'; return; }
    const sub = lines.reduce((a, l) => a + T[l.id].price * LIC[l.lic][2], 0);
    view.innerHTML = `<div class="wrap co"><h1>Checkout</h1>
      <form class="form" id="coForm" novalidate>
        <label>Full name<input id="cName" autocomplete="name" required><span class="err" id="cName-err"></span></label>
        <label>Email for your downloads<input id="cEmail" type="email" autocomplete="email" required><span class="err" id="cEmail-err"></span></label>
        <div class="pay"><b>Payment is switched off in this demo.</b>Demo is a portfolio project, so no card details are asked for and nothing is charged.</div>
        <div class="summary" style="position:static;margin:0">${lines.map(l => `<div class="row"><span>${esc(T[l.id].name)}, ${LIC[l.lic][0].toLowerCase()}</span><span>${money(T[l.id].price * LIC[l.lic][2])}</span></div>`).join('')}<div class="row total"><span>Total</span><span>${money(sub)}</span></div></div>
        <button class="btn btn-accent" type="submit">Place order</button>
      </form></div>`;
    scrollTo0();
  }

  function done(id) {
    const o = S.orders.find(x => x.id === id); if (!o) return notFound();
    view.innerHTML = `<div class="wrap co done"><span class="badge soft">Order ${esc(o.id)}</span><h1>Thanks, ${esc(o.name.split(' ')[0])}. Your templates are ready.</h1>
      <p>In a live store, download links would also go to ${esc(o.email)}.</p>
      <div class="downloads">${o.items.map(l => `<div><span><b>${esc(T[l.id].name)}</b>, ${LIC[l.lic][0].toLowerCase()}</span><a class="btn btn-sm btn-line" href="#live-${l.id}">Open preview</a></div>`).join('')}</div>
      <p style="font-size:14px">Downloads are switched off in this demo.</p><a class="btn btn-ink" href="#home">Keep browsing</a></div>`;
    scrollTo0();
  }

  function notFound() {
    view.innerHTML = `<div class="wrap sec"><div class="empty"><h3>That page doesn't exist</h3><p>The link may be old. Head back to the templates.</p><a class="btn btn-ink" href="#home">Browse templates</a></div></div>`;
  }
  const scrollTo0 = () => window.scrollTo(0, 0);

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.slice(1) || 'home';
    document.body.classList.remove('locked');
    $('#foot').hidden = h.startsWith('live-');
    $('#top').hidden = h.startsWith('live-');
    if (h === 'home') home();
    else if (h === 'new' || h === 'all' || h === 'licences') home(h);
    else if (h.startsWith('cat-') && CAT[h.slice(4)]) category(CAT[h.slice(4)]);
    else if (h.startsWith('t-')) templatePage(h.slice(2));
    else if (h.startsWith('live-')) live(h.slice(5));
    else if (h === 'cart') cart();
    else if (h === 'checkout') checkout();
    else if (h.startsWith('done-')) done(h.slice(5));
    else notFound();
  }

  /* ---------- Actions ---------- */
  const countEl = $('#cartCount');
  const setCount = () => { countEl.textContent = S.cart.length; countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); };
  let tt;
  const toast = html => { const t = $('#toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3000); };

  document.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if (!b) return;
    if (b.dataset.add) {
      const lic = 'fromPage' in b.dataset ? (document.querySelector('input[name=lic]:checked')?.value || 'regular') : 'regular';
      const ex = S.cart.find(l => l.id === b.dataset.add);
      if (ex) ex.lic = lic; else S.cart.push({ id: b.dataset.add, lic });
      persist(); setCount();
      toast(`${esc(T[b.dataset.add].name)} ${ex ? 'is already in your cart' : 'added to your cart'}<a href="#cart">View cart</a>`);
    } else if (b.dataset.rm !== undefined) { S.cart.splice(+b.dataset.rm, 1); persist(); setCount(); cart(); }
    else if (b.dataset.device) { S.device = b.dataset.device; document.querySelectorAll('[data-device]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#frame').className = 'frame ' + S.device; sizeFrame(); }
    else if (b.dataset.liveDevice) { document.querySelectorAll('[data-live-device]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#liveStage').className = 'live-stage ' + (b.dataset.liveDevice === 'desktop' ? '' : b.dataset.liveDevice); }
    else if (b.id === 'clearSearch') { S.q = ''; $('#q').value = ''; route(); }
    else if (b.id === 'catBtn') { const m = $('#catMenu'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); }
    if (!b.closest('.dd')) { $('#catMenu').hidden = true; $('#catBtn').setAttribute('aria-expanded', 'false'); }
    if (b.closest('#catMenu')) { $('#catMenu').hidden = true; }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'sort') { S.sort = t.value; const y = scrollY; route(); scrollTo(0, y); }
    else if (t.dataset.lic !== undefined) { S.cart[+t.dataset.lic].lic = t.value; persist(); cart(); }
    else if (t.id === 'liveSel') location.hash = '#live-' + t.value;
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'searchForm') {
      e.preventDefault(); S.q = $('#q').value;
      const h = location.hash.slice(1);
      if (h.startsWith('cat-')) route(); else if (h === 'all') home('all'); else location.hash = '#all';
      requestAnimationFrame(() => document.getElementById('all')?.scrollIntoView());
    }
    if (e.target.id === 'coForm') {
      e.preventDefault();
      const n = $('#cName'), m = $('#cEmail');
      const bad = [[n, n.value.trim().length < 2, 'Enter your full name.'], [m, !/^\S+@\S+\.\S+$/.test(m.value.trim()), 'Enter an email like name@example.com.']];
      let first = null;
      bad.forEach(([el, isBad, msg]) => { el.setAttribute('aria-invalid', isBad); $('#' + el.id + '-err').textContent = isBad ? msg : ''; if (isBad && !first) first = el; });
      if (first) { first.focus(); return; }
      const id = 'D' + Date.now().toString(36).toUpperCase().slice(-6);
      S.orders.unshift({ id, name: n.value.trim(), email: m.value.trim(), items: S.cart.filter(l => T[l.id]), date: Date.now() });
      S.cart = []; persist(); setCount(); location.hash = '#done-' + id;
    }
  });
  $('#q').addEventListener('input', e => { if (!e.target.value && S.q) { S.q = ''; const h = location.hash.slice(1); if (h === 'all' || h === 'home' || h === '' || h.startsWith('cat-')) { const y = scrollY; route(); scrollTo(0, y); } } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $('#catMenu').hidden = true; if (location.hash.startsWith('#live-')) location.hash = '#t-' + location.hash.slice(6); }
    if (e.key === '/' && !e.target.closest('input, select, textarea')) { e.preventDefault(); $('#q').focus(); }
  });

  $('#catMenu').innerHTML = CATEGORIES.map(c => `<a href="#cat-${slug(c)}">${esc(c)} <small>${count(c)}</small></a>`).join('');
  countEl.textContent = S.cart.length;
  addEventListener('hashchange', route);
  route();
}
