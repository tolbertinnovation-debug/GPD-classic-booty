/* GPD Classic Booty — Checkout: delivery, payments, confirmation & invoice */
(function () {
  const GPD = window.GPD;

  const PAYMENTS = [
    { id: "visa",   name: "Credit / Debit Card", sub: "Visa · Mastercard — secure 3-D verification", icon: "💳", detail: "pay-card" },
    { id: "paypal", name: "PayPal",              sub: "Pay with your PayPal balance or linked card", icon: "🅿️", detail: "pay-redirect" },
    { id: "stripe", name: "Stripe",              sub: "Fast, secure card processing by Stripe",      icon: "⚡", detail: "pay-redirect" },
    { id: "mtn",    name: "MTN Mobile Money",    sub: "Approve the prompt on your MTN line",         icon: "📱", detail: "pay-momo" },
    { id: "orange", name: "Orange Money",        sub: "Approve the prompt on your Orange line",      icon: "🍊", detail: "pay-momo" },
    { id: "cod",    name: "Cash on Delivery",    sub: "Pay cash when your order arrives (Liberia only)", icon: "💵", detail: null }
  ];

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    if (GPD.cart.items().length === 0 && !location.hash.includes("done")) {
      form.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <div class="big">🛒</div><h3>Your cart is empty</h3>
        <p class="muted">Add something golden before checking out.</p>
        <a class="btn btn-gold" href="shop.html">Go to Shop</a></div>`;
      return;
    }

    /* Prefill from account */
    const user = GPD.auth.user();
    if (user) {
      const [first, ...rest] = user.name.split(" ");
      document.getElementById("co-first").value = first;
      document.getElementById("co-last").value = rest.join(" ");
      document.getElementById("co-email").value = user.email;
      const addr = (user.addresses || [])[0];
      if (addr) {
        document.getElementById("co-addr").value = addr.street || "";
        document.getElementById("co-city").value = addr.city || "Monrovia";
        document.getElementById("co-phone").value = addr.phone || "";
      }
    }

    /* Zones */
    const zoneSel = document.getElementById("co-zone");
    zoneSel.innerHTML = GPD.SHIPPING_ZONES.map(z =>
      `<option value="${z.id}" ${GPD.store.get("ship_zone", "monrovia") === z.id ? "selected" : ""}>${z.name}</option>`).join("");
    zoneSel.onchange = () => { GPD.store.set("ship_zone", zoneSel.value); renderDelivery(); renderSummary(); };

    /* Delivery options */
    function renderDelivery() {
      const t = GPD.totals();
      const method = GPD.store.get("ship_method", "standard");
      document.getElementById("delivery-options").innerHTML = [
        { id: "standard", name: "Standard Delivery", sub: t.zone.id.includes("liberia") || t.zone.id === "monrovia" ? "1–4 business days" : "5–10 business days", price: t.zone.standard },
        { id: "express", name: "Express Delivery", sub: "Priority handling & fastest routes", price: t.zone.express }
      ].map(o => `
        <label class="option-card ${method === o.id ? "selected" : ""}">
          <input type="radio" name="delivery" value="${o.id}" ${method === o.id ? "checked" : ""}>
          <div><b>${o.name}</b><small>${o.sub}</small></div>
          <span class="right">${t.subtotal - t.discount >= GPD.FREE_SHIP_THRESHOLD && o.id === "standard" ? "FREE" : GPD.money(o.price)}</span>
        </label>`).join("");
      document.querySelectorAll('input[name="delivery"]').forEach(r =>
        r.addEventListener("change", () => { GPD.store.set("ship_method", r.value); renderDelivery(); renderSummary(); }));
    }

    /* Payment options */
    let payMethod = "visa";
    function renderPayments() {
      document.getElementById("payment-options").innerHTML = PAYMENTS.map(p => `
        <label class="option-card ${payMethod === p.id ? "selected" : ""}">
          <input type="radio" name="payment" value="${p.id}" ${payMethod === p.id ? "checked" : ""}>
          <span style="font-size:1.3rem">${p.icon}</span>
          <div><b>${p.name}</b><small>${p.sub}</small></div>
        </label>`).join("");
      ["pay-card", "pay-momo", "pay-redirect"].forEach(id => document.getElementById(id).classList.add("hidden"));
      const detail = PAYMENTS.find(p => p.id === payMethod).detail;
      if (detail) document.getElementById(detail).classList.remove("hidden");
      document.querySelectorAll('input[name="payment"]').forEach(r =>
        r.addEventListener("change", () => { payMethod = r.value; renderPayments(); }));
    }

    /* Summary */
    function renderSummary() {
      const t = GPD.totals();
      document.getElementById("co-items").innerHTML = GPD.cart.items().map(i => {
        const p = GPD.getProduct(i.id); if (!p) return "";
        return `<div class="summary-row" style="align-items:center;gap:10px">
          <span style="display:flex;align-items:center;gap:10px">
            <img src="${GPD.productImage(p)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover">
            <span>${p.name}<br><small class="muted">×${i.qty}${i.size ? " · " + i.size : ""}</small></span>
          </span><b>${GPD.money(p.price * i.qty)}</b></div>`;
      }).join("");
      document.getElementById("co-subtotal").textContent = GPD.money(t.subtotal);
      document.getElementById("co-row-discount").style.display = t.discount ? "" : "none";
      document.getElementById("co-discount").textContent = "−" + GPD.money(t.discount);
      document.getElementById("co-shipping").textContent = t.shipping === 0 ? "FREE" : GPD.money(t.shipping);
      document.getElementById("co-total").textContent = GPD.money(t.total);
    }

    renderDelivery(); renderPayments(); renderSummary();

    /* Place order */
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(form);
      const payName = PAYMENTS.find(p => p.id === payMethod).name;
      if (payMethod === "visa" && !document.getElementById("card-num").value.trim()) {
        GPD.toast("Please enter your card number"); return;
      }
      if ((payMethod === "mtn" || payMethod === "orange") && !document.getElementById("momo-num").value.trim()) {
        GPD.toast("Please enter your Mobile Money number"); return;
      }

      const t = GPD.totals();
      const order = GPD.orders.place({
        customer: `${f.get("first")} ${f.get("last")}`,
        email: (f.get("email") || "").toLowerCase(),
        phone: f.get("phone"),
        address: `${f.get("address")}, ${f.get("city")} — ${t.zone.name}`,
        notes: f.get("notes"),
        delivery: t.method,
        payment: payName,
        items: GPD.cart.items().map(i => ({ id: i.id, qty: i.qty, size: i.size, color: i.color })),
        subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total,
        coupon: t.coupon ? t.coupon.code : null
      });

      /* Invoice */
      document.getElementById("confirm-msg").innerHTML =
        `Order <b>${order.id}</b> has been placed. A confirmation email is on its way to <b>${order.email}</b> and an SMS to <b>${order.phone}</b>. ${payMethod === "cod" ? "Please have cash ready on delivery." : "Payment received via " + payName + "."}`;
      document.getElementById("invoice").innerHTML = `
        <div class="invoice-head">
          <div><img src="assets/img/logo.svg" alt="GPD Classic Booty" style="height:44px"><br>
            <small class="muted">Broad Street, Monrovia, Liberia<br>hello@gpdclassicbooty.com · +231 77 000 0000</small></div>
          <div style="text-align:right"><h3 style="margin:0">INVOICE</h3>
            <small class="muted">${order.id}<br>Date: ${order.date}<br>Payment: ${payName}</small></div>
        </div>
        <p><b>Bill / Ship to:</b><br>${order.customer}<br>${order.address}<br>${order.email} · ${order.phone}</p>
        <table>
          <thead><tr><th>Item</th><th>Options</th><th>Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Total</th></tr></thead>
          <tbody>${order.items.map(i => {
            const p = GPD.getProduct(i.id);
            return `<tr><td>${p ? p.name : i.id}</td><td>${[i.color, i.size].filter(Boolean).join(" / ")}</td><td>${i.qty}</td>
              <td style="text-align:right">${GPD.money(p ? p.price : 0)}</td><td style="text-align:right">${GPD.money((p ? p.price : 0) * i.qty)}</td></tr>`;
          }).join("")}</tbody>
        </table>
        <div style="max-width:300px;margin-left:auto">
          <div class="summary-row"><span>Subtotal</span><b>${GPD.money(order.subtotal)}</b></div>
          ${order.discount ? `<div class="summary-row"><span>Discount${order.coupon ? " (" + order.coupon + ")" : ""}</span><b>−${GPD.money(order.discount)}</b></div>` : ""}
          <div class="summary-row"><span>Shipping (${order.delivery})</span><b>${order.shipping ? GPD.money(order.shipping) : "FREE"}</b></div>
          <div class="summary-row total"><span>Total Paid</span><span>${GPD.money(order.total)}</span></div>
        </div>
        <p class="muted" style="text-align:center;font-size:.8rem;margin-top:24px">Thank you for shopping with GPD Classic Booty — luxury from Monrovia to the world. ✨</p>`;

      GPD.cart.clear();
      GPD.store.set("coupon", null);
      form.classList.add("hidden");
      document.getElementById("confirm-box").classList.remove("hidden");
      location.hash = "done";
      window.scrollTo({ top: 0, behavior: "smooth" });
      GPD.toast('<span class="gold">✓</span> Order placed successfully!');
    });
  });
})();
