{
  /* ---------- State, saved in this browser only ---------- */
  const KEY = 'bazaarly-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const saved = load();
  const S = {
    cart: saved.cart || [], later: saved.later || [], wish: saved.wish || [], orders: saved.orders || [],
    city: saved.city || 'Accra', query: '', qcat: '',
    filters: { cats: [], rating: 0, price: '', fast: false, brands: [] }, sort: 'featured'
  };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ cart: S.cart, later: S.later, wish: S.wish, orders: S.orders, city: S.city })); } catch {} };

  const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const C = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
  const $ = s => document.querySelector(s);
  const view = $('#view');
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* Finish variants: the photo with a different tone, and four gallery crops */
  const FINISH = [['Natural', 'none'], ['Graphite', 'grayscale(1) contrast(1.08)'], ['Warm', 'sepia(.35) saturate(1.35) hue-rotate(-8deg)']];
  const CROPS = ['', 'transform:scale(1.55);transform-origin:50% 45%', 'transform:scale(1.8);transform-origin:20% 25%', 'transform:scale(1.8);transform-origin:80% 75%'];
  const pic = (p, v = 0, crop = 0) => `<span class="ph"><img src="img/${p.id}.jpg" alt="${esc(p.title)}" loading="lazy" decoding="async" width="800" height="800" style="filter:${FINISH[v] ? FINISH[v][1] : 'none'};${CROPS[crop] || ''}"></span>`;

  /* ---------- Formatting ---------- */
  const fmt = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const priceHTML = n => { const [w, c] = n.toFixed(2).split('.'); return `<span class="price"><sup>$</sup><span class="big">${Number(w).toLocaleString('en-US')}</span><sup>${c}</sup></span>`; };
  const pct = p => p.listPrice ? Math.round((1 - p.price / p.listPrice) * 100) : 0;
  const starPath = 'M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z';
  const starsSVG = r => `<svg viewBox="0 0 100 20" aria-label="${r} out of 5 stars">${[0, 1, 2, 3, 4].map(i => {
    const f = Math.max(0, Math.min(1, r - i));
    return `<g transform="translate(${i * 20} 0)"><clipPath id="c${i}-${Math.round(f * 10)}"><rect width="${f * 20}" height="20"/></clipPath><path d="${starPath}" fill="#fff" stroke="#E39A12" stroke-width="1.2"/><path d="${starPath}" fill="#F5A524" clip-path="url(#c${i}-${Math.round(f * 10)})"/></g>`;
  }).join('')}</svg>`;
  const k = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + 'K' : String(n);
  const addDays = d => { const t = new Date(); t.setDate(t.getDate() + d); return t; };
  const dayName = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const eta = p => p.fast ? `<span class="fast-badge">Fast</span> delivery <b>tomorrow, ${addDays(1).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b>` : `Delivery <b>${addDays(4).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b>`;
  const heartSVG = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  /* ---------- Shared pieces ---------- */
  const card = p => `<article class="card">
    <a class="pic" href="#product-${p.id}" aria-label="${esc(p.title)}">${pic(p)}</a>
    <button class="heart ${S.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Save ${esc(p.title)} to wishlist" aria-pressed="${S.wish.includes(p.id)}">${heartSVG}</button>
    <span class="brand">${esc(p.brand)}</span>
    <a class="title" href="#product-${p.id}">${esc(p.title)}</a>
    <span class="stars">${starsSVG(p.rating)} ${k(p.reviews)}</span>
    <span class="bought">${k(p.bought)}+ bought in past month</span>
    ${pct(p) ? `<span class="deal-tag"><b>${pct(p)}% off</b><span>Limited deal</span></span>` : ''}
    <span class="price-line">${priceHTML(p.price)}${p.listPrice ? `<span class="list">List: ${fmt(p.listPrice)}</span>` : ''}</span>
    <span class="fast">${eta(p)}</span>
    <button class="btn btn-primary btn-sm" data-add="${p.id}">Add to cart</button>
  </article>`;

  const mini = p => `<a class="mini" href="#product-${p.id}">${pic(p)}
    ${pct(p) ? `<span class="deal-tag"><b>${pct(p)}% off</b><span>Deal</span></span>` : ''}
    <div class="price-line" style="margin-top:6px">${priceHTML(p.price)}${p.listPrice ? `<span class="list">${fmt(p.listPrice)}</span>` : ''}</div>
    <p>${esc(p.title)}</p></a>`;

  const shelf = (title, items, link) => `<section class="shelf panel">
    <h2 class="shelf-title">${title}${link ? `<a href="${link[0]}">${link[1]}</a>` : ''}</h2>
    <div class="row-wrap"><button class="row-btn prev" data-scroll="-1" aria-label="Scroll left"><svg viewBox="0 0 24 24" width="22"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>
    <div class="row">${items.map(mini).join('')}</div>
    <button class="row-btn next" data-scroll="1" aria-label="Scroll right"><svg viewBox="0 0 24 24" width="22"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button></div>
  </section>`;

  const emptyArt = (a = '#14C7B4') => `<svg viewBox="0 0 140 110"><ellipse cx="70" cy="100" rx="52" ry="6" fill="#000" opacity=".08"/><path d="M20 30h100l-10 58a6 6 0 0 1-6 5H36a6 6 0 0 1-6-5Z" fill="${a}" opacity=".9"/><path d="M48 30c0-14 10-22 22-22s22 8 22 22" fill="none" stroke="#24123A" stroke-width="5" stroke-linecap="round"/><circle cx="55" cy="58" r="4" fill="#24123A"/><circle cx="85" cy="58" r="4" fill="#24123A"/><path d="M58 76c6-5 18-5 24 0" stroke="#24123A" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

  /* ---------- Views ---------- */
  const HERO = [
    { bg: '#BDEFE8', h: 'Sound that keeps up with you', p: 'Headphones and speakers from Sonora, up to 30% off this week.', cta: ['#cat-electronics', 'Shop audio'], items: ['p01', 'p02'] },
    { bg: '#FFD8C2', h: 'Kitchen upgrades under $40', p: 'Kettles, mugs and bottles that make every morning easier.', cta: ['#cat-home', 'Shop home'], items: ['p12', 'p11'] },
    { bg: '#DCD3FF', h: 'Your desk, finally sorted', p: 'Laptops, keyboards and controllers picked by our team.', cta: ['#cat-computers', 'Shop computers'], items: ['p07', 'p08'] }
  ];

  function home() {
    const tileFor = (title, ids, link) => `<div class="tile"><h3>${title}</h3><div class="tile-grid">${ids.map(id => { const p = P[id]; return `<a href="#product-${id}">${pic(p)}<span>${esc(p.title.split(',')[0].split(' ').slice(0, 3).join(' '))}</span></a>`; }).join('')}</div><a class="link" href="${link[0]}">${link[1]}</a></div>`;
    view.innerHTML = `
      <section class="hero" aria-label="Featured offers">
        <div class="hero-track" id="heroTrack">${HERO.map(s => `<div class="slide" style="background:${s.bg}">
          <div class="slide-text"><h2>${s.h}</h2><p>${s.p}</p><a class="btn btn-dark" href="${s.cta[0]}">${s.cta[1]}</a></div>
          <div class="slide-art">${s.items.map(id => { const p = P[id]; return pic(p); }).join('')}</div></div>`).join('')}</div>
        <button class="hero-nav prev" data-hero="-1" aria-label="Previous offer"><svg viewBox="0 0 24 24" width="34"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>
        <button class="hero-nav next" data-hero="1" aria-label="Next offer"><svg viewBox="0 0 24 24" width="34"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>
      </section>
      <div class="tiles">
        ${tileFor('Top picks in audio', ['p01', 'p02', 'p06', 'p04'], ['#cat-electronics', 'See all electronics'])}
        ${tileFor('Refresh your space', ['p14', 'p13', 'p15', 'p11'], ['#cat-home', 'Shop home and kitchen'])}
        ${tileFor('Get moving', ['p17', 'p22', 'p23', 'p24'], ['#cat-sports', 'Shop sports and outdoors'])}
        <div class="tile"><h3>Today's top deal</h3>${(() => { const p = [...PRODUCTS].sort((a, b) => pct(b) - pct(a))[0]; return `<a href="#product-${p.id}" class="mini">${pic(p)}<span class="deal-tag" style="margin-top:8px"><b>${pct(p)}% off</b><span>Deal of the day</span></span><p>${esc(p.title)}</p></a>`; })()}<a class="link" href="#deals">See all deals</a></div>
      </div>
      ${shelf("Today's deals", PRODUCTS.filter(p => pct(p) >= 20), ['#deals', 'See all deals'])}
      ${shelf('Best sellers in computers', PRODUCTS.filter(p => p.category === 'computers' || p.art === 'gamepad'))}
      ${shelf('Popular books', PRODUCTS.filter(p => p.category === 'books' || p.category === 'toys'))}
      <section class="shelf"><h2 class="shelf-title">Recommended for you</h2>
        <div class="grid">${[...PRODUCTS].sort((a, b) => b.bought - a.bought).slice(0, 10).map(card).join('')}</div></section>`;
  }

  function filtered(base) {
    const f = S.filters;
    let list = base.filter(p =>
      (!f.cats.length || f.cats.includes(p.category)) &&
      (!f.rating || p.rating >= f.rating) &&
      (!f.fast || p.fast) &&
      (!f.brands.length || f.brands.includes(p.brand)) &&
      (!f.price || (() => { const [lo, hi] = f.price.split('-').map(Number); return p.price >= lo && (!hi || p.price < hi); })()));
    const sorts = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating, reviews: (a, b) => b.reviews - a.reviews };
    if (sorts[S.sort]) list = [...list].sort(sorts[S.sort]);
    return list;
  }

  function results(title, base, crumb) {
    const brands = [...new Set(base.map(p => p.brand))].sort();
    const cats = [...new Set(base.map(p => p.category))];
    const list = filtered(base);
    const f = S.filters;
    const prices = [['0-25', 'Under $25'], ['25-50', '$25 to $50'], ['50-100', '$50 to $100'], ['100-300', '$100 to $300'], ['300-', '$300 and above']];
    view.innerHTML = `<div class="wrap">
      <div class="results-bar"><span><b>${list.length}</b> result${list.length === 1 ? '' : 's'} ${crumb}</span>
        <span style="display:flex;gap:8px;align-items:center">
          <button class="btn btn-ghost btn-sm filter-toggle" id="filterToggle" aria-expanded="false">Filters</button>
          <label class="sr" for="sortSel" style="font-size:14px">Sort by</label>
          <select id="sortSel">${[['featured', 'Featured'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['rating', 'Average rating'], ['reviews', 'Most reviews']].map(([v, l]) => `<option value="${v}" ${S.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </span></div>
      <div class="results">
        <aside class="filters" id="filters" aria-label="Filters">
          <h4>Delivery</h4><label><input type="checkbox" data-f="fast" ${f.fast ? 'checked' : ''}> Fast delivery</label>
          ${cats.length > 1 ? `<h4>Department</h4>${cats.map(c => `<label><input type="checkbox" data-f="cats" value="${c}" ${f.cats.includes(c) ? 'checked' : ''}> ${C[c].name}</label>`).join('')}` : ''}
          <h4>Customer reviews</h4>${[4.5, 4, 3].map(r => `<label><input type="radio" name="rating" data-f="rating" value="${r}" ${f.rating === r ? 'checked' : ''}> <span class="stars">${starsSVG(r)}</span> &amp; up</label>`).join('')}
          <h4>Price</h4>${prices.map(([v, l]) => `<label><input type="radio" name="price" data-f="price" value="${v}" ${f.price === v ? 'checked' : ''}> ${l}</label>`).join('')}
          <h4>Brand</h4>${brands.map(b => `<label><input type="checkbox" data-f="brands" value="${esc(b)}" ${f.brands.includes(b) ? 'checked' : ''}> ${esc(b)}</label>`).join('')}
          <button class="btn btn-ghost btn-sm clear" id="clearFilters">Clear all filters</button>
        </aside>
        <section><h1 style="font-size:22px;margin:0 0 12px">${title}</h1>
          ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="panel empty">${emptyArt('#FFB4B6')}<h2>No products match these filters</h2><p>Try removing a filter or searching for something broader.</p><button class="btn btn-primary" id="clearFilters2">Clear filters</button></div>`}
        </section>
      </div></div>`;
  }

  function product(id, v = 0) {
    const p = P[id];
    if (!p) return notFound();
    const dist = [5, 4, 3, 2, 1].map(s => { const base = s === 5 ? 62 : s === 4 ? 21 : s === 3 ? 9 : s === 2 ? 4 : 4; return [s, Math.max(1, Math.round(base + (p.rating - 4.4) * (s >= 4 ? 30 : -10)))]; });
    const tot = dist.reduce((a, [, n]) => a + n, 0);
    const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).concat(PRODUCTS.filter(x => x.category !== p.category && x.brand === p.brand)).slice(0, 10);
    view.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a> › <a href="#cat-${p.category}">${C[p.category].name}</a> › ${esc(p.brand)}</nav>
      <section class="pdp">
        <div class="gallery">
          <div class="thumbs" role="tablist" aria-label="Product images">${CROPS.map((c, i) => `<button role="tab" data-thumb="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Image ${i + 1}">${pic(p, v, i)}</button>`).join('')}</div>
          <div class="main-pic" id="mainPic">${pic(p, v)}</div>
        </div>
        <div class="info">
          <h1>${esc(p.title)}</h1>
          <a class="brand-link" href="#search" data-brand="${esc(p.brand)}">Visit the ${esc(p.brand)} store</a>
          <div class="stars" style="margin-top:6px">${p.rating.toFixed(1)} ${starsSVG(p.rating)} <a class="link" href="#reviews">${p.reviews.toLocaleString()} ratings</a></div>
          <div style="font-size:14px;color:var(--muted);margin-top:2px">${k(p.bought)}+ bought in past month</div>
          <hr>
          ${pct(p) ? `<span class="deal-tag"><b>Limited time deal</b></span>` : ''}
          <div class="price-line" style="margin-top:6px">${pct(p) ? `<span class="save">-${pct(p)}%</span>` : ''}${priceHTML(p.price)}</div>
          ${p.listPrice ? `<div class="list" style="margin-top:4px">List price: ${fmt(p.listPrice)}</div>` : ''}
          <hr>
          <div><b>Finish:</b> <span id="variantName">${FINISH[v][0]}</span>
          <div class="swatches">${FINISH.map(([n], i) => `<button data-variant="${i}" class="${i === v ? 'on' : ''}" aria-label="${n} finish" aria-pressed="${i === v}">${pic(p, i)}</button>`).join('')}</div></div>
          <hr>
          <h3 style="margin:0;font-size:16px">About this item</h3>
          <ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
        </div>
        <aside class="buybox" aria-label="Buy">
          ${priceHTML(p.price)}
          <div style="font-size:14px">${eta(p)}. Order within <b style="color:var(--ok)">5 hrs 20 mins</b>.</div>
          <div style="font-size:14px;color:var(--link)">Deliver to ${esc(S.city)}</div>
          <div class="stock ${p.stock < 10 ? 'low' : ''}">${p.stock < 10 ? `Only ${p.stock} left in stock` : 'In stock'}</div>
          <label>Quantity <select id="qty">${Array.from({ length: Math.min(10, p.stock) }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
          <button class="btn btn-primary btn-block" data-add="${p.id}" data-variant-add>Add to cart</button>
          <button class="btn btn-dark btn-block" id="buyNow">Buy now</button>
          <div class="meta"><span>Ships from</span><span>Bazaarly</span><span>Sold by</span><span>${esc(p.brand)}</span><span>Returns</span><span>30-day refund or replacement</span></div>
          <button class="btn btn-ghost btn-block" data-wish="${p.id}" aria-pressed="${S.wish.includes(p.id)}">${S.wish.includes(p.id) ? 'Saved to wishlist' : 'Add to wishlist'}</button>
        </aside>
      </section>
      ${related.length ? shelf('Customers who viewed this also viewed', related) : ''}
      <section class="shelf panel" id="reviews"><div class="reviews">
        <div><h2 style="margin:0;font-size:21px">Customer reviews</h2>
          <div class="stars" style="font-size:17px;color:var(--ink);margin-top:6px">${starsSVG(p.rating)} ${p.rating.toFixed(1)} out of 5</div>
          <div style="font-size:14px;color:var(--muted)">${p.reviews.toLocaleString()} global ratings</div>
          <div class="histo">${dist.map(([s, n]) => `<div><span>${s} star</span><i><span style="width:${Math.round(n / tot * 100)}%"></span></i><span>${Math.round(n / tot * 100)}%</span></div>`).join('')}</div></div>
        <div><h3 style="margin:0 0 2px">Top reviews</h3><p class="sample-note">Sample reviews written for this demo.</p>
          ${p.reviewList.map(([who, r, h, t], i) => `<div class="review"><div class="who"><span class="avatar">${who[0]}</span>${esc(who)}</div>
          <div class="stars">${starsSVG(r)} <h4>${esc(h)}</h4></div><small>Reviewed on ${addDays(-(i * 9 + 4)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · Verified purchase</small><p>${esc(t)}</p></div>`).join('')}
        </div></div></section>`;
    view.dataset.variant = v;
  }

  function cart() {
    const lines = S.cart.filter(l => P[l.id]);
    const count = lines.reduce((a, l) => a + l.qty, 0);
    const sub = lines.reduce((a, l) => a + P[l.id].price * l.qty, 0);
    const free = 35;
    const line = (l, i, later) => { const p = P[l.id]; return `<div class="line">
      <a href="#product-${p.id}">${pic(p, l.v)}</a>
      <div><h3><a href="#product-${p.id}">${esc(p.title)}</a></h3>
        <div class="ok">${p.stock < 10 ? `Only ${p.stock} left` : 'In stock'}</div>
        <div style="font-size:13px;color:var(--muted)">${p.fast ? 'Eligible for fast delivery' : 'Standard delivery'} · Finish: ${FINISH[l.v || 0][0]}</div>
        <div class="actions">${later ? `<button class="btn btn-ghost btn-sm" data-move="${i}">Move to cart</button><button class="link" data-del-later="${i}">Delete</button>` : `
          <span class="stepper"><button data-dec="${i}" aria-label="Decrease quantity">${l.qty === 1 ? '−' : '−'}</button><span aria-live="polite">${l.qty}</span><button data-inc="${i}" aria-label="Increase quantity">+</button></span>
          <button class="link" data-del="${i}">Delete</button><button class="link" data-later="${i}">Save for later</button>`}</div></div>
      <div class="subtotal-cell" style="text-align:right">${priceHTML(p.price)}</div></div>`; };
    view.innerHTML = `<div class="wrap"><div class="cart-layout">
      <section class="panel cart-list">
        ${lines.length ? `<h1>Shopping cart</h1><div class="sub"><span></span><span>Price</span></div>${lines.map((l, i) => line(l, i)).join('')}
          <div class="subtotal">Subtotal (${count} item${count === 1 ? '' : 's'}): <b>${fmt(sub)}</b></div>`
        : `<div class="empty">${emptyArt()}<h2>Your cart is empty</h2><p>Find something you like and it will show up here.</p><a class="btn btn-primary" href="#deals">Browse today's deals</a></div>`}
      </section>
      <aside class="panel summary">
        ${lines.length ? `<div class="meter" aria-hidden="true"><span style="width:${Math.min(100, sub / free * 100)}%"></span></div>
        <div class="free">${sub >= free ? 'Your order qualifies for free delivery.' : `Add ${fmt(free - sub)} more for free delivery.`}</div>
        <div style="font-size:18px">Subtotal (${count} item${count === 1 ? '' : 's'}): <b>${fmt(sub)}</b></div>
        <a class="btn btn-primary btn-block" href="#checkout">Proceed to checkout</a>` : `<b>Your wishlist</b><p style="margin:0;font-size:14px;color:var(--muted)">${S.wish.length} saved item${S.wish.length === 1 ? '' : 's'}</p><a class="btn btn-ghost" href="#wishlist">Open wishlist</a>`}
      </aside></div>
      ${S.later.length ? `<section class="panel" style="margin-top:18px"><h2 style="margin:0">Saved for later (${S.later.length})</h2>${S.later.map((l, i) => line(l, i, true)).join('')}</section>` : ''}
      ${shelf('Inspired by your browsing', PRODUCTS.filter(p => !lines.some(l => l.id === p.id)).sort((a, b) => b.rating - a.rating).slice(0, 10))}
    </div>`;
  }

  let co = { step: 1, addr: null, speed: 'standard' };
  function checkout() {
    const lines = S.cart.filter(l => P[l.id]);
    if (!lines.length) { location.hash = '#cart'; return; }
    const sub = lines.reduce((a, l) => a + P[l.id].price * l.qty, 0);
    const speeds = { standard: ['Standard delivery', 4, sub >= 35 ? 0 : 4.99], fast: ['Fast delivery', 1, 6.99], pickup: ['Pick up at a Bazaarly point', 2, 0] };
    const [sName, sDays, sCost] = speeds[co.speed];
    const tax = +(sub * 0.05).toFixed(2);
    const total = sub + sCost + tax;
    const a = co.addr || {};
    const fld = (id, label, attrs = '', full) => `<label class="${full ? 'full' : ''}">${label}<input id="${id}" name="${id}" value="${esc(a[id] || '')}" ${attrs}><span class="err" id="${id}-err"></span></label>`;
    view.innerHTML = `<div class="co-head"><h1>Checkout</h1></div><div class="wrap"><div class="checkout"><div>
      <section class="step ${co.step > 1 ? 'done' : ''}"><h2><span>1</span> Delivery address</h2>
        ${co.step > 1 ? `<p style="margin:0">${esc(a.name)}<br>${esc(a.street)}, ${esc(a.city)}<br>${esc(a.phone)}</p><button class="link" style="background:none;border:0;padding:6px 0" data-step="1">Change</button>` : `
        <form class="form" id="addrForm" novalidate>
          ${fld('name', 'Full name', 'autocomplete="name" required', true)}
          ${fld('street', 'Street address', 'autocomplete="street-address" required', true)}
          ${fld('city', 'City', `autocomplete="address-level2" required`)}
          ${fld('region', 'Region or state', 'autocomplete="address-level1"')}
          ${fld('phone', 'Phone number', 'type="tel" autocomplete="tel" required')}
          ${fld('email', 'Email for order updates', 'type="email" autocomplete="email" required')}
          <div class="full"><button class="btn btn-primary" type="submit">Use this address</button></div>
        </form>`}
      </section>
      <section class="step ${co.step > 2 ? 'done' : ''}"><h2><span>2</span> Delivery speed</h2>
        ${co.step === 2 ? `<div class="speed">${Object.entries(speeds).map(([key, [n, d, c]]) => `<label><input type="radio" name="speed" value="${key}" ${co.speed === key ? 'checked' : ''}><span><b>${n}</b><small>Arrives ${dayName(addDays(d))}</small></span><b>${c ? fmt(c) : 'Free'}</b></label>`).join('')}</div>
          <button class="btn btn-primary" style="margin-top:12px" data-step="3">Continue</button>` : co.step > 2 ? `<p style="margin:0">${sName}, arrives ${dayName(addDays(sDays))}</p><button class="link" style="background:none;border:0;padding:6px 0" data-step="2">Change</button>` : ''}
      </section>
      <section class="step"><h2><span>3</span> Payment</h2>
        ${co.step === 3 ? `<div class="pay-demo"><svg viewBox="0 0 48 34" width="48" aria-hidden="true"><rect width="48" height="34" rx="5" fill="#24123A"/><rect y="7" width="48" height="6" fill="#14C7B4"/><rect x="6" y="22" width="18" height="4" rx="2" fill="#fff" opacity=".6"/></svg>
          <div><p><b>Payment is switched off in this demo.</b></p><p style="color:var(--muted);font-size:14px">Bazaarly is a portfolio project, so no card details are asked for and nothing is charged. Placing the order saves it to your order history in this browser.</p></div></div>
          <h3 style="font-size:16px;margin:18px 0 6px">Items</h3>
          ${lines.map(l => { const p = P[l.id]; return `<div class="order-line">${pic(p, l.v)}<div><b style="font-weight:500">${esc(p.title)}</b><div style="font-size:14px;color:var(--muted)">Qty ${l.qty} · ${fmt(p.price * l.qty)}</div></div></div>`; }).join('')}` : ''}
      </section></div>
      <aside class="panel summary">
        <button class="btn btn-primary btn-block" id="placeOrder" ${co.step < 3 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>Place your order</button>
        <p style="font-size:12px;color:var(--muted);margin:0">Demo order. No payment is taken.</p>
        <h3 style="margin:0;font-size:17px">Order summary</h3>
        <div class="summary-rows"><span>Items (${lines.reduce((x, l) => x + l.qty, 0)})</span><span>${fmt(sub)}</span>
          <span>Delivery</span><span>${sCost ? fmt(sCost) : 'Free'}</span><span>Estimated tax (5%)</span><span>${fmt(tax)}</span>
          <span class="total">Order total</span><span class="total">${fmt(total)}</span></div>
      </aside></div></div>`;
    view.dataset.total = total;
  }

  function placeOrder() {
    const lines = S.cart.filter(l => P[l.id]);
    const sub = lines.reduce((a, l) => a + P[l.id].price * l.qty, 0);
    const id = 'BZ-' + Math.floor(Date.now() / 1000).toString(36).toUpperCase().slice(-6) + '-' + String(Math.floor(Math.random() * 900 + 100));
    const days = { standard: 4, fast: 1, pickup: 2 }[co.speed];
    const o = { id, date: Date.now(), items: lines, total: +view.dataset.total, sub, addr: co.addr, speed: co.speed, eta: addDays(days).getTime() };
    S.orders.unshift(o); S.cart = []; persist(); updateCount();
    co = { step: 1, addr: co.addr, speed: 'standard' };
    location.hash = '#done-' + id;
  }

  function done(id) {
    const o = S.orders.find(x => x.id === id);
    if (!o) return notFound();
    view.innerHTML = `<div class="wrap"><div class="done-box">
      <h1>Order placed, thank you</h1>
      <p>Confirmation will be sent to <b>${esc(o.addr.email)}</b> (not really, this is a demo).</p>
      <p>Order number <b>${o.id}</b> · Arriving <b>${dayName(new Date(o.eta))}</b> · Total <b>${fmt(o.total)}</b></p>
      <div class="done-items">${o.items.map(l => pic(P[l.id], l.v)).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="#orders">Review your orders</a><a class="btn btn-ghost" href="#home">Continue shopping</a></div>
    </div></div>`;
  }

  function orders() {
    view.innerHTML = `<div class="wrap" style="max-width:1000px;margin:0 auto"><h1 style="font-size:28px;font-weight:600">Your orders</h1>
      ${S.orders.length ? S.orders.map(o => `<article class="order">
        <div class="order-head"><span>Order placed<b>${new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</b></span><span>Total<b>${fmt(o.total)}</b></span><span>Ship to<b>${esc(o.addr.name)}</b></span><span class="id">Order #<b>${o.id}</b></span></div>
        <div class="order-body"><h3>${o.eta > Date.now() ? 'Arriving ' + dayName(new Date(o.eta)) : 'Delivered'}</h3>
          ${o.items.map(l => { const p = P[l.id]; return p ? `<div class="order-line">${pic(p, l.v)}<div><a class="link" href="#product-${p.id}">${esc(p.title)}</a><div style="font-size:14px;color:var(--muted)">Qty ${l.qty}</div><button class="btn btn-ghost btn-sm" style="margin-top:6px" data-add="${p.id}">Buy it again</button></div></div>` : ''; }).join('')}
        </div></article>`).join('') : `<div class="panel empty">${emptyArt('#C8B8FF')}<h2>No orders yet</h2><p>Orders you place in this demo are saved in this browser and listed here.</p><a class="btn btn-primary" href="#home">Start shopping</a></div>`}
    </div>`;
  }

  function wishlist() {
    const list = S.wish.map(id => P[id]).filter(Boolean);
    view.innerHTML = `<div class="wrap"><h1 style="font-size:28px;font-weight:600;margin-top:0">Your wishlist</h1>
      ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="panel empty">${emptyArt('#FFB4B6')}<h2>Nothing saved yet</h2><p>Tap the heart on any product to keep it here for later.</p><a class="btn btn-primary" href="#home">Explore products</a></div>`}</div>`;
  }

  function notFound() {
    view.innerHTML = `<div class="wrap"><div class="panel empty">${emptyArt('#FFD166')}<h2>We couldn't find that page</h2><p>The link may be old. Try searching or head back to the home page.</p><a class="btn btn-primary" href="#home">Go to home page</a></div></div>`;
  }

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.slice(1) || 'home';
    document.querySelectorAll('.sub-nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h));
    if (h === 'home') home();
    else if (h === 'deals') results("Today's deals", PRODUCTS.filter(p => pct(p) > 0), 'in deals');
    else if (h.startsWith('cat-') && C[h.slice(4)]) results(C[h.slice(4)].name, PRODUCTS.filter(p => p.category === h.slice(4)), 'in ' + C[h.slice(4)].name);
    else if (h === 'search') {
      const q = S.query.trim().toLowerCase();
      const words = q.split(/\s+/).filter(Boolean);
      const base = PRODUCTS.filter(p => (!S.qcat || p.category === S.qcat) && words.every(w => (p.title + ' ' + p.brand + ' ' + C[p.category].name + ' ' + p.art).toLowerCase().includes(w)));
      results(q ? `Results for “${esc(S.query.trim())}”` : 'All products', base, q ? `for <b>“${esc(S.query.trim())}”</b>` : '');
    }
    else if (h.startsWith('product-')) product(h.slice(8));
    else if (h === 'cart') cart();
    else if (h === 'checkout') checkout();
    else if (h === 'orders') orders();
    else if (h === 'wishlist') wishlist();
    else if (h.startsWith('done-')) done(h.slice(5));
    else notFound();
    window.scrollTo(0, 0);
  }

  /* ---------- Actions ---------- */
  const countEl = $('#cartCount');
  function updateCount() { countEl.textContent = S.cart.reduce((a, l) => a + l.qty, 0); countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); }
  let toastTimer;
  function toast(html) { const t = $('#toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200); }
  function addToCart(id, qty = 1, v = 0) {
    const l = S.cart.find(x => x.id === id && (x.v || 0) === v);
    if (l) l.qty = Math.min(10, l.qty + qty); else S.cart.push({ id, qty, v });
    persist(); updateCount();
    toast(`<span>Added to cart: ${esc(P[id].title.split(',')[0])}</span><a href="#cart">View cart</a>`);
  }
  const resetFilters = () => { S.filters = { cats: [], rating: 0, price: '', fast: false, brands: [] }; };

  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    const d = t.dataset;
    if (d.add) {
      const onPdp = 'variantAdd' in d;
      addToCart(d.add, onPdp ? +$('#qty').value : 1, onPdp ? +(view.dataset.variant || 0) : 0);
    }
    else if (d.wish) {
      const i = S.wish.indexOf(d.wish);
      i >= 0 ? S.wish.splice(i, 1) : S.wish.push(d.wish);
      persist();
      const on = i < 0;
      document.querySelectorAll(`[data-wish="${d.wish}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) b.textContent = on ? 'Saved to wishlist' : 'Add to wishlist'; });
      toast(on ? 'Saved to your wishlist <a href="#wishlist">View</a>' : 'Removed from your wishlist');
      if (location.hash === '#wishlist' && !on) wishlist();
    }
    else if (d.variant !== undefined) { const y = scrollY; product(location.hash.slice(9), +d.variant); scrollTo(0, y); }
    else if (d.thumb !== undefined) {
      document.querySelectorAll('.thumbs button').forEach(b => b.classList.toggle('on', b === t));
      $('#mainPic').innerHTML = t.innerHTML;
    }
    else if (d.inc !== undefined) { const l = S.cart[+d.inc]; l.qty = Math.min(10, l.qty + 1); persist(); updateCount(); cart(); }
    else if (d.dec !== undefined) { const l = S.cart[+d.dec]; l.qty--; if (!l.qty) S.cart.splice(+d.dec, 1); persist(); updateCount(); cart(); }
    else if (d.del !== undefined) { S.cart.splice(+d.del, 1); persist(); updateCount(); cart(); }
    else if (d.later !== undefined) { S.later.push(...S.cart.splice(+d.later, 1)); persist(); updateCount(); cart(); }
    else if (d.move !== undefined) { S.cart.push(...S.later.splice(+d.move, 1)); persist(); updateCount(); cart(); }
    else if (d.delLater !== undefined) { S.later.splice(+d.delLater, 1); persist(); cart(); }
    else if (d.scroll) { const row = t.parentElement.querySelector('.row'); row.scrollBy({ left: +d.scroll * row.clientWidth * .8, behavior: 'smooth' }); }
    else if (d.hero) { const tr = $('#heroTrack'); tr.scrollBy({ left: +d.hero * tr.clientWidth, behavior: 'smooth' }); }
    else if (d.step) { co.step = +d.step; checkout(); }
    else if (d.brand) { e.preventDefault(); S.query = ''; S.qcat = ''; resetFilters(); S.filters.brands = [d.brand]; location.hash === '#search' ? route() : (location.hash = '#search'); }
    else if (t.id === 'buyNow') { addToCart(location.hash.slice(9), +$('#qty').value, +(view.dataset.variant || 0)); location.hash = '#checkout'; }
    else if (t.id === 'placeOrder' && co.step === 3) placeOrder();
    else if (t.id === 'clearFilters' || t.id === 'clearFilters2') { resetFilters(); route(); }
    else if (t.id === 'filterToggle') { const f = $('#filters'); f.classList.toggle('open'); t.setAttribute('aria-expanded', f.classList.contains('open')); }
    else if (t.id === 'menuBtn') openDrawer(true);
    else if (t.id === 'drawerClose') openDrawer(false);
    else if (t.id === 'toTop') scrollTo({ top: 0, behavior: 'smooth' });
    else if (t.id === 'deliverBtn') cityModal();
    else if (t.closest('.drawer') && t.tagName === 'A') openDrawer(false);
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'sortSel') { S.sort = t.value; route(); }
    else if (t.dataset.f) {
      const f = t.dataset.f;
      if (f === 'fast') S.filters.fast = t.checked;
      else if (f === 'rating') S.filters.rating = +t.value;
      else if (f === 'price') S.filters.price = t.value;
      else { const arr = S.filters[f]; t.checked ? arr.push(t.value) : arr.splice(arr.indexOf(t.value), 1); }
      const open = $('#filters').classList.contains('open');
      const y = scrollY; route(); scrollTo(0, y);
      if (open) $('#filters').classList.add('open');
    }
    else if (t.name === 'speed') { co.speed = t.value; checkout(); }
  });

  document.addEventListener('submit', e => {
    if (e.target.id === 'addrForm') {
      e.preventDefault();
      const f = e.target, data = Object.fromEntries(new FormData(f));
      const rules = { name: v => v.trim().length > 1 || 'Enter your full name.', street: v => v.trim().length > 3 || 'Enter a street address.', city: v => v.trim().length > 1 || 'Enter a city.', phone: v => /^[+\d][\d\s-]{6,}$/.test(v.trim()) || 'Enter a phone number with at least 7 digits.', email: v => /^\S+@\S+\.\S+$/.test(v.trim()) || 'Enter an email address like name@example.com.' };
      let first = null;
      for (const [k2, test] of Object.entries(rules)) {
        const r = test(data[k2] || ''), inp = f.querySelector('#' + k2), err = f.querySelector('#' + k2 + '-err');
        const bad = r !== true; inp.setAttribute('aria-invalid', bad); err.textContent = bad ? r : '';
        if (bad && !first) first = inp;
      }
      if (first) { first.focus(); return; }
      co.addr = data; co.step = 2; checkout();
    }
  });

  /* Drawer & city modal */
  function openDrawer(open) { const d = $('#drawer'); d.classList.toggle('open', open); d.setAttribute('aria-hidden', !open); if (open) $('#drawerClose').focus(); }
  $('#drawer').addEventListener('click', e => { if (e.target.id === 'drawer') openDrawer(false); });
  function cityModal() {
    const m = $('#modal');
    const cities = ['Accra', 'Kumasi', 'Lagos', 'Nairobi', 'London', 'New York', 'Toronto', 'Berlin'];
    m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="mh"><h2 id="mh">Choose your location</h2><p>Delivery dates and options depend on where you are.</p>
      <div class="cities">${cities.map(c => `<button class="btn ${c === S.city ? 'btn-primary' : 'btn-ghost'} btn-sm" data-city="${c}">${c}</button>`).join('')}</div>
      <div class="row-btns"><button class="btn btn-ghost btn-sm" data-close>Close</button></div></div>`;
    m.hidden = false; m.querySelector('button').focus();
  }
  $('#modal').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target.id === 'modal' || (b && 'close' in b.dataset)) $('#modal').hidden = true;
    else if (b && b.dataset.city) { S.city = b.dataset.city; persist(); $('#deliverCity').textContent = S.city; $('#modal').hidden = true; toast('Delivering to ' + esc(S.city)); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { openDrawer(false); $('#modal').hidden = true; $('#suggest').hidden = true; }
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#searchInput').focus(); }
  });

  /* Search with suggestions */
  const input = $('#searchInput'), sug = $('#suggest');
  let sel = -1;
  $('#searchCat').innerHTML = '<option value="">All</option>' + CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    sel = -1;
    if (!q) { sug.hidden = true; return; }
    const hits = PRODUCTS.filter(p => (p.title + ' ' + p.brand).toLowerCase().includes(q)).slice(0, 6);
    sug.innerHTML = hits.map((p, i) => `<li role="option" data-id="${p.id}" aria-selected="false">${esc(p.title.split(',')[0])}<small>${C[p.category].name}</small></li>`).join('') || `<li aria-disabled="true">No matches. Press Enter to search anyway.</li>`;
    sug.hidden = false;
  });
  input.addEventListener('keydown', e => {
    const items = [...sug.querySelectorAll('li[data-id]')];
    if (!items.length || sug.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((li, i) => li.setAttribute('aria-selected', i === sel));
    } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); sug.hidden = true; location.hash = '#product-' + items[sel].dataset.id; }
  });
  sug.addEventListener('mousedown', e => { const li = e.target.closest('li[data-id]'); if (li) { e.preventDefault(); sug.hidden = true; input.value = ''; location.hash = '#product-' + li.dataset.id; } });
  input.addEventListener('blur', () => setTimeout(() => sug.hidden = true, 120));
  $('#searchForm').addEventListener('submit', e => {
    e.preventDefault(); sug.hidden = true;
    S.query = input.value; S.qcat = $('#searchCat').value; resetFilters();
    location.hash === '#search' ? route() : (location.hash = '#search');
  });

  /* Navigation lists */
  $('#subNav').innerHTML = `<a href="#deals" class="deal">Today's deals</a>` + CATEGORIES.map(c => `<a href="#cat-${c.id}">${c.name}</a>`).join('') + `<a href="#orders">Your orders</a>`;
  $('#drawerCats').innerHTML = CATEGORIES.map(c => `<li><a href="#cat-${c.id}">${c.name}</a></li>`).join('');
  $('#deliverCity').textContent = S.city;

  /* Hero auto-advance, paused on hover or when motion is reduced */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;
  document.addEventListener('mouseover', e => { paused = !!e.target.closest('.hero'); });
  setInterval(() => {
    const tr = document.getElementById('heroTrack');
    if (!tr || paused || reduce || document.hidden) return;
    const atEnd = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 5;
    tr.scrollTo({ left: atEnd ? 0 : tr.scrollLeft + tr.clientWidth, behavior: 'smooth' });
  }, 6000);

  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#checkout')) co.step = co.addr ? Math.min(co.step, 1) : 1; route(); });
  countEl.textContent = S.cart.reduce((a, l) => a + l.qty, 0);
  route();
}
