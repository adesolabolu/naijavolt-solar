# NaijaVolt — Solar & Inverter Installers

A single-page website for a Nigerian solar and inverter business that also sells small solar generators. Built with plain HTML, CSS and JavaScript. Fonts and images are stored locally, so the page has no framework, no build step and no external asset requests.

## Run it locally

```bash
npm start
```

Open `http://127.0.0.1:3000`. To use another port: `PORT=4173 npm start`. You can also open `index.html` directly in a browser. `server.js` is only a small local preview server. Any static host can serve the folder as-is.

`npm run build` only checks the JavaScript syntax. There is no bundling step.

## What is on the page

- **Hero:** "No fuel. No noise. No dark nights." with an animated power-flow card that shows a house still on while the grid is off.
- **Power planner:** pick the appliances that must stay on and the generator hours per day. It returns a recommended inverter, battery and solar array, an indicative installed cost in Naira, estimated monthly fuel avoided and a rough payback.
- **Services:** whole-home solar and inverter installs, generator-to-solar switch, and small solar generators.
- **Shop:** four small solar generators with category filters and a quote basket. There is no online payment. A basket becomes a WhatsApp quote request.
- **Projects, trust section, FAQ and contact form.**
- **Quote dialog:** collects name, WhatsApp number, city and notes. It opens WhatsApp with the selected plan or basket already written into the message.

## Files

```
index.html                  All page content and section markup
assets/css/style.css        Full design system and responsive styles
assets/fonts/               Self-hosted Unbounded, Instrument Sans and Space Mono files
assets/images/              Local photos, product shots, project photos and favicon
assets/js/config.js         Phone, WhatsApp number and email
assets/js/main.js           Planner, filters, basket, dialogs, form validation and WhatsApp links
server.js                   Local preview server
package.json                npm start / build scripts
```

## Placeholders to replace before launch

Everything below is demo content, not verified business information:

1. **Contact details:** edit `assets/js/config.js` (`phoneDisplay`, `phoneIntl`, `email`). This updates phone, WhatsApp, email and form links across the page. The current number is a placeholder and will not reach a real business.
2. **Brand name and copy:** "NaijaVolt" is a concept name. Replace it in `index.html`, `README.md`, page title/meta tags, footer and logo wordmark if the business uses another name.
3. **Prices and product specs:** product names, descriptions, output, capacity, weight and "From" prices are in `index.html` (shop cards) and `PRODUCTS` in `assets/js/main.js` (basket and messages).
4. **Planner numbers:** appliance daily kWh values are `data-kwh` attributes in `index.html`. System tiers, price ranges, the 4.5 peak-sun-hour figure, the 3–4 kVA generator assumption and the ₦950/L petrol price are in `main.js` / the planner note. Update the copy in `index.html` when those assumptions change.
5. **Claims and proof:** the 4 cities, "1–2 days" installation, "12-month workmanship cover", "we reply within one business day", the trade-in offer, project case studies and the testimonial are sample content. Confirm or remove them before launch.
6. **Photos:** every image in `assets/images/` was generated for this demo. Replace them with real photos of the business's own work, team and products. Keep similar aspect ratios or update the `width` and `height` attributes on the image tags.
7. **WhatsApp forms:** forms and quote buttons compose a message and open WhatsApp in a new tab. Nothing is stored or sent to a server, and no payment is taken on the site. If no WhatsApp number is set in `config.js`, the buttons show a setup message instead.

## Notes on the planner

The planner is an indicative guide, not a quote. It assumes:
- 4.5 peak-sun hours per day and a 0.8 performance factor for panel sizing.
- LiFePO4 batteries with a small design margin.
- A typical 3–4 kVA petrol generator using about 1.1 L/h, running the selected hours every day, with petrol at ₦950/L.
- Payback uses the midpoint of the installed price range divided by the estimated monthly fuel spend. Battery replacement and maintenance are not included.

## Design tokens

| Token | Value | Use |
| --- | --- | --- |
| Electric indigo | `#141B6E` | Hero, header, calculator result |
| Sunflower | `#FFCE32` | Primary buttons, highlights, ticker |
| Mint | `#78E3AE` | Rotating seal, testimonial, live status |
| Paper | `#F2F1EA` | Page background, cards |
| Ink | `#0B1320` | Text, shop and footer backgrounds |

Display type is **Unbounded**; body type is **Instrument Sans**; small technical specs use **Space Mono**. All three are self-hosted in `assets/fonts/`.
