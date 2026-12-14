# شبّاك — Shubbak Coffee ☕

**Live:** https://yousefjoox.github.io/shubbak-coffee/

![Shubbak preview](preview.jpg)

موقع تجريبي (Concept) لكافيه ومحمصة في وسط البلد، القاهرة. الصفحة بتحكي حكاية بالسكرول: موظف بيجري في شارع قصر النيل والقهوة في إيده، بيتكعبل في بلاطة وسط البلد والقهوة بتتدلق… وبعدها الكاميرا بتدخل من **الشباك** لجوّه الكافيه.

A concept landing page for a specialty café in Downtown Cairo, built as a **scroll-driven story**: a man runs down Kasr El Nil Street, trips on a loose sidewalk tile, spills his coffee — and the camera flies through the café's window into the shop.

## Features
- Scroll film made entirely of hand-coded SVG (Khedivial facades, fuul cart, newspaper kiosk, black-and-white taxi, pigeons, Cairo Tower skyline) — no stock images, no AI video
- Runner animated with simple kinematics; the spill, the zoom through the window and the interior are all driven by scroll position
- Arabic (RTL) + English, switchable
- Menu with tabs, roastery bean cards, map, mobile-friendly camera framing
- Fast: ~270 KB total, no build step

## Tech
HTML · CSS · vanilla JS · [GSAP ScrollTrigger](https://gsap.com) · [Lenis](https://lenis.darkroom.engineering) smooth scroll

## Run locally
```bash
python3 -m http.server 5500
```
Then open http://localhost:5500

> ⚠️ Concept / demo project for a design portfolio — Shubbak is not a real shop.

Design & code: [yousefJooX](https://github.com/yousefJooX)
