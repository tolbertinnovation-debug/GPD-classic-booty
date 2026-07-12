/* GPD Classic Booty — Cart page + shared totals logic */
(function () {
  const GPD = window.GPD;

  /* Shared: compute totals from cart + coupon + zone (used by checkout too) */
  GPD.totals = function () {
    const subtotal = GPD.cart.subtotal();
    const couponCode = GPD.store.get("coupon", null);
    const coupon = GPD.COUPONS.find(c => c.code === couponCode);
    let discount = 0, freeShipCoupon = false;
    if (coupon && subtotal >= coupon.min) {
      if (coupon.type === "percent") discount = subtotal * coupon.value / 100;
      if (coupon.type === "fixed") discount = coupon.value;
      if (coupon.type === "ship") freeShipCoupon = true;
    }
    const zoneId = GPD.store.get("ship_zone", "monrovia");
    const zone = GPD.SHIPPING_ZONES.find(z => z.id === zoneId) || GPD.SHIPPING_ZONES[0];
    const method = GPD.store.get("ship_method", "standard");
    let shipping = subtotal === 0 ? 0 : zone[method] ?? zone.standard;
    if (subtotal - discount >= GPD.FREE_SHIP_THRESHOLD || (freeShipCoupon && subtotal >= coupon.min)) shipping = 0;
    return { subtotal, discount, shipping, coupon, zone, method, total: Math.max(0, subtotal - discount) + shipping };
  };

  document.addEventListener("DOMContentLoaded", () => {
    const rows = document.getElementById("cart-rows");
    if (!rows) return; // shared file loaded on checkout page too

    const zoneSel = document.getElementById("ship-zone");
    zoneSel.innerHTML = GPD.SHIPPING_ZONES.map(z =>
      `<option value="${z.id}" ${GPD.store.get("ship_zone", "monrovia") === z.id ? "selected" : ""}>${z.name}</option>`).join("");
    zoneSel.onchange = () => { GPD.store.set("ship_zone", zoneSel.value); render(); };

    function render() {
      const items = GPD.cart.items();
      document.getElementById("cart-empty").classList.toggle("hidden", items.length > 0);
      document.getElementById("cart-layout").classList.toggle("hidden", items.length === 0);
      document.getElementById("cart-reco").classList.toggle("hidden", items.length === 0);

      rows.innerHTML = items.map(i => {
        const p = GPD.getProduct(i.id); if (!p) return "";
        return `<tr>
          <td><div class="cart-item-info">
            <a href="product.html?id=${p.id}"><img src="${GPD.productImage(p)}" alt="${p.name}"></a>
            <div><a href="product.html?id=${p.id}"><b>${p.name}</b></a>
              <small>${i.color || ""}${i.size ? " · Size " + i.size : ""}</small></div>
          </div></td>
          <td>${GPD.money(p.price)}</td>
          <td><div class="qty-box" style="width:max-content">
            <button data-qty="-1" data-key="${i.key}" aria-label="Decrease">−</button>
            <input value="${i.qty}" readonly aria-label="Quantity">
            <button data-qty="1" data-key="${i.key}" aria-label="Increase">+</button>
          </div></td>
          <td><b>${GPD.money(p.price * i.qty)}</b></td>
          <td><button class="remove-btn" data-remove="${i.key}" aria-label="Remove">✕</button></td>
        </tr>`;
      }).join("");

      const t = GPD.totals();
      document.getElementById("sum-subtotal").textContent = GPD.money(t.subtotal);
      document.getElementById("row-discount").style.display = t.discount ? "" : "none";
      document.getElementById("sum-discount").textContent = "−" + GPD.money(t.discount) + (t.coupon ? ` (${t.coupon.code})` : "");
      document.getElementById("sum-shipping").textContent = t.shipping === 0 ? "FREE" : GPD.money(t.shipping);
      document.getElementById("sum-total").textContent = GPD.money(t.total);
      const need = GPD.FREE_SHIP_THRESHOLD - (t.subtotal - t.discount);
      document.getElementById("freeship-note").textContent =
        need > 0 && t.subtotal > 0 ? `Add ${GPD.money(need)} more for FREE shipping 🚚` : t.subtotal > 0 ? "You've unlocked FREE shipping! 🎉" : "";

      const reco = document.getElementById("reco-grid");
      if (reco) reco.innerHTML = GPD.recommend(4).map(GPD.productCard).join("");
    }

    rows.addEventListener("click", e => {
      const q = e.target.closest("[data-qty]");
      if (q) {
        const item = GPD.cart.items().find(i => i.key === q.dataset.key);
        if (item) GPD.cart.setQty(q.dataset.key, item.qty + (+q.dataset.qty));
        render(); return;
      }
      const r = e.target.closest("[data-remove]");
      if (r) { GPD.cart.remove(r.dataset.remove); GPD.toast("Item removed"); render(); }
    });

    document.getElementById("clear-cart").onclick = () => { GPD.cart.clear(); GPD.store.set("coupon", null); render(); };

    document.getElementById("apply-coupon").onclick = () => {
      const code = document.getElementById("coupon-input").value.trim().toUpperCase();
      const c = GPD.COUPONS.find(x => x.code === code);
      if (!c) { GPD.toast("❌ Invalid coupon code"); return; }
      if (GPD.cart.subtotal() < c.min) { GPD.toast(`This code needs a minimum of ${GPD.money(c.min)}`); return; }
      GPD.store.set("coupon", code);
      GPD.toast(`<span class="gold">✓</span> ${c.desc} applied!`);
      render();
    };

    render();
  });
})();
