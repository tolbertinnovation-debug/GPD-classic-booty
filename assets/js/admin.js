/* ============================================================
   GPD Classic Booty — Admin dashboard
   Charts: single-hue gold series on light surface, hairline
   grid, 2px lines / rounded bar ends, hover tooltips, direct
   value labels. Palette validated for CVD & contrast.
   ============================================================ */
(function () {
  const GPD = window.GPD;
  const C = {
    surface: "#fcfcfb", grid: "#e1e0d9", baseline: "#c3c2b7",
    inkM: "#898781", inkS: "#52514e", inkP: "#0b0b0b",
    s1: "#a87900", s2: "#2a78d6", s3: "#1baf7a", s4: "#4a3aa7"
  };
  const money = v => "$" + Math.round(v).toLocaleString();

  document.addEventListener("DOMContentLoaded", () => {
    const gate = document.getElementById("admin-login");
    const shell = document.getElementById("admin-shell");
    if (!gate) return;

    /* ---------- Auth gate ---------- */
    function boot() {
      const ok = GPD.store.get("admin_session", false);
      gate.classList.toggle("hidden", ok);
      shell.classList.toggle("hidden", !ok);
      if (ok) renderAll();
    }
    document.getElementById("admin-login-form").addEventListener("submit", e => {
      e.preventDefault();
      const email = document.getElementById("ad-email").value.trim().toLowerCase();
      const pass = document.getElementById("ad-pass").value;
      if (email === "admin@gpdclassicbooty.com" && pass === "admin123") {
        GPD.store.set("admin_session", true); boot();
      } else GPD.toast("❌ Invalid admin credentials");
    });
    document.getElementById("admin-logout").onclick = () => { GPD.store.set("admin_session", false); boot(); };
    document.getElementById("admin-date").textContent = new Date().toDateString();

    /* ---------- Section nav ---------- */
    const TITLES = { dashboard: "Dashboard", products: "Product Management", categories: "Categories", inventory: "Inventory", orders: "Order Management", customers: "Customers", coupons: "Discounts & Coupons", blog: "Blog Management", settings: "Website Settings" };
    document.getElementById("admin-nav").addEventListener("click", e => {
      const b = e.target.closest("[data-sec]"); if (!b) return;
      document.querySelectorAll("#admin-nav button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      document.querySelectorAll(".admin-sec").forEach(x => x.classList.remove("active"));
      document.getElementById("asec-" + b.dataset.sec).classList.add("active");
      document.getElementById("admin-title").textContent = TITLES[b.dataset.sec];
    });

    /* ---------- Tooltip helper ---------- */
    const tip = document.getElementById("viz-tip");
    function bindTips(svg) {
      svg.querySelectorAll("[data-tip]").forEach(el => {
        el.addEventListener("mousemove", e => {
          tip.innerHTML = el.dataset.tip;
          tip.style.left = (e.clientX + 14) + "px";
          tip.style.top = (e.clientY - 10) + "px";
          tip.style.opacity = 1;
        });
        el.addEventListener("mouseleave", () => tip.style.opacity = 0);
      });
    }

    /* ---------- Charts ---------- */
    function lineChart(el, data, labelFor) {
      const W = 720, H = 260, PL = 52, PR = 14, PT = 14, PB = 30;
      const max = Math.ceil(Math.max(...data) / 300) * 300;
      const x = i => PL + i * (W - PL - PR) / (data.length - 1);
      const y = v => PT + (H - PT - PB) * (1 - v / max);
      const ticks = [0, max / 3, 2 * max / 3, max].map(Math.round);
      const path = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
      const area = path + ` L${x(data.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Revenue for the last 30 days">
        ${ticks.map(t => `<line x1="${PL}" x2="${W - PR}" y1="${y(t)}" y2="${y(t)}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${PL - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${C.inkM}">${money(t)}</text>`).join("")}
        <line x1="${PL}" x2="${W - PR}" y1="${y(0)}" y2="${y(0)}" stroke="${C.baseline}" stroke-width="1"/>
        <path d="${area}" fill="${C.s1}" opacity="0.08"/>
        <path d="${path}" fill="none" stroke="${C.s1}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        ${data.map((v, i) => `<g>
          <circle cx="${x(i)}" cy="${y(v)}" r="${i === data.length - 1 ? 4 : 3}" fill="${C.s1}" stroke="${C.surface}" stroke-width="2" opacity="${i === data.length - 1 ? 1 : 0}"/>
          <rect x="${x(i) - 12}" y="${PT}" width="24" height="${H - PT - PB}" fill="transparent" data-tip="<b>${labelFor(i)}</b><br>Revenue: ${money(v)}"/>
        </g>`).join("")}
        <text x="${x(data.length - 1) - 6}" y="${y(data[data.length - 1]) - 10}" text-anchor="end" font-size="12" font-weight="700" fill="${C.inkP}">${money(data[data.length - 1])}</text>
        <text x="${PL}" y="${H - 8}" font-size="11" fill="${C.inkM}">${labelFor(0)}</text>
        <text x="${W - PR}" y="${H - 8}" text-anchor="end" font-size="11" fill="${C.inkM}">${labelFor(data.length - 1)}</text>
      </svg>`;
      bindTips(el);
    }

    function barChart(el, rows, ariaLabel) {
      // horizontal bars, one measure → single hue; rounded data-end; direct value labels
      const W = 460, rowH = 34, PL = 128, PR = 56, PT = 6;
      const H = PT + rows.length * rowH + 8;
      const max = Math.max(...rows.map(r => r.v)) || 1;
      const w = v => Math.max(4, (W - PL - PR) * v / max);
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="${ariaLabel}">
        <line x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - 8}" stroke="${C.baseline}" stroke-width="1"/>
        ${rows.map((r, i) => {
          const yy = PT + i * rowH + 6;
          return `<text x="${PL - 8}" y="${yy + 12}" text-anchor="end" font-size="11.5" fill="${C.inkS}">${r.label}</text>
          <path d="M${PL} ${yy} h${w(r.v) - 4} a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-${w(r.v) - 4} Z" fill="${r.color || C.s1}" data-tip="<b>${r.label}</b><br>${r.tip || money(r.v)}"/>
          <text x="${PL + w(r.v) + 6}" y="${yy + 13}" font-size="11.5" font-weight="600" fill="${C.inkP}">${r.fmt ? r.fmt(r.v) : money(r.v)}</text>`;
        }).join("")}
      </svg>`;
      bindTips(el);
    }

    /* ---------- Dashboard ---------- */
    function renderDashboard() {
      const orders = GPD.orders.all();
      const products = GPD.getProducts();
      const revenue = orders.reduce((s, o) => s + o.total, 0);
      const customers = new Set(orders.map(o => o.email)).size + GPD.auth.users().length;
      const series = GPD.SEED_REVENUE.slice();
      // fold real (locally placed) orders into the last day of the series
      const placed = GPD.store.get("orders", []).reduce((s, o) => s + o.total, 0);
      series[series.length - 1] += placed;
      const dayLabel = i => {
        const d = new Date(); d.setDate(d.getDate() - (series.length - 1 - i));
        return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      };

      const byCat = GPD.CATEGORIES.map(c => {
        let v = 0;
        orders.forEach(o => (o.items || []).forEach(i => {
          const p = GPD.getProduct(i.id);
          if (p && p.category === c.id) v += p.price * i.qty;
        }));
        return { label: c.name, v };
      }).filter(r => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 6);

      const statuses = ["processing", "shipped", "delivered", "cancelled"];
      const byStatus = statuses.map((s, i) => ({
        label: s[0].toUpperCase() + s.slice(1),
        v: orders.filter(o => GPD.orders.statusOf(o) === s).length,
        color: [C.s1, C.s2, C.s3, C.s4][i],
        fmt: v => v + "", tip: null
      })).filter(r => r.v > 0).map(r => ({ ...r, tip: r.v + " order" + (r.v === 1 ? "" : "s") }));

      const low = products.filter(p => p.stock <= 25);
      document.getElementById("asec-dashboard").innerHTML = `
        <div class="stat-tiles">
          <div class="stat-tile"><div class="label">Total Revenue</div><div class="value">${money(revenue)}</div><div class="delta">↑ 18% vs last month</div></div>
          <div class="stat-tile"><div class="label">Orders</div><div class="value">${orders.length}</div><div class="delta">↑ 12% vs last month</div></div>
          <div class="stat-tile"><div class="label">Customers</div><div class="value">${customers}</div><div class="delta">↑ 9% vs last month</div></div>
          <div class="stat-tile"><div class="label">Avg. Order Value</div><div class="value">${money(orders.length ? revenue / orders.length : 0)}</div><div class="delta">↑ 4% vs last month</div></div>
        </div>
        <div class="chart-card">
          <h3>Revenue — last 30 days</h3>
          <p class="sub">Gross merchandise value in USD, including orders placed in this browser.</p>
          <div id="chart-revenue"></div>
        </div>
        <div class="chart-row">
          <div class="chart-card">
            <h3>Sales by category</h3>
            <p class="sub">Top categories by revenue across all orders.</p>
            <div id="chart-cats"></div>
          </div>
          <div class="chart-card">
            <h3>Orders by status</h3>
            <p class="sub">Colored marks carry identity; counts are labeled directly.</p>
            <div id="chart-status"></div>
            <h3 style="margin-top:18px">⚠ Low stock (≤ 25 units)</h3>
            ${low.slice(0, 5).map(p => `<div class="summary-row"><span>${p.name}</span><b class="low-stock">${p.stock} left</b></div>`).join("") || '<p class="sub">All products well stocked.</p>'}
          </div>
        </div>
        <div class="chart-card">
          <h3>Recent orders</h3>
          <div class="admin-table-wrap" style="border:none"><table class="admin-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>${orders.slice(-6).reverse().map(o => `<tr>
              <td><b>${o.id}</b></td><td>${o.customer}</td><td>${o.date}</td><td>${o.payment}</td>
              <td><b>${money(o.total)}</b></td><td><span class="status-pill ${GPD.orders.statusOf(o)}">${GPD.orders.statusOf(o)}</span></td>
            </tr>`).join("")}</tbody>
          </table></div>
        </div>`;
      lineChart(document.getElementById("chart-revenue"), series, dayLabel);
      barChart(document.getElementById("chart-cats"), byCat, "Sales by category");
      barChart(document.getElementById("chart-status"), byStatus, "Orders by status");
    }

    /* ---------- Products ---------- */
    function saveProductOverride(patch) {
      const list = GPD.store.get("admin_products", []);
      const i = list.findIndex(p => p.id === patch.id);
      if (i > -1) list[i] = Object.assign(list[i], patch); else list.push(patch);
      GPD.store.set("admin_products", list);
    }

    function renderProducts() {
      const products = GPD.getProducts();
      document.getElementById("asec-products").innerHTML = `
        <div class="chart-card">
          <h3>Add / edit product</h3>
          <form id="prod-form" class="form-grid" style="margin-top:12px">
            <input type="hidden" name="id">
            <div class="field"><label>Name *</label><input name="name" required></div>
            <div class="field"><label>Category *</label><select name="category">${GPD.CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
            <div class="field"><label>Price (USD) *</label><input name="price" type="number" step="0.01" min="0" required></div>
            <div class="field"><label>Old price (optional)</label><input name="oldPrice" type="number" step="0.01" min="0"></div>
            <div class="field"><label>Stock *</label><input name="stock" type="number" min="0" required></div>
            <div class="field"><label>Badge</label><select name="badge"><option value="">None</option><option value="new">New</option><option value="sale">Sale</option><option value="best">Best Seller</option></select></div>
            <div class="field full"><label>Description</label><textarea name="desc" rows="2"></textarea></div>
            <div class="field"><label>Colors (comma separated)</label><input name="colors" placeholder="Black, Gold"></div>
            <div class="field"><label>Sizes (comma separated)</label><input name="sizes" placeholder="S, M, L"></div>
            <div class="full"><button class="btn btn-primary" type="submit">Save Product</button>
              <button class="btn btn-outline" type="button" id="prod-reset">Clear form</button></div>
          </form>
        </div>
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>${products.map(p => `<tr>
            <td><img src="${GPD.productImage(p)}" alt=""></td>
            <td><b>${p.name}</b></td><td>${GPD.catName(p.category)}</td>
            <td>${money(p.price)}${p.oldPrice ? ` <small class="muted" style="text-decoration:line-through">${money(p.oldPrice)}</small>` : ""}</td>
            <td class="${p.stock <= 25 ? "low-stock" : ""}">${p.stock}</td><td>★ ${p.rating}</td>
            <td><div class="admin-actions">
              <button data-edit="${p.id}">Edit</button>
              <button class="danger" data-del="${p.id}">Delete</button>
            </div></td>
          </tr>`).join("")}</tbody>
        </table></div>`;

      const form = document.getElementById("prod-form");
      form.addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(form);
        const id = f.get("id") || "cust-" + Date.now().toString(36);
        const existing = GPD.getProduct(f.get("id"));
        saveProductOverride({
          id,
          name: f.get("name"),
          category: f.get("category"),
          price: +f.get("price"),
          oldPrice: f.get("oldPrice") ? +f.get("oldPrice") : null,
          stock: +f.get("stock"),
          badge: f.get("badge") || null,
          desc: f.get("desc") || (existing ? existing.desc : "A premium GPD Classic Booty piece."),
          colors: f.get("colors") ? f.get("colors").split(",").map(s => s.trim()).filter(Boolean) : (existing ? existing.colors : ["Black"]),
          sizes: f.get("sizes") ? f.get("sizes").split(",").map(s => s.trim()).filter(Boolean) : (existing ? existing.sizes : ["One Size"]),
          rating: existing ? existing.rating : 4.5,
          reviews: existing ? existing.reviews : 0,
          specs: existing ? existing.specs : { Brand: "GPD Classic Booty" },
          tags: existing ? existing.tags : []
        });
        GPD.toast('<span class="gold">✓</span> Product saved');
        renderProducts(); renderDashboard(); renderInventory(); renderCategories();
      });
      document.getElementById("prod-reset").onclick = () => form.reset();

      document.getElementById("asec-products").addEventListener("click", e => {
        const ed = e.target.closest("[data-edit]");
        if (ed) {
          const p = GPD.getProduct(ed.dataset.edit);
          form.id.value = p.id; form.name.value = p.name; form.category.value = p.category;
          form.price.value = p.price; form.oldPrice.value = p.oldPrice || "";
          form.stock.value = p.stock; form.badge.value = p.badge || "";
          form.desc.value = p.desc || ""; form.colors.value = (p.colors || []).join(", ");
          form.sizes.value = (p.sizes || []).join(", ");
          form.scrollIntoView({ behavior: "smooth" });
        }
        const del = e.target.closest("[data-del]");
        if (del && confirm("Delete this product from the storefront?")) {
          saveProductOverride({ id: del.dataset.del, deleted: true });
          GPD.toast("Product deleted");
          renderProducts(); renderDashboard(); renderInventory(); renderCategories();
        }
      }, { once: true });
    }

    /* ---------- Categories ---------- */
    function renderCategories() {
      const products = GPD.getProducts();
      document.getElementById("asec-categories").innerHTML = `
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Category</th><th>Products</th><th>Total stock</th><th>Avg. price</th><th>Storefront link</th></tr></thead>
          <tbody>${GPD.CATEGORIES.map(c => {
            const ps = products.filter(p => p.category === c.id);
            const stock = ps.reduce((s, p) => s + p.stock, 0);
            const avg = ps.length ? ps.reduce((s, p) => s + p.price, 0) / ps.length : 0;
            return `<tr><td><b>${c.name}</b></td><td>${ps.length}</td><td>${stock}</td><td>${money(avg)}</td>
              <td><a class="link-arrow" href="shop.html?cat=${c.id}" target="_blank" rel="noopener">View →</a></td></tr>`;
          }).join("")}</tbody>
        </table></div>`;
    }

    /* ---------- Inventory ---------- */
    function renderInventory() {
      const products = GPD.getProducts().slice().sort((a, b) => a.stock - b.stock);
      document.getElementById("asec-inventory").innerHTML = `
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Product</th><th>SKU</th><th>Stock</th><th>Status</th><th>Adjust</th></tr></thead>
          <tbody>${products.map(p => `<tr>
            <td><b>${p.name}</b></td><td>GPD-${p.id.toUpperCase()}-2026</td>
            <td class="${p.stock <= 25 ? "low-stock" : ""}">${p.stock}</td>
            <td>${p.stock === 0 ? '<span class="status-pill cancelled">Out of stock</span>' : p.stock <= 25 ? '<span class="status-pill processing">Low</span>' : '<span class="status-pill delivered">Healthy</span>'}</td>
            <td><div class="admin-actions">
              <button data-stock="${p.id}" data-d="-10">−10</button>
              <button data-stock="${p.id}" data-d="10">+10</button>
              <button data-stock="${p.id}" data-d="50">+50</button>
            </div></td>
          </tr>`).join("")}</tbody>
        </table></div>`;
      document.getElementById("asec-inventory").querySelectorAll("[data-stock]").forEach(b => b.onclick = () => {
        const p = GPD.getProduct(b.dataset.stock);
        saveProductOverride({ id: p.id, stock: Math.max(0, p.stock + (+b.dataset.d)) });
        renderInventory(); renderProducts(); renderDashboard();
      });
    }

    /* ---------- Orders ---------- */
    function renderOrders() {
      const orders = GPD.orders.all().slice().reverse();
      document.getElementById("asec-orders").innerHTML = `
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>${orders.map(o => `<tr>
            <td><b>${o.id}</b></td><td>${o.date}</td>
            <td>${o.customer}<br><small class="muted">${o.email}</small></td>
            <td>${(o.items || []).map(i => { const p = GPD.getProduct(i.id); return (p ? p.name : i.id) + " ×" + i.qty; }).join("<br>")}</td>
            <td>${o.payment}</td><td><b>${money(o.total)}</b></td>
            <td><select data-order="${o.id}">
              ${["processing", "shipped", "delivered", "cancelled"].map(s => `<option value="${s}" ${GPD.orders.statusOf(o) === s ? "selected" : ""}>${s}</option>`).join("")}
            </select></td>
          </tr>`).join("")}</tbody>
        </table></div>`;
      document.getElementById("asec-orders").querySelectorAll("[data-order]").forEach(sel => sel.onchange = () => {
        GPD.orders.setStatus(sel.dataset.order, sel.value);
        GPD.toast(`Order ${sel.dataset.order} → ${sel.value}`);
        renderDashboard();
      });
    }

    /* ---------- Customers ---------- */
    function renderCustomers() {
      const orders = GPD.orders.all();
      const byEmail = new Map();
      orders.forEach(o => {
        const c = byEmail.get(o.email) || { name: o.customer, email: o.email, orders: 0, spent: 0 };
        c.orders++; c.spent += o.total; byEmail.set(o.email, c);
      });
      GPD.auth.users().forEach(u => {
        if (!byEmail.has(u.email)) byEmail.set(u.email, { name: u.name, email: u.email, orders: 0, spent: 0, joined: u.joined, points: u.points });
        else Object.assign(byEmail.get(u.email), { joined: u.joined, points: u.points });
      });
      const list = [...byEmail.values()].sort((a, b) => b.spent - a.spent);
      document.getElementById("asec-customers").innerHTML = `
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Lifetime value</th><th>Gold points</th><th>Joined</th></tr></thead>
          <tbody>${list.map(c => `<tr>
            <td><b>${c.name}</b></td><td>${c.email}</td><td>${c.orders}</td>
            <td><b>${money(c.spent)}</b></td><td>${c.points ?? "—"}</td><td>${c.joined || "—"}</td>
          </tr>`).join("")}</tbody>
        </table></div>`;
    }

    /* ---------- Coupons ---------- */
    function renderCoupons() {
      const custom = GPD.store.get("admin_coupons", []);
      const all = [...GPD.COUPONS, ...custom];
      document.getElementById("asec-coupons").innerHTML = `
        <div class="chart-card">
          <h3>Create coupon</h3>
          <form id="coupon-form" class="form-grid" style="margin-top:12px">
            <div class="field"><label>Code *</label><input name="code" style="text-transform:uppercase" required></div>
            <div class="field"><label>Type</label><select name="type"><option value="percent">% off</option><option value="fixed">$ off</option><option value="ship">Free shipping</option></select></div>
            <div class="field"><label>Value</label><input name="value" type="number" min="0" value="10"></div>
            <div class="field"><label>Minimum order ($)</label><input name="min" type="number" min="0" value="0"></div>
            <div class="full"><button class="btn btn-primary" type="submit">Create Coupon</button></div>
          </form>
        </div>
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Code</th><th>Offer</th><th>Minimum</th><th>Source</th></tr></thead>
          <tbody>${all.map(c => `<tr>
            <td><b>${c.code}</b></td>
            <td>${c.type === "percent" ? c.value + "% off" : c.type === "fixed" ? "$" + c.value + " off" : "Free shipping"}</td>
            <td>${c.min ? money(c.min) : "—"}</td>
            <td>${GPD.COUPONS.includes(c) ? "Built-in" : "Custom"}</td>
          </tr>`).join("")}</tbody>
        </table></div>`;
      document.getElementById("coupon-form").addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const code = f.get("code").toUpperCase().trim();
        const c = { code, type: f.get("type"), value: +f.get("value"), min: +f.get("min"), desc: "Custom coupon" };
        GPD.store.set("admin_coupons", [...custom.filter(x => x.code !== code), c]);
        GPD.COUPONS.push(c);
        GPD.toast(`<span class="gold">✓</span> Coupon ${code} created`);
        renderCoupons();
      });
    }

    /* ---------- Blog ---------- */
    function renderBlog() {
      document.getElementById("asec-blog").innerHTML = `
        <div class="admin-table-wrap"><table class="admin-table">
          <thead><tr><th>Title</th><th>Category</th><th>Author</th><th>Published</th><th></th></tr></thead>
          <tbody>${GPD.BLOG_POSTS.map(b => `<tr>
            <td><b>${b.title}</b></td><td>${b.cat}</td><td>${b.author}</td><td>${b.date}</td>
            <td><a class="link-arrow" href="blog-post.html?id=${b.id}" target="_blank" rel="noopener">Preview →</a></td>
          </tr>`).join("")}</tbody>
        </table></div>
        <p class="muted mt-2" style="font-size:.85rem">Connect a CMS or database to enable post editing; this demo lists the built-in editorial content.</p>`;
    }

    /* ---------- Settings ---------- */
    function renderSettings() {
      const s = GPD.store.get("settings", { store: "GPD Classic Booty", email: "hello@gpdclassicbooty.com", phone: "+231 77 000 0000", freeShip: GPD.FREE_SHIP_THRESHOLD, ga: "", notifyEmail: true, notifySms: true });
      document.getElementById("asec-settings").innerHTML = `
        <form class="chart-card form-grid" id="settings-form" style="max-width:760px">
          <div class="field"><label>Store name</label><input name="store" value="${s.store}"></div>
          <div class="field"><label>Support email</label><input name="email" value="${s.email}"></div>
          <div class="field"><label>Support phone</label><input name="phone" value="${s.phone}"></div>
          <div class="field"><label>Free shipping threshold ($)</label><input name="freeShip" type="number" value="${s.freeShip}"></div>
          <div class="field full"><label>Google Analytics ID</label><input name="ga" placeholder="G-XXXXXXXXXX" value="${s.ga}"></div>
          <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="notifyEmail" ${s.notifyEmail ? "checked" : ""} style="accent-color:var(--gold)"> Send order emails to customers</label>
          <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="notifySms" ${s.notifySms ? "checked" : ""} style="accent-color:var(--gold)"> Send SMS delivery updates</label>
          <div class="full"><button class="btn btn-primary" type="submit">Save Settings</button></div>
        </form>`;
      document.getElementById("settings-form").addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        GPD.store.set("settings", {
          store: f.get("store"), email: f.get("email"), phone: f.get("phone"),
          freeShip: +f.get("freeShip"), ga: f.get("ga"),
          notifyEmail: !!f.get("notifyEmail"), notifySms: !!f.get("notifySms")
        });
        GPD.FREE_SHIP_THRESHOLD = +f.get("freeShip");
        GPD.toast('<span class="gold">✓</span> Settings saved');
      });
    }

    function renderAll() {
      renderDashboard(); renderProducts(); renderCategories(); renderInventory();
      renderOrders(); renderCustomers(); renderCoupons(); renderBlog(); renderSettings();
    }

    boot();
  });
})();
