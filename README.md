# Lantern Picture House — cinema seat booking

![Lantern at work: choosing a film and showtime, picking seats on the map, and the booking reference appearing](docs/preview.gif)

A small repertory cinema booking flow: pick a film, pick a showtime, choose seats on a seat map, watch the total update, confirm and get a booking reference.

**Live demo:** https://sabernasser-stack.github.io/lantern-cinema/

**This is a self-built demo.** The cinema, the films and the prices are invented, and no booking is made or charged.

## What it demonstrates

- Film list rendered from one data array, with per-film showtimes.
- Seat map generated in JavaScript: 6 rows by 10 seats, with a deterministic taken pattern per film and showtime so the map stays stable between visits.
- Selection rules enforced in the UI: six seats maximum, taken seats disabled and labelled for screen readers.
- Live totals: ticket subtotal, fixed booking fee, and a confirm step that produces a reference.
- Dark cinema palette on CSS custom properties; collapses to one column on phones.

## Tech

Plain HTML, CSS and JavaScript. Google Fonts is the only external request.

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server 8080`.

## Structure

```
index.html
css/styles.css
js/app.js
```

## Author

**Eng Saber** — front-end developer and UI designer.

- Mostaql: https://mostaql.com/u/sabernasser
- Fiverr: https://www.fiverr.com/saber_nasser
- Freelancer: https://www.freelancer.com/u/sabernasser
- LinkedIn: https://www.linkedin.com/in/saber-nasser-b3685740b
