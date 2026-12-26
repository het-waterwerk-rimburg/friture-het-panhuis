// Haalt het menu op (Google Sheets of lokaal) en maakt er een lijst gerechten van.
(() => {
  const VERPLICHT = ["categorie", "naam"];
  const sleutel = (t = "") => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

  function leesCSV(tekst) {
    const rijen = [];
    let rij = [], cel = "", quote = false;
    tekst = tekst.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    for (let i = 0; i < tekst.length; i++) {
      const c = tekst[i];
      if (quote) {
        if (c === '"' && tekst[i + 1] === '"') { cel += '"'; i++; }
        else if (c === '"') quote = false;
        else cel += c;
      } else if (c === '"') quote = true;
      else if (c === ",") { rij.push(cel); cel = ""; }
      else if (c === "\n") { rij.push(cel); rijen.push(rij); rij = []; cel = ""; }
      else cel += c;
    }
    if (cel || rij.length) { rij.push(cel); rijen.push(rij); }
    return rijen;
  }

  // Leest 3.25, 3,25 en € 3,25. Leeg of onleesbaar wordt null.
  function getal(t = "") {
    let n = t.replace(/[€\s]/g, "");
    if (n.includes(",")) n = n.replace(/\./g, "").replace(",", ".");
    return n && Number.isFinite(Number(n)) ? Number(n) : null;
  }

  function naarGerechten([kop = [], ...rijen]) {
    const kolommen = kop.map(sleutel);
    const mist = VERPLICHT.filter((k) => !kolommen.includes(k));
    if (mist.length) throw new Error(`Kolommen ontbreken: ${mist.join(", ")}`);
    const gerechten = rijen
      .map((r) => Object.fromEntries(kolommen.map((k, i) => [k, (r[i] || "").trim()])))
      .filter((g) => g.naam && g.categorie && !["nee", "no", "false", "onwaar", "0"].includes(sleutel(g.beschikbaar)))
      .map((g) => {
        const prijzen = [["", getal(g.prijs)], ["klein", getal(g.prijs_klein)], ["groot", getal(g.prijs_groot)]]
          .filter(([, p]) => p !== null)
          .map(([maat, bedrag]) => ({ maat, bedrag }));
        const labels = (g.labels || "").split(",").map((l) => l.trim()).filter(Boolean);
        return {
          nummer: g.nummer || "", categorie: g.categorie, naam: g.naam, omschrijving: g.omschrijving || "",
          prijzen, voor: g.prijs_tekst || "", labels, populair: getal(g.populair),
          vanaf: prijzen.length ? Math.min(...prijzen.map((p) => p.bedrag)) : null,
          zoek: sleutel([g.nummer, g.naam, g.categorie, g.omschrijving, ...labels].join(" ")),
        };
      });
    if (!gerechten.length) throw new Error("Het menu is leeg");
    return gerechten;
  }

  // Bij een lokaal geopend bestand (file://) blokkeert de browser fetch; dan via een script.
  function viaScript(url) {
    return new Promise((klaar, fout) => {
      const s = document.createElement("script");
      const einde = (actie, waarde) => { clearTimeout(wacht); s.remove(); actie(waarde); };
      const wacht = setTimeout(() => einde(fout, new Error("Google Sheets reageert niet")), 5000);
      window.panhuisSheet = (r) => {
        if (r.status === "error") return einde(fout, new Error(r.errors?.[0]?.detailed_message || "Google Sheets gaf een fout"));
        const tekst = (c) => (c?.v == null ? "" : String(typeof c.v === "number" ? c.v : c.f ?? c.v));
        einde(klaar, [r.table.cols.map((c) => c.label), ...r.table.rows.map((x) => x.c.map(tekst))]);
      };
      s.onerror = () => einde(fout, new Error("De sheet is niet bereikbaar of niet openbaar"));
      s.src = `${url}&tqx=responseHandler:panhuisSheet`;
      document.head.append(s);
    });
  }

  async function uitSheet(sheet, tabblad) {
    const id = (sheet.match(/\/d\/([\w-]+)/) || [, sheet])[1];
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?headers=1&sheet=${encodeURIComponent(tabblad)}`;
    if (location.protocol === "file:") return viaScript(url);
    const r = await fetch(`${url}&tqx=out:csv`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`Google Sheets antwoordde ${r.status}`);
    if (!(r.headers.get("content-type") || "").includes("csv")) throw new Error("De sheet is niet openbaar gedeeld");
    return leesCSV(await r.text());
  }

  async function laad() {
    const { googleSheet = "", tabblad = "menu" } = window.PANHUIS;
    const lokaal = () => naarGerechten(leesCSV(window.PANHUIS_MENU_LOKAAL));
    if (!googleSheet.trim()) return { gerechten: lokaal(), reserve: false };
    try {
      return { gerechten: naarGerechten(await uitSheet(googleSheet.trim(), tabblad)), reserve: false };
    } catch (e) {
      console.error("Het Panhuis: Google Sheets laden mislukt, lokaal menu gebruikt.", e);
      return { gerechten: lokaal(), reserve: true };
    }
  }

  const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
  function el(tag, klasse, tekst) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (tekst) e.textContent = tekst;
    return e;
  }
  // Kop van een gerecht: nummer en naam.
  function titel(g) {
    const h = el("h3");
    if (g.nummer) h.append(el("span", "nummer", g.nummer), " ");
    h.append(g.naam);
    return h;
  }
  window.PANHUIS.menu = { laad, sleutel, el, titel, euro: (n) => euro.format(n) };
})();
