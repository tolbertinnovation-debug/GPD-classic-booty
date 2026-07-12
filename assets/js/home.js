/* GPD Classic Booty — Homepage */
(function () {
  const GPD = window.GPD;
  document.addEventListener("DOMContentLoaded", () => {
    const products = GPD.getProducts();

    /* Hero visuals */
    const hv = document.getElementById("hero-visual");
    if (hv) hv.innerHTML = `
      <div class="card-img"><img src="${GPD.bannerImage("Runway Edit", "#241d0e", "#6a4a10", 400, 520)}" alt="Fashion model wearing the Gold Standard collection"></div>
      <div class="card-img"><img src="${GPD.bannerImage("Street Luxe", "#101820", "#3a4a5a", 400, 520)}" alt="Street style fashion look"></div>`;

    /* Collection banners */
    const setBanner = (id, title, c1, c2) => {
      const el = document.getElementById(id);
      if (el) el.insertAdjacentHTML("afterbegin", `<img src="${GPD.bannerImage(title, c1, c2, 900, 560)}" alt="">`);
    };
    setBanner("banner-men", "Men", "#14161a", "#3a4048");
    setBanner("banner-women", "Women", "#40101f", "#8a3a56");
    setBanner("banner-shoes", "Footwear", "#2a1c0a", "#6a4a1a");
    setBanner("banner-acc", "Accessories", "#1c1408", "#7a5a00");

    /* Countdown to midnight */
    const cd = document.getElementById("countdown");
    if (cd) {
      const tick = () => {
        const now = new Date();
        const end = new Date(now); end.setHours(23, 59, 59, 999);
        let s = Math.max(0, Math.floor((end - now) / 1000));
        const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
        cd.innerHTML = [["Hours", h], ["Mins", m], ["Secs", sec]]
          .map(([l, v]) => `<div class="unit"><b>${String(v).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
      };
      tick(); setInterval(tick, 1000);
    }

    /* Featured carousel */
    const featured = products.filter(p => p.badge).slice(0, 10);
    const track = document.getElementById("featured-track");
    if (track) {
      track.innerHTML = featured.map(p => `<div style="flex:0 0 calc(25% - 17px);min-width:230px">${GPD.productCard(p)}</div>`).join("");
      let pos = 0;
      const step = () => {
        const cardW = track.firstElementChild ? track.firstElementChild.offsetWidth + 22 : 260;
        const visible = Math.max(1, Math.floor(track.parentElement.offsetWidth / cardW));
        const maxPos = Math.max(0, featured.length - visible);
        return { cardW, maxPos };
      };
      const move = dir => {
        const { cardW, maxPos } = step();
        pos = Math.min(maxPos, Math.max(0, pos + dir));
        track.style.transform = `translateX(-${pos * cardW}px)`;
      };
      document.getElementById("feat-prev").onclick = () => move(-1);
      document.getElementById("feat-next").onclick = () => move(1);
      setInterval(() => { const { maxPos } = step(); pos >= maxPos ? (pos = -1, move(1)) : move(1); }, 6000);
    }

    /* Category tiles */
    const cg = document.getElementById("cat-grid");
    if (cg) cg.innerHTML = GPD.CATEGORIES.map(c => {
      const count = products.filter(p => p.category === c.id).length;
      return `<a class="cat-tile" href="shop.html?cat=${c.id}">
        <img src="${GPD.bannerImage(c.name.split(" ")[0], c.tint[0], c.tint[1], 400, 500)}" alt="${c.name}">
        <span class="label">${c.name}<small>${count} products</small></span>
      </a>`;
    }).join("");

    /* Best sellers & new arrivals */
    const bg = document.getElementById("best-grid");
    if (bg) bg.innerHTML = products.filter(p => p.badge === "best").slice(0, 4).map(GPD.productCard).join("");
    const ng = document.getElementById("new-grid");
    if (ng) ng.innerHTML = products.filter(p => p.badge === "new").slice(0, 4).map(GPD.productCard).join("");

    /* Recommendations */
    const rg = document.getElementById("reco-grid");
    if (rg) rg.innerHTML = GPD.recommend(4).map(GPD.productCard).join("");

    /* Testimonials */
    const tg = document.getElementById("testi-grid");
    if (tg) tg.innerHTML = GPD.TESTIMONIALS.slice(0, 6).map(t => `
      <div class="testi-card">
        <span class="stars">${"★".repeat(t.stars)}<span class="muted">${"★".repeat(5 - t.stars)}</span></span>
        <p>“${t.text}”</p>
        <div class="testi-who">
          <span class="avatar">${t.name[0]}</span>
          <div><b>${t.name}</b><small>${t.role}</small></div>
        </div>
      </div>`).join("");

    /* Instagram-style gallery */
    const ig = document.getElementById("insta-grid");
    if (ig) {
      const looks = [
        ["Airport Fit", "#1a1a1a", "#4a4a44"], ["Date Night", "#40101f", "#8a3a56"],
        ["Gold Hour", "#6a4a00", "#c9a227"], ["Gym Ready", "#0e3a2a", "#2a7a5a"],
        ["Street Luxe", "#101820", "#3a4a5a"], ["Sunday Best", "#2a1c0a", "#6a4a1a"]
      ];
      ig.innerHTML = looks.map(([t, a, b]) =>
        `<a class="insta-item" href="lookbook.html"><img src="${GPD.bannerImage(t, a, b, 400, 400)}" alt="${t} — customer style photo"></a>`).join("");
    }
  });
})();
