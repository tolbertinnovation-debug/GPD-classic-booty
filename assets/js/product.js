/* GPD Classic Booty — Product detail page */
(function () {
  const GPD = window.GPD;

  document.addEventListener("DOMContentLoaded", () => {
    const id = new URLSearchParams(location.search).get("id");
    const p = GPD.getProduct(id) || GPD.getProducts()[0];
    if (!p) return;
    GPD.recentlyViewed.track(p.id);

    document.title = `${p.name} — GPD Classic Booty`;
    document.querySelector('meta[name="description"]').content = p.desc.slice(0, 155);
    document.getElementById("pdp-crumbs").innerHTML =
      `<a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <a href="shop.html?cat=${p.category}">${GPD.catName(p.category)}</a> / ${p.name}`;

    /* SEO: product structured data */
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Product",
      name: p.name, description: p.desc, category: GPD.catName(p.category),
      brand: { "@type": "Brand", name: "GPD Classic Booty" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews },
      offers: { "@type": "Offer", price: p.price, priceCurrency: "USD", availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }
    });
    document.head.appendChild(ld);

    const images = [0, 1, 2].map(v => GPD.productImage(p, v));
    const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    let selSize = p.sizes[0], selColor = p.colors[0], qty = 1;

    document.getElementById("pdp").innerHTML = `
      <div class="pdp-gallery">
        <div class="main-img" id="zoom-box" title="Hover to zoom">
          <img src="${images[0]}" alt="${p.name}" id="main-img">
        </div>
        <div class="pdp-thumbs" id="thumbs">
          ${images.map((src, i) => `<button class="${i === 0 ? "active" : ""}" data-i="${i}"><img src="${src}" alt="${p.name} view ${i + 1}"></button>`).join("")}
        </div>
      </div>
      <div class="pdp-info" data-id="${p.id}">
        <span class="pc-cat">${GPD.catName(p.category)}</span>
        <h1>${p.name}</h1>
        ${GPD.stars(p.rating, p.reviews)}
        <div class="pdp-price">
          <span class="now">${GPD.money(p.price)}</span>
          ${p.oldPrice ? `<span class="was">${GPD.money(p.oldPrice)}</span><span class="off">SAVE ${off}%</span>` : ""}
        </div>
        <p class="muted">${p.desc}</p>

        <span class="opt-label">Color: <span id="sel-color" class="gold-text">${selColor}</span></span>
        <div class="size-chips" id="color-opts">
          ${p.colors.map((c, i) => `<button class="chip ${i === 0 ? "selected" : ""}" data-color="${c}">${c}</button>`).join("")}
        </div>

        <span class="opt-label">Size: <span id="sel-size" class="gold-text">${selSize}</span></span>
        <div class="size-chips" id="size-opts">
          ${p.sizes.map((s, i) => `<button class="chip ${i === 0 ? "selected" : ""}" data-size="${s}">${s}</button>`).join("")}
        </div>

        <div class="qty-row">
          <div class="qty-box">
            <button id="qty-minus" aria-label="Decrease">−</button>
            <input id="qty-input" value="1" inputmode="numeric" aria-label="Quantity">
            <button id="qty-plus" aria-label="Increase">+</button>
          </div>
          <button class="btn btn-primary" id="btn-add">${GPD.t("addToCart")}</button>
          <button class="btn btn-gold" id="btn-buy">${GPD.t("buyNow")}</button>
          <button class="icon-btn" id="btn-wish" title="Wishlist" style="border:1.5px solid var(--gray-2)">♥</button>
        </div>

        <div class="pdp-meta">
          <span>Availability:
            ${p.stock > 10 ? `<span class="stock-ok">● In stock (${p.stock} available)</span>`
              : p.stock > 0 ? `<span class="stock-low">● Only ${p.stock} left — order soon</span>`
              : `<span class="stock-low">● Out of stock</span>`}
          </span>
          <span><b>SKU:</b> GPD-${p.id.toUpperCase()}-2026</span>
          <span><b>Loyalty:</b> Earn <span class="gold-text">${Math.floor(p.price)} Gold Points</span> with this purchase</span>
          <span>🚚 Free shipping over $100 · ↩️ 30-day returns · 🔒 Secure checkout</span>
        </div>
      </div>`;

    /* Gallery + hover zoom */
    const mainImg = document.getElementById("main-img");
    document.getElementById("thumbs").addEventListener("click", e => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      mainImg.src = images[+b.dataset.i];
      document.querySelectorAll("#thumbs button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
    });
    const zoomBox = document.getElementById("zoom-box");
    zoomBox.addEventListener("mousemove", e => {
      const r = zoomBox.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      mainImg.style.transformOrigin = `${x}% ${y}%`;
      mainImg.style.transform = "scale(2)";
    });
    zoomBox.addEventListener("mouseleave", () => { mainImg.style.transform = "scale(1)"; });

    /* Options */
    document.getElementById("color-opts").addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      selColor = b.dataset.color;
      document.querySelectorAll("#color-opts .chip").forEach(x => x.classList.remove("selected"));
      b.classList.add("selected");
      document.getElementById("sel-color").textContent = selColor;
    });
    document.getElementById("size-opts").addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      selSize = b.dataset.size;
      document.querySelectorAll("#size-opts .chip").forEach(x => x.classList.remove("selected"));
      b.classList.add("selected");
      document.getElementById("sel-size").textContent = selSize;
    });
    const qtyInput = document.getElementById("qty-input");
    const setQty = v => { qty = Math.max(1, Math.min(99, v || 1)); qtyInput.value = qty; };
    document.getElementById("qty-minus").onclick = () => setQty(qty - 1);
    document.getElementById("qty-plus").onclick = () => setQty(qty + 1);
    qtyInput.addEventListener("change", () => setQty(parseInt(qtyInput.value, 10)));

    document.getElementById("btn-add").onclick = () => GPD.cart.add(p.id, qty, selSize, selColor);
    document.getElementById("btn-buy").onclick = () => { GPD.cart.add(p.id, qty, selSize, selColor, true); location.href = "checkout.html"; };
    const wishBtn = document.getElementById("btn-wish");
    const syncWish = () => wishBtn.style.color = GPD.wishlist.has(p.id) ? "var(--gold)" : "";
    wishBtn.onclick = () => { GPD.wishlist.toggle(p.id); syncWish(); };
    syncWish();

    /* Tabs */
    document.querySelector(".tab-btns").addEventListener("click", e => {
      const b = e.target.closest("[data-tab]"); if (!b) return;
      document.querySelectorAll(".tab-btns button").forEach(x => x.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      document.getElementById("tab-" + b.dataset.tab).classList.add("active");
    });

    document.getElementById("tab-desc").innerHTML = `<div class="prose"><p>${p.desc}</p>
      <p>Every GPD Classic Booty piece is quality-checked twice before shipping and arrives in our signature black-and-gold packaging — ready to gift, ready to wear.</p></div>`;
    document.getElementById("tab-specs").innerHTML = `<table class="spec-table">
      ${Object.entries(p.specs || {}).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}
      <tr><td>Available colors</td><td>${p.colors.join(", ")}</td></tr>
      <tr><td>Available sizes</td><td>${p.sizes.join(", ")}</td></tr>
    </table>`;

    /* Reviews (seeded + user-submitted) */
    const seedReviews = [
      { name: "Verified Buyer", stars: 5, date: "2026-06-20", text: "Exceeded expectations — the quality is genuinely luxury level. Fits true to size and the packaging alone felt like a gift." },
      { name: "Kadiatu B.", stars: Math.round(p.rating), date: "2026-05-30", text: "Beautiful piece, exactly as pictured. Shipping to Monrovia was faster than promised. Will definitely buy again." },
      { name: "T. Johnson", stars: 4, date: "2026-05-11", text: "Really solid quality for the price. Took a star off only because my size sold out fast — restock soon please!" }
    ];
    const renderReviews = () => {
      const mine = GPD.store.get("reviews_" + p.id, []);
      const all = [...mine, ...seedReviews];
      document.getElementById("tab-reviews").innerHTML = `
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:20px">
          <span style="font-size:2.4rem;font-family:var(--serif);font-weight:700">${p.rating.toFixed(1)}</span>
          <div>${GPD.stars(p.rating)}<br><small class="muted">Based on ${p.reviews} verified reviews</small></div>
        </div>
        ${all.map(r => `<div class="review">
          <div class="review-head"><span class="avatar">${r.name[0]}</span><b>${r.name}</b>${GPD.stars(r.stars)}<small>${r.date}</small></div>
          <p style="margin:0" class="muted">${r.text}</p>
        </div>`).join("")}
        <form class="review-form" id="review-form">
          <h3 style="margin-top:0">Write a review</h3>
          <input name="name" placeholder="Your name" required>
          <select name="stars" required>
            <option value="">Rating…</option>
            <option value="5">★★★★★ Excellent</option><option value="4">★★★★ Good</option>
            <option value="3">★★★ Average</option><option value="2">★★ Poor</option><option value="1">★ Terrible</option>
          </select>
          <textarea name="text" rows="3" placeholder="Share your experience…" required></textarea>
          <button class="btn btn-primary" type="submit">Submit Review</button>
        </form>`;
      document.getElementById("review-form").addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const list = GPD.store.get("reviews_" + p.id, []);
        list.unshift({ name: f.get("name"), stars: +f.get("stars"), date: new Date().toISOString().slice(0, 10), text: f.get("text") });
        GPD.store.set("reviews_" + p.id, list);
        GPD.toast('<span class="gold">✓</span> Thank you — your review is live!');
        renderReviews();
      });
    };
    renderReviews();

    /* Frequently bought together: same tags, different category first */
    const products = GPD.getProducts();
    const fbt = products
      .filter(x => x.id !== p.id)
      .map(x => ({ x, s: (x.tags || []).filter(t => (p.tags || []).includes(t)).length + (x.category !== p.category ? 1 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, 4).map(o => o.x);
    document.getElementById("fbt-grid").innerHTML = fbt.map(GPD.productCard).join("");

    /* Related: same category */
    const related = products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
    const relatedGrid = document.getElementById("related-grid");
    relatedGrid.innerHTML = (related.length ? related : GPD.recommend(4, [p.id])).map(GPD.productCard).join("");

    /* Recently viewed */
    const recent = GPD.recentlyViewed.ids().filter(x => x !== p.id).map(GPD.getProduct).filter(Boolean).slice(0, 4);
    if (recent.length) document.getElementById("recent-grid").innerHTML = recent.map(GPD.productCard).join("");
    else document.getElementById("recent-section").classList.add("hidden");
  });
})();
