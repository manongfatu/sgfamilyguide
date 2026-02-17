# Singapore Adventure 2026 — Family Trip Guide

A one-page, mobile-first interactive travel guide for a Singapore trip (Sep 7–13, 2026). Use it live on phone or tablet during the trip.

## Features

- **Hero** — Full-screen hero with video and “Start Today’s Plan” CTA
- **Sticky nav** — Day 1–7 + Suggestions; smooth scroll, active section highlight; mobile bottom bar + hamburger
- **Daily itinerary** — Timeline layout (morning/afternoon/evening/night), activity cards, badges (food, transport, attraction, rest)
- **MRT route guide** — Per-day transport section with line colors and station sequence
- **Navigate via MRT** — On each activity card; opens bottom sheet with route, steps, and “Start Navigation”
- **GPS** — Detects nearest MRT station (or manual pick) and shows “You are near: [Station]”
- **Today’s Plan** — Floating button opens overlay with only that day’s schedule
- **MRT Mode** — Floating button for one-tap access to today’s first route or station picker
- **Suggestions** — Swipeable cards (eats, coffee, photos, rest, rain backup, MRT tips) with dots
- **Media** — Image strip + lightbox on Jewel Changi card; lazy loading
- **UX** — Scroll progress bar, back-to-top, sticky day label, scroll-reveal animations, high-contrast and reduced-motion friendly

## Tech

- Plain HTML, CSS, JavaScript (no build step)
- Satoshi font (CDN)
- Semantic HTML, responsive (mobile-first), accessible

## How to run

Open `index.html` in a browser, or serve the folder with any static server:

```bash
# Python
python3 -m http.server 8080

# Node
npx serve .
```

Then open `http://localhost:8080`. For GPS, use HTTPS or localhost.

## Customize

- **Itinerary** — Edit each `.day-section` and `.timeline-card` in `index.html`.
- **MRT routes** — Adjust `.mrt-route-diagram` and `data-from` / `data-to` on “Navigate via MRT” buttons.
- **Stations** — Edit `MRT_STATIONS` and `STATION_COORDS` in `app.js` to add/change stations and coordinates.
- **Hero video** — Replace the `<source src="...">` in the hero `<video>` with your own file or URL.
- **Images** — Replace Unsplash URLs in the Jewel media strip and add more `.media-strip` blocks where needed.

## Offline

Preload the page (e.g. “Add to Home Screen” or save for offline). MRT steps and station list are in the bundle; only map tiles (if you add them later) would need a connection.
