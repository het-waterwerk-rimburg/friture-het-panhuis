// Licht of donker thema. Staat in de <head>, zodat de pagina meteen de juiste kleur heeft.
// Zonder eigen keuze volgt de site de instelling van het apparaat.
(() => {
  const SLEUTEL = "panhuis-thema";
  const root = document.documentElement;
  const systeem = matchMedia("(prefers-color-scheme: dark)");
  const lees = () => { try { return localStorage.getItem(SLEUTEL); } catch { return null; } };

  function pasToe() {
    const keuze = lees();
    const thema = keuze === "donker" || keuze === "licht" ? keuze : systeem.matches ? "donker" : "licht";
    zet(thema);
  }
  function zet(thema) {
    root.dataset.thema = thema;
    document.querySelector("#thema")?.setAttribute("aria-checked", String(thema === "donker"));
  }

  pasToe();
  systeem.addEventListener("change", pasToe);
  addEventListener("storage", pasToe); // ander tabblad
  addEventListener("pageshow", pasToe); // terug-knop
  document.addEventListener("DOMContentLoaded", () => {
    pasToe();
    document.querySelector("#thema").addEventListener("click", () => {
      const thema = root.dataset.thema === "donker" ? "licht" : "donker";
      try { localStorage.setItem(SLEUTEL, thema); } catch { /* geen opslag: geldt alleen op deze pagina */ }
      zet(thema);
    });
  });
})();
