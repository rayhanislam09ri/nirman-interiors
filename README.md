# Nirman Interiors — Architecture & Interior Design Studio

A premium, responsive website for a Dhaka interior design studio: services with clear pricing, searchable project gallery, cost estimator, consultation booking, an **AI Assistant** chatbot (Bangla + English), and an **in-site Admin Panel**.

## Live link
Coming after GitHub Pages is enabled.

## Run locally
Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Admin Panel (inside the website)
This project keeps the admin panel **inside the website** (no separate admin page):

1. Open the website.
2. Tap the big **🔐 Admin Panel** button at the top-right of the header (also in the footer).
3. Demo password: `admin123`
4. The dashboard opens inside the site — manage projects, services, bookings, messages and settings. Changes save in `localStorage` and appear on the website immediately.

## AI Assistant
Tap the chat button at the bottom-right. It answers questions about services, prices, timelines, address and booking — in Bangla or English, with quick-question buttons.

## Tech
HTML5, CSS3 (custom properties, grid, animations), vanilla JavaScript, `localStorage`. No build step.

## Structure
```
index.html
css/style.css
js/app.js
README.md
```
