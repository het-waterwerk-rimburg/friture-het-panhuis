# Het menu beheren met Google Sheets

## Eenmalig instellen

1. Ga naar https://sheets.new en log in. Er opent een leeg spreadsheet.
2. Kies **Bestand > Instellingen**, zet **Landinstelling** op **Nederland** en sla op.
3. Kies **Bestand > Importeren > Uploaden** en selecteer `menu-google-sheets.xlsx`.
4. Kies bij **Importlocatie** voor **Spreadsheet vervangen** en klik op **Gegevens importeren**.
5. Controleer of het eerste tabblad `menu` heet, in kleine letters.
6. Klik op **Delen**. Zet **Algemene toegang** op **Iedereen met de link** en de rol op **Lezer**.
7. Klik op **Link kopiëren**.
8. Open `js/config.js` en plak de link tussen de aanhalingstekens:

   ```js
   googleSheet: "https://docs.google.com/spreadsheets/d/.../edit?usp=sharing",
   ```

9. Sla op en open `menu.html`. Test het: verander een prijs in de sheet en vernieuw de pagina.

Iedereen met de link kan de sheet lezen. Zet er dus geen privégegevens in.

## Het menu wijzigen

- **Prijs aanpassen:** typ alleen het getal, bijvoorbeeld `3,25`.
- **Gerecht verbergen:** zet `beschikbaar` op `nee`.
- **Gerecht toevoegen:** vul een nieuwe rij in met het volgende vrije nummer.
- **Homepage:** geef vier gerechten bij `populair` de cijfers 1 t/m 4.

Laat de bovenste rij en de naam van het tabblad staan. In het tabblad `uitleg` staat wat elke kolom doet.

## Als Google Sheets niet laadt

De website toont dan vanzelf het lokale menu, met een melding dat de prijzen ouder kunnen zijn. Wijzigingen in de sheet komen niet automatisch in dat lokale menu. Zo werk je het bij:

1. Open het tabblad `menu` in Google Sheets en kies **Bestand > Downloaden > Door komma's gescheiden waarden (.csv)**.
2. Vervang `menu.csv` door dat bestand.
3. Voer in de projectmap `node tools/menu-lokaal-maken.js` uit.
