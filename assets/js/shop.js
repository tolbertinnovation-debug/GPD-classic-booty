/* GPD Classic Booty — Shop page: filter / search / sort / paginate */
(function () {
  const GPD = window.GPD;
  const PER_PAGE = 12;

  document.addEventListener("DOMContentLoaded", () => {
    const products = GPD.getProducts();
    const params = new URLSearchParams(location.search);

    const state = {
      cats: params.get("cat") ? [params.get("cat")] : [],
      min: null, max: null,
      sizes: [], colors: [],
      rating: 0,
      sale: params.get("filter") === "sale",
      isNew: params.get("filter") === "new",
      best: params.get("filter") === "best",
      q: params.get("q") || "",
      sort: "featured",
      view: "grid",
      page: 1
    };

    /* ---- Build filter widgets ---- */
    const catBox = document.getElementById("f-cats");
    catBox.innerHTML = GPD.CATEGORIES.map(c => {
      const n = products.filter(p => p.category === c.id).length;
      return `<label><input type="checkbox" value="${c.id}" ${state.cats.includes(c.id) ? "checked" : ""}> ${c.name} <span class="muted" style="margin-left:auto">${n}</span></label>`;
    }).join("");

    const allSizes = [...new Set(products.flatMap(p => p.sizes))];
    document.getElementById("f-sizes").innerHTML =
      allSizes.slice(0, 14).map(s => `<button class="chip" data-size="${s}">${s}</button>`).join("");

    const COLOR_HEX = {
      Black: "#111", White: "#fff", Navy: "#1c2b4a", Charcoal: "#3a3a3a", Gold: "#c9a227",
      "Sky Blue": "#7ab8e8", Khaki: "#b0986a", Olive: "#6a7a3a", Camel: "#b08a56", "Grey Marl": "#9a9a9a",
      "Army Green": "#4a5a34", Champagne: "#e8d9b0", Emerald: "#0e7a50", Burgundy: "#6a1028",
      Ivory: "#f4efe2", Blush: "#e8b8c0", Indigo: "#2a3a6a", "Washed Black": "#2a2a2a",
      "Light Blue": "#a8c8e8", Oat: "#d8cbb0", "Dusty Rose": "#c08a90", Cognac: "#8a4a1a",
      Nude: "#d8b090", "Dark Brown": "#3a2818", Beige: "#d8c8a8", Red: "#c02828", Tan: "#c09a6a",
      Cream: "#f0e8d0", Brown: "#5a3a1a", "Rose Gold": "#d8a090", Silver: "#c0c0c8",
      "Matte Black": "#1a1a1a", Mocha: "#6a4a3a", Sage: "#a8b89a", Forest: "#2a5a3a",
      Volt: "#c8e820", Sand: "#d8c8a0"
    };
    const allColors = [...new Set(products.flatMap(p => p.colors))].filter(c => COLOR_HEX[c]).slice(0, 18);
    document.getElementById("f-colors").innerHTML = allColors.map(c =>
      `<button class="color-dot" data-color="${c}" title="${c}" aria-label="${c}" style="background:${COLOR_HEX[c]}"></button>`).join("");

    document.getElementById("f-sale").checked = state.sale;
    document.getElementById("f-new").checked = state.isNew;
    document.getElementById("f-best").checked = state.best;
    if (state.q) document.getElementById("shop-search").value = state.q;

    if (state.cats.length) {
      const c = GPD.CATEGORIES.find(c => c.id === state.cats[0]);
      if (c) document.getElementById("shop-title").textContent = c.name;
    } else if (state.sale) document.getElementById("shop-title").textContent = "Sale";
    else if (state.isNew) document.getElementById("shop-title").textContent = "New Arrivals";
    else if (state.best) document.getElementById("shop-title").textContent = "Best Sellers";

    /* ---- Filtering pipeline ---- */
    function filtered() {
      let list = products.slice();
      if (state.cats.length) list = list.filter(p => state.cats.includes(p.category));
      if (state.min != null) list = list.filter(p => p.price >= state.min);
      if (state.max != null) list = list.filter(p => p.price <= state.max);
      if (state.sizes.length) list = list.filter(p => p.sizes.some(s => state.sizes.includes(s)));
      if (state.colors.length) list = list.filter(p => p.colors.some(c => state.colors.includes(c)));
      if (state.rating) list = list.filter(p => p.rating >= state.rating);
      if (state.sale) list = list.filter(p => p.oldPrice);
      if (state.isNew) list = list.filter(p => p.badge === "new");
      if (state.best) list = list.filter(p => p.badge === "best");
      if (state.q) {
        const q = state.q.toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
          || (p.tags || []).some(t => t.includes(q)) || GPD.catName(p.category).toLowerCase().includes(q));
      }
      switch (state.sort) {
        case "price-asc": list.sort((a, b) => a.price - b.price); break;
        case "price-desc": list.sort((a, b) => b.price - a.price); break;
        case "rating": list.sort((a, b) => b.rating - a.rating); break;
        case "newest": list.sort((a, b) => (b.badge === "new") - (a.badge === "new")); break;
        case "name": list.sort((a, b) => a.name.localeCompare(b.name)); break;
        default: list.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0) || b.reviews - a.reviews);
      }
      return list;
    }

    function render() {
      const list = filtered();
      const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      state.page = Math.min(state.page, pages);
      const slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

      const grid = document.getElementById("shop-grid");
      grid.classList.toggle("list-view", state.view === "list");
      grid.innerHTML = slice.map(GPD.productCard).join("");
      document.getElementById("result-count").textContent =
        `${list.length} product${list.length === 1 ? "" : "s"} found`;
      document.getElementById("shop-empty").classList.toggle("hidden", list.length > 0);

      const pag = document.getElementById("pagination");
      pag.innerHTML = pages > 1
        ? Array.from({ length: pages }, (_, i) =>
            `<button class="${i + 1 === state.page ? "active" : ""}" data-page="${i + 1}">${i + 1}</button>`).join("")
        : "";
    }

    /* ---- Events ---- */
    catBox.addEventListener("change", () => {
      state.cats = [...catBox.querySelectorAll("input:checked")].map(i => i.value);
      state.page = 1; render();
    });
    document.getElementById("f-min").addEventListener("input", e => { state.min = e.target.value ? +e.target.value : null; state.page = 1; render(); });
    document.getElementById("f-max").addEventListener("input", e => { state.max = e.target.value ? +e.target.value : null; state.page = 1; render(); });
    document.getElementById("f-sizes").addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      b.classList.toggle("selected");
      state.sizes = [...document.querySelectorAll("#f-sizes .selected")].map(x => x.dataset.size);
      state.page = 1; render();
    });
    document.getElementById("f-colors").addEventListener("click", e => {
      const b = e.target.closest(".color-dot"); if (!b) return;
      b.classList.toggle("selected");
      state.colors = [...document.querySelectorAll("#f-colors .selected")].map(x => x.dataset.color);
      state.page = 1; render();
    });
    document.getElementById("f-rating").addEventListener("change", e => { state.rating = +e.target.value; state.page = 1; render(); });
    ["f-sale", "f-new", "f-best"].forEach(id => {
      document.getElementById(id).addEventListener("change", e => {
        if (id === "f-sale") state.sale = e.target.checked;
        if (id === "f-new") state.isNew = e.target.checked;
        if (id === "f-best") state.best = e.target.checked;
        state.page = 1; render();
      });
    });
    document.getElementById("shop-search").addEventListener("input", e => { state.q = e.target.value.trim(); state.page = 1; render(); });
    document.getElementById("shop-sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
    document.getElementById("view-grid").onclick = function () { state.view = "grid"; this.classList.add("active"); document.getElementById("view-list").classList.remove("active"); render(); };
    document.getElementById("view-list").onclick = function () { state.view = "list"; this.classList.add("active"); document.getElementById("view-grid").classList.remove("active"); render(); };
    document.getElementById("pagination").addEventListener("click", e => {
      const b = e.target.closest("[data-page]"); if (!b) return;
      state.page = +b.dataset.page; render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const clearAll = () => {
      Object.assign(state, { cats: [], min: null, max: null, sizes: [], colors: [], rating: 0, sale: false, isNew: false, best: false, q: "", page: 1 });
      document.querySelectorAll("#filters input[type=checkbox]").forEach(i => i.checked = false);
      document.querySelectorAll("#filters .selected").forEach(el => el.classList.remove("selected"));
      document.getElementById("f-min").value = ""; document.getElementById("f-max").value = "";
      document.getElementById("shop-search").value = "";
      document.querySelector("#f-rating input[value='0']").checked = true;
      document.getElementById("shop-title").textContent = "Shop the Collection";
      render();
    };
    document.getElementById("clear-filters").onclick = clearAll;
    document.getElementById("empty-clear").onclick = clearAll;

    /* Mobile filter drawer */
    const fl = document.getElementById("filters");
    const scrim = document.getElementById("filter-scrim");
    document.getElementById("filters-open").onclick = () => { fl.classList.add("open"); scrim.classList.add("show"); };
    scrim.onclick = () => { fl.classList.remove("open"); scrim.classList.remove("show"); };

    render();
  });
})();
