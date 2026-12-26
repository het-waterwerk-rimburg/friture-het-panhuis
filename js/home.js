// De vier populaire gerechten op de homepage (kolom "populair" in het menu, 1 t/m 4).
(async () => {
  const { laad, el, titel, euro } = window.PANHUIS.menu;
  const vak = document.querySelector("#populair-lijst");
  const { gerechten } = await laad();
  const top = gerechten.filter((g) => g.populair).sort((a, b) => a.populair - b.populair).slice(0, 4);
  vak.replaceChildren(...top.map((g) => {
    const li = el("li");
    const a = el("a");
    a.href = `menu.html?q=${encodeURIComponent(g.naam)}`;
    a.append(titel(g), el("p", "", g.omschrijving || g.labels.join(", ")));
    if (g.vanaf !== null)
      a.append(el("strong", "", `${g.prijzen.length > 1 || g.voor ? "vanaf " : ""}${euro(g.vanaf)}`));
    li.append(a);
    return li;
  }));
})();

// Google-reviews uit js/reviews.js, in een langzaam doorlopende carrousel.
(() => {
  const SNELHEID = 22; // pixels per seconde
  const { el } = window.PANHUIS.menu;
  const baan = document.querySelector("#reviews");
  const pauze = document.querySelector("#review-pauze");

  function kaart({ naam, sterren, tekst }) {
    const figuur = el("figure", tekst.length > 330 ? "breed" : "");
    const kop = el("figcaption");
    kop.append(el("b", "", naam));
    if (sterren) {
      const rij = el("span", "review-score");
      const s = el("span", "review-sterren");
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", `${sterren} van de 5 sterren`);
      s.append("★".repeat(sterren), el("i", "", "★".repeat(5 - sterren)));
      rij.append(s);
      kop.append(rij);
    }
    figuur.append(kop, el("blockquote", "", tekst));
    return figuur;
  }

  // Twee gelijke reeksen achter elkaar, zodat de carrousel zonder sprong rondloopt.
  function reeks(kopie) {
    const r = el("div", "reeks");
    r.append(...window.PANHUIS_REVIEWS.map(kaart));
    if (kopie) { r.setAttribute("aria-hidden", "true"); r.inert = true; }
    return r;
  }
  baan.replaceChildren(reeks(false), reeks(true));
  const lengte = () => baan.children[1].offsetLeft - baan.children[0].offsetLeft;

  let speelt = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let muis = false, focus = false, wachtTot = 0, plek = 0, vorige = 0;

  function toonPauze() {
    pauze.textContent = speelt ? "Pauzeer" : "Speel af";
  }
  pauze.addEventListener("click", () => { speelt = !speelt; wachtTot = 0; toonPauze(); });
  toonPauze();

  const wacht = (ms) => { wachtTot = performance.now() + ms; };
  baan.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") muis = true; });
  baan.addEventListener("pointerleave", () => { muis = false; });
  baan.addEventListener("focus", () => { focus = baan.matches(":focus-visible"); });
  baan.addEventListener("blur", () => { focus = false; });
  for (const soort of ["wheel", "touchstart", "touchmove", "touchend"])
    baan.addEventListener(soort, () => wacht(2500), { passive: true });

  function stap(richting) {
    wacht(5000);
    const l = lengte();
    if (richting < 0 && baan.scrollLeft < 5) baan.scrollLeft += l;
    if (richting > 0 && baan.scrollLeft >= l) baan.scrollLeft -= l;
    const rand = baan.scrollLeft + parseFloat(getComputedStyle(baan).scrollPaddingLeft);
    const starts = [...baan.querySelectorAll("figure")].map((f) => f.offsetLeft);
    const doel = richting > 0 ? starts.find((x) => x > rand + 5) : starts.findLast((x) => x < rand - 5);
    const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    baan.scrollBy({ left: (doel ?? 0) - rand, behavior: rustig ? "auto" : "smooth" });
  }
  document.querySelector("#review-vorige").addEventListener("click", () => stap(-1));
  document.querySelector("#review-volgende").addEventListener("click", () => stap(1));

  function beeld(nu) {
    const tijd = Math.min(nu - vorige, 100);
    vorige = nu;
    if (speelt && !muis && !focus && nu > wachtTot) {
      // Heeft de bezoeker zelf gescrold, ga dan vanaf die plek verder.
      if (Math.abs(plek - baan.scrollLeft) > 2) plek = baan.scrollLeft;
      plek += (SNELHEID * tijd) / 1000;
      if (plek >= lengte()) plek -= lengte();
      baan.scrollLeft = plek;
    }
    requestAnimationFrame(beeld);
  }
  requestAnimationFrame(beeld);
})();
