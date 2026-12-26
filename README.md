# Friture Het Panhuis

Web estática en neerlandés: `index.html`, `menu.html`, `over-ons.html` y `contact.html`. Se abre con doble clic en `index.html`; no hay que instalar nada.

## Qué se cambia y dónde

| Qué | Dónde |
| --- | --- |
| Platos y precios | `menu.csv` y después `node tools/menu-lokaal-maken.js` (o Google Sheets) |
| Horario | `js/config.js` |
| Reseñas de Google | `js/reviews.js` (`sterren`: 1 a 5) |
| Nota media de Google | `index.html`, sección `reviews` |
| Colores | primeras líneas de `css/styles.css`; los del tema oscuro, en `data-thema="donker"` |

## Google Sheets y columnas del menú

Los pasos están en neerlandés en `HANDLEIDING-MENU.md`. El archivo que se importa es `menu-google-sheets.xlsx`, y su pestaña `uitleg` explica cada columna.

Si la hoja no carga, la web muestra el menú local (`js/menu-lokaal.js`) y avisa al visitante.

## Al publicar

Cambia `og:image` en las cuatro páginas por la dirección completa, por ejemplo `https://tudominio.nl/img/delen.jpg`.
