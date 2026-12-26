// Menupagina: zoeken, filteren en de keuze in de link bewaren.
(async () => {
  const { laad, sleutel, el, titel: gerechtTitel, euro } = window.PANHUIS.menu;
  const $ = (s) => document.querySelector(s);
  const lijst = $("#menu-lijst"), zoek = $("#zoek"), prijs = $("#prijs"), cats = $("#categorieen"),
    labelVak = $("#labels"), telling = $("#telling"), wis = $("#wis");

  const { gerechten, reserve } = await laad();
  $("#menu-melding").hidden = !reserve;

  const uniek = (l) => [...new Map(l.map((x) => [sleutel(x), x])).entries()];
  const categorieen = uniek(gerechten.map((g) => g.categorie));
  const labels = uniek(gerechten.flatMap((g) => g.labels));

  const url = new URLSearchParams(location.search);
  const bestaat = (paren, k) => paren.some(([x]) => x === k);
  let cat = bestaat(categorieen, url.get("cat")) ? url.get("cat") : "";
  const gekozen = new Set(url.getAll("label").filter((l) => bestaat(labels, l)));
  zoek.value = url.get("q") || "";
  prijs.value = url.get("max") || "";
  if (prijs.selectedIndex < 0) prijs.value = "";

  function knop(k, tekst, klik) {
    const b = el("button", "", tekst);
    b.type = "button";
    b.dataset.k = k;
    b.addEventListener("click", klik);
    return b;
  }
  cats.append(...[["", "Alles"], ...categorieen].map(([k, t]) => knop(k, t, () => { cat = k; teken(); })));
  labelVak.append(...labels.map(([k, t]) => knop(k, t, () => { gekozen.delete(k) || gekozen.add(k); teken(); })));

  function gerecht(g) {
    const li = el("li", "gerecht");
    const tekst = el("div", "gerecht-tekst");
    tekst.append(gerechtTitel(g));
    if (g.omschrijving) tekst.append(el("p", "", g.omschrijving));
    const p = el("div", "gerecht-prijs");
    for (const { maat, bedrag } of g.prijzen) {
      const regel = el("span");
      if (maat || g.voor) regel.append(el("small", "", maat || g.voor), " ");
      regel.append(euro(bedrag));
      p.append(regel);
    }
    li.append(tekst, p);
    return li;
  }

  function teken() {
    const woorden = sleutel(zoek.value).split(/\s+/).filter(Boolean);
    const max = Number(prijs.value) || Infinity;
    const past = gerechten.filter((g) =>
      (!cat || sleutel(g.categorie) === cat) &&
      (max === Infinity || (g.vanaf !== null && g.vanaf <= max)) &&
      [...gekozen].every((l) => g.labels.some((x) => sleutel(x) === l)) &&
      woorden.every((w) => g.zoek.includes(w)));

    for (const b of cats.children) b.setAttribute("aria-pressed", String(b.dataset.k === cat));
    for (const b of labelVak.children) b.setAttribute("aria-pressed", String(gekozen.has(b.dataset.k)));

    lijst.replaceChildren(...categorieen.flatMap(([k, titel]) => {
      const eigen = past.filter((g) => sleutel(g.categorie) === k);
      if (!eigen.length) return [];
      const groep = el("section", "groep");
      const ul = el("ul");
      ul.append(...eigen.map(gerecht));
      groep.append(el("h2", "", titel), ul);
      return [groep];
    }));
    if (!past.length) lijst.append(el("p", "leeg", "Geen gerechten gevonden. Probeer een ander woord of wis de filters."));

    const filtert = cat || gekozen.size || woorden.length || prijs.value;
    telling.textContent = `${past.length} ${past.length === 1 ? "gerecht" : "gerechten"}`;
    wis.hidden = !filtert;

    const q = new URLSearchParams();
    if (zoek.value.trim()) q.set("q", zoek.value.trim());
    if (cat) q.set("cat", cat);
    if (prijs.value) q.set("max", prijs.value);
    for (const l of gekozen) q.append("label", l);
    try { history.replaceState(null, "", q.size ? `?${q}` : location.pathname); } catch { /* file:// */ }
  }

  zoek.addEventListener("input", teken);
  prijs.addEventListener("change", teken);
  $("#zoekvorm").addEventListener("submit", (e) => { e.preventDefault(); zoek.blur(); });
  wis.addEventListener("click", () => {
    zoek.value = ""; prijs.value = ""; cat = ""; gekozen.clear();
    teken();
    zoek.focus();
  });
  lijst.setAttribute("aria-busy", "false");
  teken();
  const actief = cats.querySelector('[aria-pressed="true"]');
  if (actief) cats.scrollLeft = actief.offsetLeft - cats.offsetLeft - 16;
})();
