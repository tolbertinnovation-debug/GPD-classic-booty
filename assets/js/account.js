/* GPD Classic Booty — Customer account: auth, orders, addresses, profile */
(function () {
  const GPD = window.GPD;

  document.addEventListener("DOMContentLoaded", () => {
    const authView = document.getElementById("auth-view");
    const dashView = document.getElementById("dash-view");
    if (!authView) return;

    function boot() {
      const user = GPD.auth.user();
      authView.classList.toggle("hidden", !!user);
      dashView.classList.toggle("hidden", !user);
      document.getElementById("account-title").textContent = user ? `Welcome back, ${user.name.split(" ")[0]}` : "My Account";
      if (user) renderAll(user);
    }

    /* ---- Auth ---- */
    const tabLogin = document.getElementById("tab-login");
    const tabReg = document.getElementById("tab-register");
    tabLogin.onclick = () => {
      tabLogin.classList.add("active"); tabReg.classList.remove("active");
      document.getElementById("login-form").classList.remove("hidden");
      document.getElementById("register-form").classList.add("hidden");
    };
    tabReg.onclick = () => {
      tabReg.classList.add("active"); tabLogin.classList.remove("active");
      document.getElementById("register-form").classList.remove("hidden");
      document.getElementById("login-form").classList.add("hidden");
    };

    document.getElementById("login-form").addEventListener("submit", e => {
      e.preventDefault();
      const r = GPD.auth.login(document.getElementById("li-email").value, document.getElementById("li-pass").value);
      if (r.error) { GPD.toast("❌ " + r.error); return; }
      GPD.toast(`<span class="gold">✓</span> Welcome back, ${r.user.name.split(" ")[0]}!`);
      boot();
    });
    document.getElementById("register-form").addEventListener("submit", e => {
      e.preventDefault();
      const r = GPD.auth.register(
        document.getElementById("rg-name").value,
        document.getElementById("rg-email").value,
        document.getElementById("rg-pass").value,
        document.getElementById("rg-ref").value.trim());
      if (r.error) { GPD.toast("❌ " + r.error); return; }
      GPD.toast(`<span class="gold">✓</span> Account created — welcome to the Gold List!`);
      boot();
    });
    document.getElementById("logout-btn").onclick = () => { GPD.auth.logout(); GPD.toast("Signed out. See you soon ✨"); boot(); };

    /* ---- Section nav ---- */
    document.getElementById("account-nav").addEventListener("click", e => {
      const b = e.target.closest("[data-sec]"); if (!b) return;
      document.querySelectorAll("#account-nav [data-sec]").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      document.querySelectorAll(".acct-sec").forEach(x => x.classList.add("hidden"));
      document.getElementById("sec-" + b.dataset.sec).classList.remove("hidden");
    });

    /* ---- Sections ---- */
    function renderAll(user) {
      renderOverview(user); renderOrders(); renderWishlist(); renderAddresses(user); renderProfile(user);
    }

    function renderOverview(user) {
      const orders = GPD.orders.mine();
      const credit = Math.floor((user.points || 0) / 100) * 5;
      document.getElementById("sec-overview").innerHTML = `
        <div class="loyalty-banner mb-3">
          <div><small style="letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.6)">Gold List Loyalty</small><br>
            <b>${user.points || 0} Gold Points</b> <span style="color:rgba(255,255,255,.7)">≈ ${GPD.money(credit)} store credit</span></div>
          <div><small style="letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.6)">Your referral code</small><br>
            <b style="font-size:1.1rem">${user.refCode}</b><br><small style="color:rgba(255,255,255,.7)">Share it — friends get 50 points, you get 100 per first order.</small></div>
        </div>
        <div class="value-grid">
          <div class="value-card"><div class="ico">📦</div><h3 style="margin:0">${orders.length}</h3><p class="muted" style="margin:4px 0 0">Orders placed</p></div>
          <div class="value-card"><div class="ico">♥</div><h3 style="margin:0">${GPD.wishlist.ids().length}</h3><p class="muted" style="margin:4px 0 0">Wishlist items</p></div>
          <div class="value-card"><div class="ico">🗓</div><h3 style="margin:0">${user.joined}</h3><p class="muted" style="margin:4px 0 0">Member since</p></div>
        </div>
        <div class="mt-3">
          <h3>Recommended for you</h3>
          <div class="product-grid" style="grid-template-columns:repeat(3,1fr)">${GPD.recommend(3).map(GPD.productCard).join("")}</div>
        </div>`;
    }

    function renderOrders() {
      const orders = GPD.orders.mine().slice().reverse();
      document.getElementById("sec-orders").innerHTML = orders.length ? orders.map(o => {
        const status = GPD.orders.statusOf(o);
        return `<div class="order-card">
          <div class="order-card-head">
            <div><b>${o.id}</b><br><small class="muted">Placed ${o.date} · ${o.payment}</small></div>
            <div style="text-align:right"><span class="status-pill ${status}">${status}</span><br><b>${GPD.money(o.total)}</b></div>
          </div>
          ${(o.items || []).map(i => {
            const p = GPD.getProduct(i.id);
            return p ? `<div style="display:flex;gap:12px;align-items:center;padding:6px 0">
              <img src="${GPD.productImage(p)}" alt="" style="width:46px;height:46px;border-radius:8px;object-fit:cover">
              <span>${p.name} <small class="muted">×${i.qty}</small></span>
              <a class="link-arrow" style="margin-left:auto;font-size:.85rem" href="product.html?id=${p.id}">Buy again</a>
            </div>` : "";
          }).join("")}
        </div>`;
      }).join("") : `<div class="empty-state"><div class="big">📦</div><h3>No orders yet</h3><a class="btn btn-gold" href="shop.html">Start shopping</a></div>`;
    }

    function renderWishlist() {
      const items = GPD.wishlist.ids().map(GPD.getProduct).filter(Boolean);
      document.getElementById("sec-wishlist").innerHTML = items.length
        ? `<div class="product-grid" style="grid-template-columns:repeat(3,1fr)">${items.map(GPD.productCard).join("")}</div>`
        : `<div class="empty-state"><div class="big">♥</div><h3>Your wishlist is empty</h3><a class="btn btn-gold" href="shop.html">Discover products</a></div>`;
    }

    function renderAddresses(user) {
      const list = user.addresses || [];
      document.getElementById("sec-addresses").innerHTML = `
        ${list.map((a, i) => `<div class="order-card">
          <b>${a.label || "Address " + (i + 1)}</b><br>
          <span class="muted">${a.street}, ${a.city} · ${a.phone}</span><br>
          <button class="btn btn-outline btn-sm mt-1" data-del-addr="${i}">Delete</button>
        </div>`).join("") || `<p class="muted">No saved addresses yet.</p>`}
        <form class="panel" id="addr-form">
          <h3 style="margin-top:0">Add a new address</h3>
          <div class="form-grid">
            <div class="field"><label>Label</label><input name="label" placeholder="Home / Office" required></div>
            <div class="field"><label>Phone</label><input name="phone" required></div>
            <div class="field full"><label>Street</label><input name="street" required></div>
            <div class="field"><label>City</label><input name="city" value="Monrovia" required></div>
          </div>
          <button class="btn btn-primary mt-2" type="submit">Save Address</button>
        </form>`;
      document.getElementById("addr-form").addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const u = GPD.auth.update({ addresses: [...list, { label: f.get("label"), phone: f.get("phone"), street: f.get("street"), city: f.get("city") }] });
        GPD.toast('<span class="gold">✓</span> Address saved');
        renderAddresses(u);
      });
      document.querySelectorAll("[data-del-addr]").forEach(b => b.onclick = () => {
        const u = GPD.auth.update({ addresses: list.filter((_, i) => i !== +b.dataset.delAddr) });
        renderAddresses(u);
      });
    }

    function renderProfile(user) {
      document.getElementById("sec-profile").innerHTML = `
        <form class="panel" id="profile-form">
          <h3 style="margin-top:0">Profile settings</h3>
          <div class="form-grid">
            <div class="field"><label>Full name</label><input name="name" value="${user.name}" required></div>
            <div class="field"><label>Email</label><input value="${user.email}" disabled></div>
            <div class="field"><label>New password (leave blank to keep)</label><input name="pass" type="password" minlength="6"></div>
          </div>
          <label style="display:flex;gap:10px;align-items:center;margin:16px 0"><input type="checkbox" checked style="accent-color:var(--gold)"> Email me about orders, offers & new drops</label>
          <label style="display:flex;gap:10px;align-items:center;margin:0 0 16px"><input type="checkbox" checked style="accent-color:var(--gold)"> Send SMS delivery updates</label>
          <button class="btn btn-primary" type="submit">Save Changes</button>
        </form>`;
      document.getElementById("profile-form").addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const patch = { name: f.get("name") };
        if (f.get("pass")) patch.pass = GPD.auth.hash(f.get("pass"));
        GPD.auth.update(patch);
        GPD.toast('<span class="gold">✓</span> Profile updated');
        boot();
      });
    }

    boot();
  });
})();
