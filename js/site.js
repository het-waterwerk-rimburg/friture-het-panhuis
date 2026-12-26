// Openingstijden, actuele status en de kaart. Werkt op elke pagina.
(() => {
  const { tijden } = window.PANHUIS;
  const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  const hoofdletter = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // Altijd de tijd in Landgraaf, ook als de bezoeker in een andere tijdzone zit.
  function nuInLandgraaf(datum = new Date()) {
    const d = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(datum).map((x) => [x.type, x.value]));
    return { dag: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(d.weekday), tijd: `${d.hour}:${d.minute}` };
  }

  function status(datum) {
    const { dag, tijd } = nuInLandgraaf(datum);
    const vandaag = tijden[dag];
    if (vandaag && tijd >= vandaag[0] && tijd < vandaag[1]) return { open: true, tekst: `Nu open tot ${vandaag[1]} uur` };
    if (vandaag && tijd < vandaag[0]) return { open: false, tekst: `Vandaag open vanaf ${vandaag[0]} uur` };
    for (let i = 1; i <= 7; i++) {
      const d = (dag + i) % 7;
      if (tijden[d]) return { open: false, tekst: `Nu gesloten, ${i === 1 ? "morgen" : DAGEN[d]} open vanaf ${tijden[d][0]} uur` };
    }
    return { open: false, tekst: "Nu gesloten" };
  }
  window.PANHUIS.status = status;

  function toonStatus() {
    const s = status();
    for (const el of document.querySelectorAll("[data-status]")) {
      el.textContent = s.tekst;
      el.classList.toggle("is-open", s.open);
    }
  }
  toonStatus();
  setInterval(toonStatus, 60000);

  const { dag: vandaag } = nuInLandgraaf();
  for (const tabel of document.querySelectorAll("[data-tijden]")) {
    for (const d of WEEK) {
      const rij = tabel.insertRow();
      if (d === vandaag) rij.className = "vandaag";
      const kop = document.createElement("th");
      kop.scope = "row";
      kop.textContent = hoofdletter(DAGEN[d]);
      rij.append(kop);
      rij.insertCell().textContent = tijden[d] ? `${tijden[d][0]} – ${tijden[d][1]}` : "Gesloten";
    }
  }

  // De kaart van Google laadt pas na een klik, zodat er vooraf geen cookies worden geplaatst.
  const knop = document.querySelector("[data-kaart]");
  knop?.addEventListener("click", () => {
    const kaart = document.createElement("iframe");
    kaart.title = "Kaart met Friture Het Panhuis, Markt 3 in Landgraaf";
    kaart.src = "https://www.google.com/maps?q=Friture+Het+Panhuis,+Markt+3,+6372+AT+Landgraaf&hl=nl&z=16&output=embed";
    kaart.referrerPolicy = "no-referrer-when-downgrade";
    knop.parentElement.replaceChildren(kaart);
  });

  // Bedrijfsgegevens voor zoekmachines, met dezelfde tijden als op de pagina.
  const EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "FastFoodRestaurant", name: "Friture Het Panhuis",
    telephone: "+31455313132", priceRange: "€", foundingDate: "1969",
    address: { "@type": "PostalAddress", streetAddress: "Markt 3", postalCode: "6372 AT", addressLocality: "Landgraaf", addressCountry: "NL" },
    geo: { "@type": "GeoCoordinates", latitude: 50.8918939, longitude: 6.0159548 },
    openingHoursSpecification: WEEK.filter((d) => tijden[d]).map((d) => ({
      "@type": "OpeningHoursSpecification", dayOfWeek: EN[d], opens: tijden[d][0], closes: tijden[d][1] })),
  });
  document.head.append(ld);
})();
