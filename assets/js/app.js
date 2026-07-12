/* ============================================================
   GPD Classic Booty — Core app (shared across every page)
   ============================================================ */
(function () {
  const GPD = window.GPD;

  /* ---------------- Storage helpers ---------------- */
  GPD.store = {
    get(key, fallback) {
      try { const v = localStorage.getItem("gpd_" + key); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(key, val) { localStorage.setItem("gpd_" + key, JSON.stringify(val)); }
  };

  /* Products = catalog defaults + admin overrides/additions */
  GPD.getProducts = function () {
    const overrides = GPD.store.get("admin_products", null);
    if (!overrides) return GPD.PRODUCTS.slice();
    const map = new Map(GPD.PRODUCTS.map(p => [p.id, p]));
    overrides.forEach(o => map.set(o.id, Object.assign({}, map.get(o.id) || {}, o)));
    return [...map.values()].filter(p => !p.deleted);
  };
  GPD.getProduct = id => GPD.getProducts().find(p => p.id === id);

  /* ---------------- Currency & language ---------------- */
  GPD.currency = () => GPD.store.get("currency", "USD");
  GPD.lang = () => GPD.store.get("lang", "en");
  GPD.t = key => (GPD.I18N[GPD.lang()] || GPD.I18N.en)[key] || GPD.I18N.en[key] || key;
  GPD.money = function (usd) {
    const c = GPD.CURRENCIES[GPD.currency()] || GPD.CURRENCIES.USD;
    const v = usd * c.rate;
    const num = v >= 1000 ? Math.round(v).toLocaleString() : (Math.round(v * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: v % 1 ? 2 : 0 });
    return c.symbol + num;
  };

  /* ---------------- Cart ---------------- */
  GPD.cart = {
    items: () => GPD.store.get("cart", []),
    save(items) { GPD.store.set("cart", items); GPD.updateBadges(); },
    add(id, qty = 1, size = null, color = null, silent = false) {
      const p = GPD.getProduct(id); if (!p) return;
      const items = this.items();
      const key = id + "|" + (size || "") + "|" + (color || "");
      const found = items.find(i => i.key === key);
      if (found) found.qty += qty;
      else items.push({ key, id, qty, size: size || (p.sizes && p.sizes[0]), color: color || (p.colors && p.colors[0]) });
      this.save(items);
      if (!silent) GPD.toast(`<span class="gold">✓</span> ${p.name} added to cart`);
    },
    setQty(key, qty) {
      let items = this.items();
      if (qty <= 0) items = items.filter(i => i.key !== key);
      else { const it = items.find(i => i.key === key); if (it) it.qty = qty; }
      this.save(items);
    },
    remove(key) { this.save(this.items().filter(i => i.key !== key)); },
    clear() { this.save([]); },
    count() { return this.items().reduce((n, i) => n + i.qty, 0); },
    subtotal() {
      return this.items().reduce((s, i) => {
        const p = GPD.getProduct(i.id); return s + (p ? p.price * i.qty : 0);
      }, 0);
    }
  };

  /* ---------------- Wishlist & compare ---------------- */
  GPD.wishlist = {
    ids: () => GPD.store.get("wishlist", []),
    has(id) { return this.ids().includes(id); },
    toggle(id) {
      let ids = this.ids();
      const p = GPD.getProduct(id);
      if (ids.includes(id)) { ids = ids.filter(x => x !== id); GPD.toast(`${p ? p.name : "Item"} removed from wishlist`); }
      else { ids.push(id); GPD.toast(`<span class="gold">♥</span> ${p ? p.name : "Item"} saved to wishlist`); }
      GPD.store.set("wishlist", ids); GPD.updateBadges();
    }
  };
  GPD.compare = {
    ids: () => GPD.store.get("compare", []),
    toggle(id) {
      let ids = this.ids();
      if (ids.includes(id)) { ids = ids.filter(x => x !== id); GPD.toast("Removed from compare"); }
      else if (ids.length >= 4) { GPD.toast("Compare holds up to 4 products"); return; }
      else { ids.push(id); GPD.toast(`Added to compare (${ids.length}/4) — <a href="compare.html" style="color:var(--gold-light);text-decoration:underline">view</a>`); }
      GPD.store.set("compare", ids);
    }
  };

  /* Recently viewed */
  GPD.recentlyViewed = {
    track(id) {
      let ids = GPD.store.get("recent", []).filter(x => x !== id);
      ids.unshift(id); GPD.store.set("recent", ids.slice(0, 8));
    },
    ids: () => GPD.store.get("recent", [])
  };

  /* "AI" recommendations: score by shared category/tags with cart,
     wishlist and browsing history, weighted by rating. */
  GPD.recommend = function (limit = 4, excludeIds = []) {
    const signals = new Map();
    const bump = (p, w) => { if (!p) return; signals.set(p.category, (signals.get(p.category) || 0) + w); (p.tags || []).forEach(t => signals.set("t:" + t, (signals.get("t:" + t) || 0) + w * 0.6)); };
    GPD.cart.items().forEach(i => bump(GPD.getProduct(i.id), 3));
    GPD.wishlist.ids().forEach(id => bump(GPD.getProduct(id), 2));
    GPD.recentlyViewed.ids().forEach(id => bump(GPD.getProduct(id), 1));
    const seen = new Set([...excludeIds, ...GPD.cart.items().map(i => i.id)]);
    return GPD.getProducts()
      .filter(p => !seen.has(p.id))
      .map(p => {
        let score = p.rating + (p.badge === "best" ? 1 : 0);
        score += (signals.get(p.category) || 0);
        (p.tags || []).forEach(t => score += (signals.get("t:" + t) || 0));
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit).map(x => x.p);
  };

  /* ---------------- Auth (client demo) ---------------- */
  GPD.auth = {
    users: () => GPD.store.get("users", []),
    current: () => GPD.store.get("session", null),
    hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "h" + h.toString(36); },
    register(name, email, password, referral) {
      const users = this.users();
      if (users.find(u => u.email === email.toLowerCase())) return { error: "An account with this email already exists." };
      const user = {
        name, email: email.toLowerCase(), pass: this.hash(password),
        joined: new Date().toISOString().slice(0, 10),
        points: referral ? 50 : 0,
        refCode: "GPD-" + name.split(" ")[0].toUpperCase().slice(0, 6) + Math.floor(100 + Math.random() * 900),
        addresses: []
      };
      users.push(user); GPD.store.set("users", users);
      GPD.store.set("session", user.email);
      return { user };
    },
    login(email, password) {
      const u = this.users().find(u => u.email === email.toLowerCase());
      if (!u || u.pass !== this.hash(password)) return { error: "Invalid email or password." };
      GPD.store.set("session", u.email);
      return { user: u };
    },
    logout() { GPD.store.set("session", null); },
    user() { const e = this.current(); return e ? this.users().find(u => u.email === e) : null; },
    update(patch) {
      const users = this.users(); const e = this.current();
      const i = users.findIndex(u => u.email === e);
      if (i > -1) { users[i] = Object.assign(users[i], patch); GPD.store.set("users", users); }
      return users[i];
    }
  };

  /* Orders */
  GPD.orders = {
    all: () => [...GPD.SEED_ORDERS, ...GPD.store.get("orders", [])],
    mine() { const u = GPD.auth.user(); return u ? this.all().filter(o => o.email === u.email) : GPD.store.get("orders", []); },
    place(order) {
      const orders = GPD.store.get("orders", []);
      order.id = "GPD-" + (100300 + orders.length + Math.floor(Math.random() * 40));
      order.date = new Date().toISOString().slice(0, 10);
      order.status = "processing";
      orders.push(order); GPD.store.set("orders", orders);
      const u = GPD.auth.user();
      if (u) GPD.auth.update({ points: (u.points || 0) + Math.floor(order.total) });
      return order;
    },
    setStatus(id, status) {
      const orders = GPD.store.get("orders", []);
      const o = orders.find(o => o.id === id);
      if (o) { o.status = status; GPD.store.set("orders", orders); return true; }
      // seed orders: keep status overrides separately
      const ov = GPD.store.get("seed_status", {}); ov[id] = status; GPD.store.set("seed_status", ov);
      return true;
    },
    statusOf(o) { const ov = GPD.store.get("seed_status", {}); return ov[o.id] || o.status; }
  };

  /* ---------------- UI: toast ---------------- */
  GPD.toast = function (html, ms = 2600) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const el = document.createElement("div");
    el.className = "toast"; el.innerHTML = html;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 320); }, ms);
  };

  /* ---------------- Header & footer ---------------- */
  const NAV = () => [
    ["index.html", GPD.t("home")], ["shop.html", GPD.t("shop")], ["lookbook.html", GPD.t("lookbook")],
    ["blog.html", GPD.t("blog")], ["about.html", GPD.t("about")], ["contact.html", GPD.t("contact")]
  ];
  const ICONS = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2C10.5 3.5 9.3 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
    bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l1.5 14h-15L6 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
  };

  GPD.renderHeader = function () {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    const page = location.pathname.split("/").pop() || "index.html";
    mount.innerHTML = `
      <div class="announce">${GPD.t("freeShipBanner")} · <b>Flash Sale ends tonight!</b></div>
      <header class="site-header">
        <div class="header-inner">
          <button class="icon-btn hamburger" id="nav-open" aria-label="Menu">${ICONS.menu}</button>
          <a class="logo" href="index.html" aria-label="GPD Classic Booty home"><img src="assets/img/logo.svg" alt="GPD Classic Booty"></a>
          <nav class="main-nav" aria-label="Main">
            ${NAV().map(([href, label]) => `<a href="${href}" class="${page === href ? "active" : ""}">${label}</a>`).join("")}
          </nav>
          <div class="header-actions">
            <select class="pill-select" id="currency-select" aria-label="Currency">
              ${Object.keys(GPD.CURRENCIES).map(c => `<option ${c === GPD.currency() ? "selected" : ""}>${c}</option>`).join("")}
            </select>
            <select class="pill-select lang" id="lang-select" aria-label="Language">
              <option value="en" ${GPD.lang() === "en" ? "selected" : ""}>EN</option>
              <option value="fr" ${GPD.lang() === "fr" ? "selected" : ""}>FR</option>
            </select>
            <button class="icon-btn" id="search-open" aria-label="Search">${ICONS.search}</button>
            <a class="icon-btn" href="wishlist.html" aria-label="${GPD.t("wishlist")}">${ICONS.heart}<span class="badge" id="wish-badge">0</span></a>
            <a class="icon-btn" href="account.html" aria-label="${GPD.t("account")}">${ICONS.user}</a>
            <a class="icon-btn" href="cart.html" aria-label="${GPD.t("cart")}">${ICONS.bag}<span class="badge" id="cart-badge">0</span></a>
          </div>
        </div>
      </header>
      <nav class="drawer" id="nav-drawer" aria-label="Mobile">
        <a class="logo" href="index.html" style="padding:0 0 14px;border:none"><img src="assets/img/logo.svg" alt="GPD Classic Booty" style="height:40px"></a>
        ${NAV().map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
        <a href="shop.html?cat=mens-clothing">Men</a>
        <a href="shop.html?cat=womens-clothing">Women</a>
        <a href="shop.html?cat=sneakers">Sneakers</a>
        <a href="account.html">${GPD.t("account")}</a>
        <a href="faq.html">FAQ</a>
        <div style="display:flex;gap:10px;padding:16px 8px">
          <select class="pill-select" id="currency-select-m" aria-label="Currency">
            ${Object.keys(GPD.CURRENCIES).map(c => `<option ${c === GPD.currency() ? "selected" : ""}>${c}</option>`).join("")}
          </select>
          <select class="pill-select" id="lang-select-m" aria-label="Language">
            <option value="en" ${GPD.lang() === "en" ? "selected" : ""}>English</option>
            <option value="fr" ${GPD.lang() === "fr" ? "selected" : ""}>Français</option>
          </select>
        </div>
      </nav>
      <div class="scrim" id="nav-scrim"></div>
      <div class="search-overlay" id="search-overlay" role="dialog" aria-label="Search">
        <div class="search-panel">
          <input type="search" id="search-input" placeholder="${GPD.t("search")}" autocomplete="off">
          <div class="search-results" id="search-results"></div>
        </div>
      </div>`;

    document.getElementById("nav-open").onclick = () => { document.getElementById("nav-drawer").classList.add("open"); document.getElementById("nav-scrim").classList.add("show"); };
    document.getElementById("nav-scrim").onclick = () => { document.getElementById("nav-drawer").classList.remove("open"); document.getElementById("nav-scrim").classList.remove("show"); };
    ["currency-select", "currency-select-m"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.onchange = e => { GPD.store.set("currency", e.target.value); location.reload(); };
    });
    ["lang-select", "lang-select-m"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.onchange = e => { GPD.store.set("lang", e.target.value); location.reload(); };
    });

    const overlay = document.getElementById("search-overlay");
    document.getElementById("search-open").onclick = () => { overlay.classList.add("open"); document.getElementById("search-input").focus(); };
    overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("open"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") overlay.classList.remove("open"); });
    document.getElementById("search-input").addEventListener("input", e => {
      const q = e.target.value.trim().toLowerCase();
      const box = document.getElementById("search-results");
      if (q.length < 2) { box.innerHTML = ""; return; }
      const hits = GPD.getProducts().filter(p =>
        p.name.toLowerCase().includes(q) || p.category.includes(q) || (p.tags || []).some(t => t.includes(q))
      ).slice(0, 7);
      box.innerHTML = hits.length ? hits.map(p => `
        <a class="search-hit" href="product.html?id=${p.id}">
          <img src="${GPD.productImage(p)}" alt="">
          <div><b>${p.name}</b><br><small class="muted">${GPD.catName(p.category)}</small></div>
          <span class="price">${GPD.money(p.price)}</span>
        </a>`).join("")
        : `<div style="padding:18px" class="muted">No products match “${e.target.value}”.</div>`;
    });
    GPD.updateBadges();
  };

  GPD.catName = id => (GPD.CATEGORIES.find(c => c.id === id) || {}).name || id;

  GPD.updateBadges = function () {
    const cb = document.getElementById("cart-badge"); if (cb) cb.textContent = GPD.cart.count();
    const wb = document.getElementById("wish-badge"); if (wb) wb.textContent = GPD.wishlist.ids().length;
  };

  GPD.renderFooter = function () {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    mount.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <img src="assets/img/logo.svg" alt="GPD Classic Booty" style="height:46px;filter:invert(1) brightness(1.4)">
            <p>Luxury fashion & lifestyle from Monrovia to the world. Clothing, shoes, bags, watches, jewelry & beauty — curated with a golden touch.</p>
            <div class="footer-social">
              <a href="#" aria-label="Instagram"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
              <a href="#" aria-label="Facebook"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3h-3a4 4 0 0 0-4 4v3H4v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/></svg></a>
              <a href="#" aria-label="TikTok"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12a4 4 0 1 0 4 4V4c.5 2.5 2.5 4.5 5 5"/></svg></a>
              <a href="#" aria-label="X"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 4 16 16M20 4 4 20"/></svg></a>
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <a href="shop.html?cat=mens-clothing">Men's Clothing</a>
            <a href="shop.html?cat=womens-clothing">Women's Clothing</a>
            <a href="shop.html?cat=sneakers">Sneakers</a>
            <a href="shop.html?cat=watches">Watches</a>
            <a href="shop.html?cat=jewelry">Jewelry</a>
            <a href="shop.html?cat=beauty">Beauty</a>
          </div>
          <div>
            <h4>Company</h4>
            <a href="about.html">About Us</a>
            <a href="careers.html">Careers</a>
            <a href="blog.html">Blog</a>
            <a href="lookbook.html">Lookbook</a>
            <a href="contact.html">Contact</a>
          </div>
          <div>
            <h4>Help</h4>
            <a href="faq.html">FAQ</a>
            <a href="shipping-policy.html">Shipping Policy</a>
            <a href="returns.html">Returns & Refunds</a>
            <a href="privacy.html">Privacy Policy</a>
            <a href="terms.html">Terms & Conditions</a>
            <a href="admin.html">Admin Login</a>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="mailto:hello@gpdclassicbooty.com">hello@gpdclassicbooty.com</a>
            <a href="tel:+231770000000">+231 77 000 0000</a>
            <a href="#">Broad Street, Monrovia, Liberia</a>
            <h4 style="margin-top:22px">We Accept</h4>
            <div class="pay-logos">
              <span class="pay-logo">VISA</span><span class="pay-logo">Mastercard</span>
              <span class="pay-logo">PayPal</span><span class="pay-logo">Stripe</span>
              <span class="pay-logo">MTN MoMo</span><span class="pay-logo">Orange Money</span>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} GPD Classic Booty. All rights reserved.</span>
          <span>Secure SSL Checkout 🔒 · Monrovia, Liberia 🇱🇷</span>
        </div>
      </div>
    </footer>`;
  };

  /* ---------------- Product card ---------------- */
  GPD.stars = function (rating, reviews) {
    const full = Math.round(rating);
    return `<span class="stars">${"★".repeat(full)}<span class="muted">${"★".repeat(5 - full)}</span>${reviews != null ? `<small>${rating.toFixed(1)} (${reviews})</small>` : ""}</span>`;
  };

  GPD.productCard = function (p) {
    const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const badge = p.badge === "sale" ? `<span class="pc-badge sale">-${off}%</span>`
      : p.badge === "new" ? `<span class="pc-badge new">New</span>`
      : p.badge === "best" ? `<span class="pc-badge">Best Seller</span>` : "";
    return `
    <article class="product-card" data-id="${p.id}">
      <div class="pc-media">
        ${badge}
        <a href="product.html?id=${p.id}"><img src="${GPD.productImage(p)}" alt="${p.name}" loading="lazy"></a>
        <div class="pc-actions">
          <button data-act="wish" class="${GPD.wishlist.has(p.id) ? "active" : ""}" aria-label="Add to wishlist" title="Wishlist">♥</button>
          <button data-act="quick" aria-label="Quick view" title="Quick view">👁</button>
          <button data-act="compare" aria-label="Compare" title="Compare">⇄</button>
        </div>
        <button class="btn btn-primary btn-sm btn-block pc-quickadd" data-act="add">${GPD.t("addToCart")}</button>
      </div>
      <div class="pc-body">
        <span class="pc-cat">${GPD.catName(p.category)}</span>
        <a class="pc-name" href="product.html?id=${p.id}">${p.name}</a>
        ${GPD.stars(p.rating, p.reviews)}
        <div class="pc-price">
          <span class="now">${GPD.money(p.price)}</span>
          ${p.oldPrice ? `<span class="was">${GPD.money(p.oldPrice)}</span><span class="off">-${off}%</span>` : ""}
        </div>
        <span class="pc-desc">${(p.desc || "").split(".")[0]}.</span>
      </div>
    </article>`;
  };

  /* Delegate card action clicks anywhere on the page */
  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const card = btn.closest("[data-id]");
    if (!card) return;
    const id = card.dataset.id;
    const act = btn.dataset.act;
    if (act === "add") GPD.cart.add(id);
    if (act === "wish") { GPD.wishlist.toggle(id); btn.classList.toggle("active", GPD.wishlist.has(id)); }
    if (act === "compare") GPD.compare.toggle(id);
    if (act === "quick") GPD.quickView(id);
  });

  /* ---------------- Quick view modal ---------------- */
  GPD.quickView = function (id) {
    const p = GPD.getProduct(id); if (!p) return;
    let modal = document.getElementById("qv-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal"; modal.id = "qv-modal";
      modal.innerHTML = `<div class="modal-backdrop"></div><div class="modal-box"><button class="modal-close" aria-label="Close">✕</button><div id="qv-content"></div></div>`;
      document.body.appendChild(modal);
      modal.querySelector(".modal-backdrop").onclick = () => modal.classList.remove("open");
      modal.querySelector(".modal-close").onclick = () => modal.classList.remove("open");
    }
    const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    modal.querySelector("#qv-content").innerHTML = `
      <div class="qv-grid" data-id="${p.id}">
        <div class="qv-media"><img src="${GPD.productImage(p)}" alt="${p.name}"></div>
        <div class="qv-body">
          <span class="pc-cat">${GPD.catName(p.category)}</span>
          <h2 style="font-size:1.5rem;margin:.3em 0">${p.name}</h2>
          ${GPD.stars(p.rating, p.reviews)}
          <div class="pdp-price"><span class="now">${GPD.money(p.price)}</span>
            ${p.oldPrice ? `<span class="was">${GPD.money(p.oldPrice)}</span><span class="off">-${off}%</span>` : ""}</div>
          <p class="muted">${p.desc}</p>
          <p><b>Sizes:</b> ${p.sizes.join(" · ")}<br><b>Colors:</b> ${p.colors.join(" · ")}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
            <button class="btn btn-primary" data-act="add">${GPD.t("addToCart")}</button>
            <a class="btn btn-outline" href="product.html?id=${p.id}">Full details</a>
          </div>
        </div>
      </div>`;
    modal.classList.add("open");
  };

  /* ---------------- Live chat widget ---------------- */
  GPD.renderChat = function () {
    if (document.querySelector(".chat-fab")) return;
    const fab = document.createElement("button");
    fab.className = "chat-fab"; fab.setAttribute("aria-label", "Live chat");
    fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/></svg>';
    const panel = document.createElement("div");
    panel.className = "chat-panel";
    panel.innerHTML = `
      <div class="chat-head"><b>GPD Style Concierge</b><small>Typically replies in under a minute</small></div>
      <div class="chat-msgs" id="chat-msgs">
        <div class="chat-msg bot">Hello! 👋 Welcome to GPD Classic Booty. Ask me about sizing, shipping, payments or today's deals.</div>
      </div>
      <div class="chat-input"><input id="chat-in" placeholder="Type a message…"><button id="chat-send">Send</button></div>`;
    document.body.appendChild(fab); document.body.appendChild(panel);
    fab.onclick = () => panel.classList.toggle("open");
    const reply = q => {
      q = q.toLowerCase();
      if (/ship|deliver/.test(q)) return "We deliver in 1–2 days within Monrovia and 5–10 days internationally. Free shipping on orders over $100! 🚚";
      if (/pay|money|momo|orange|mtn/.test(q)) return "We accept Visa, Mastercard, PayPal, Stripe, MTN Mobile Money, Orange Money — and Cash on Delivery within Liberia. 💳";
      if (/return|refund/.test(q)) return "Easy 30-day returns on unworn items with tags. Refunds land within 5 business days. See our Returns page for details.";
      if (/size|fit/.test(q)) return "Every product page has a size guide. Between sizes? Most of our clothing runs true to size — size up for an oversized look. 📏";
      if (/sale|deal|discount|coupon/.test(q)) return "Today's codes: GPD10 (10% off anything), CLASSIC20 (20% off $150+) and FREESHIP. Our Flash Sale ends tonight! ⚡";
      if (/track|order/.test(q)) return "You can track any order in Account → Order History. Tracking is also sent by email and SMS when your order ships.";
      if (/hi|hello|hey/.test(q)) return "Hi there! 😊 How can I help — sizing, shipping, payments or product advice?";
      return "Great question! A human stylist will follow up by email shortly. Meanwhile, our FAQ page answers most questions instantly. ✨";
    };
    const send = () => {
      const inp = panel.querySelector("#chat-in");
      const txt = inp.value.trim(); if (!txt) return;
      const msgs = panel.querySelector("#chat-msgs");
      msgs.insertAdjacentHTML("beforeend", `<div class="chat-msg me"></div>`);
      msgs.lastElementChild.textContent = txt;
      inp.value = "";
      setTimeout(() => {
        msgs.insertAdjacentHTML("beforeend", `<div class="chat-msg bot">${reply(txt)}</div>`);
        msgs.scrollTop = msgs.scrollHeight;
      }, 650);
      msgs.scrollTop = msgs.scrollHeight;
    };
    panel.querySelector("#chat-send").onclick = send;
    panel.querySelector("#chat-in").addEventListener("keydown", e => { if (e.key === "Enter") send(); });
  };

  /* Newsletter forms (any page) */
  document.addEventListener("submit", e => {
    const form = e.target.closest(".js-newsletter");
    if (!form) return;
    e.preventDefault();
    const email = form.querySelector("input[type=email]").value;
    const list = GPD.store.get("newsletter", []);
    if (!list.includes(email)) { list.push(email); GPD.store.set("newsletter", list); }
    form.innerHTML = `<p style="color:var(--gold-light);font-weight:700;margin:0">✓ Welcome to the Gold List! Check ${email} for your 15% code: WELCOME15</p>`;
  });

  /* ---------------- PWA ---------------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    GPD.renderHeader();
    GPD.renderFooter();
    if (!document.body.classList.contains("admin")) GPD.renderChat();
  });
})();
