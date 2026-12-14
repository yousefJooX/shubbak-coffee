/* Shubbak — scroll film: a Downtown Cairo street, a runner, a spilled coffee, a window.
   Everything is generated SVG; render(p) is a pure function of scroll progress p∈[0,1]. */
(() => {
  'use strict';
  const GROUND = 700;      // where facades meet the sidewalk
  const GF = 200;          // ground-floor (shops) height
  const FH = 125;          // upper floor height
  const SW = 772;          // sidewalk front edge
  const FEET = 745;        // runner's feet line

  /* ---------- tiny helpers ---------- */
  let seed = 11;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const map = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = (t) => t * t * (3 - 2 * t);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const $ = (id) => document.getElementById(id);
  const T = (el, s) => el && el.setAttribute('transform', s);

  const PALS = [
    { wall: '#dcb97f', dark: '#b8915a', trim: '#efdcae' },
    { wall: '#e6d2ab', dark: '#c3a87c', trim: '#f6e8c8' },
    { wall: '#cc8f60', dark: '#a86e45', trim: '#e7bb92' },
    { wall: '#d9a796', dark: '#b88070', trim: '#efcbbd' },
    { wall: '#c4b89e', dark: '#9f937a', trim: '#ddd3bc' },
    { wall: '#e2b866', dark: '#bf9346', trim: '#f3d89f' },
  ];
  const SHUT = ['#4f6b5a', '#7a4a2c', '#56757c', '#6d5b3c'];
  const SIGNS = [
    { t: 'مكتبة النيل', bg: '#1f3b2f', fg: '#f1dca7' },
    { t: 'ساعات وفا', bg: '#7c2a22', fg: '#f6e6c4' },
    { t: 'أحذية الأمل', bg: '#20304f', fg: '#f2e2b8' },
    { t: 'استوديو فؤاد', bg: '#e9c46a', fg: '#2a1a10' },
    { t: 'صيدلية الميدان', bg: '#1d6b4f', fg: '#ffffff' },
    { t: 'ترزي حسن', bg: '#5a3a28', fg: '#f6e6c4' },
    { t: 'نظارات النور', bg: '#264653', fg: '#f4e3b5' },
    { t: 'عصير قصب', bg: '#3d7a3a', fg: '#fff6d6' },
    { t: 'حلواني الجوهرة', bg: '#8c2f39', fg: '#ffe8b8' },
  ];

  const arch = (x, y, w, h) => { const r = w / 2; return `M${x},${y + h}V${y + r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h}Z`; };

  /* ---------- facade pieces ---------- */
  function windowSVG(cx, y, w, h, pal, type, shut) {
    const x = cx - w / 2;
    let s = `<path d="${arch(x - 7, y - 7, w + 14, h + 9)}" fill="${pal.trim}"/>`;
    s += `<path d="${arch(x - 7, y - 7, w + 14, h + 9)}" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="2"/>`;
    s += `<rect x="${cx - 5}" y="${y - 10}" width="10" height="13" fill="${pal.trim}" stroke="${pal.dark}" stroke-width="1"/>`;
    if (type === 'closed') {
      s += `<path d="${arch(x, y, w, h)}" fill="${shut}"/>`;
      for (let yy = y + w / 2 - 6; yy < y + h - 3; yy += 5) s += `<rect x="${x + 2}" y="${yy}" width="${w - 4}" height="1.6" fill="#000" opacity=".22"/>`;
      s += `<rect x="${cx - 0.8}" y="${y + 3}" width="1.6" height="${h - 3}" fill="#000" opacity=".3"/>`;
    } else if (type === 'open') {
      s += `<path d="${arch(x, y, w, h)}" fill="#2b1f19"/>`;
      s += `<path d="M${x + 3},${y + w / 2} q${w * 0.32},${h * 0.35} 2,${h - w / 2 - 2} h${w * 0.28} q-${w * 0.12},-${h * 0.3} -2,-${h - w / 2 - 2}z" fill="${pick(['#efe3c9', '#d9c3a0', '#e8d6b8'])}" opacity=".9"/>`;
      s += `<rect x="${x - 15}" y="${y + w / 2}" width="9" height="${h - w / 2}" fill="${shut}"/><rect x="${x + w + 6}" y="${y + w / 2}" width="9" height="${h - w / 2}" fill="${shut}"/>`;
    } else if (type === 'lit') {
      s += `<path d="${arch(x, y, w, h)}" fill="url(#warmWin)"/>`;
      s += `<rect x="${cx - 1}" y="${y}" width="2" height="${h}" fill="${pal.dark}"/><rect x="${x}" y="${y + w / 2 + 6}" width="${w}" height="2" fill="${pal.dark}"/>`;
    } else {
      s += `<path d="${arch(x, y, w, h)}" fill="#3e3632"/>`;
      s += `<path d="M${x + 4},${y + h} L${x + w - 6},${y + w / 2}" stroke="#bcd3dc" stroke-opacity=".25" stroke-width="8"/>`;
      s += `<rect x="${cx - 1}" y="${y}" width="2" height="${h}" fill="${pal.trim}"/><rect x="${x}" y="${y + w / 2 + 6}" width="${w}" height="2" fill="${pal.trim}"/>`;
    }
    s += `<rect x="${x - 11}" y="${y + h + 2}" width="${w + 22}" height="7" fill="${pal.trim}"/><rect x="${x - 11}" y="${y + h + 9}" width="${w + 22}" height="3" fill="#000" opacity=".12"/>`;
    return s;
  }

  function acUnit(x, y) {
    let s = `<rect x="${x}" y="${y}" width="36" height="24" rx="2" fill="#dcdcd2" stroke="#a9a99c"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="${x + 4}" y="${y + 4 + i * 4}" width="20" height="1.4" fill="#9d9d90"/>`;
    s += `<circle cx="${x + 30}" cy="${y + 12}" r="3" fill="#b9b9ad"/>`;
    s += `<path d="M${x + 18},${y + 24} q2,10 -4,18" stroke="#6c6c62" stroke-width="1.2" fill="none"/>`;
    return s;
  }

  function roofProps(x, w, top) {
    let s = '';
    const n = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const dx = x + 30 + rnd() * (w - 80);
      const kind = rnd();
      if (kind < 0.45) { // satellite dish
        s += `<g transform="translate(${dx},${top})"><rect x="-1.5" y="-26" width="3" height="26" fill="#6d6a63"/><ellipse cx="0" cy="-34" rx="17" ry="19" transform="rotate(-28 0 -34)" fill="#e6e4dc" stroke="#b5b2a8"/><line x1="0" y1="-34" x2="12" y2="-46" stroke="#8b887f" stroke-width="2"/></g>`;
      } else if (kind < 0.75) { // water tank
        s += `<g transform="translate(${dx},${top})"><rect x="-2" y="-14" width="4" height="14" fill="#55524c"/><rect x="-18" y="-46" width="36" height="34" rx="6" fill="#b9b3a6"/><ellipse cx="0" cy="-46" rx="18" ry="5" fill="#d3cdbf"/><rect x="-18" y="-32" width="36" height="3" fill="#9d9789"/></g>`;
      } else { // rooftop room
        s += `<g transform="translate(${dx},${top})"><rect x="-30" y="-52" width="60" height="52" fill="#cdbfa3"/><rect x="-34" y="-56" width="68" height="6" fill="#b5a88c"/><rect x="-10" y="-38" width="18" height="38" fill="#6b4a30"/><line x1="22" y1="-56" x2="22" y2="-92" stroke="#5b5852" stroke-width="2"/><line x1="12" y1="-84" x2="32" y2="-84" stroke="#5b5852" stroke-width="2"/></g>`;
      }
    }
    return s;
  }

  function building(b) {
    const pal = b.pal || pick(PALS);
    const shut = pick(SHUT);
    const top = GROUND - GF - b.floors * FH - 36;
    const { x, w } = b;
    let s = `<g class="bld">`;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${GROUND - top}" fill="${pal.wall}"/>`;
    // corner quoins
    for (let yy = top + 40; yy < GROUND - GF; yy += 34) {
      s += `<rect x="${x}" y="${yy}" width="16" height="16" fill="${pal.trim}" opacity=".55"/><rect x="${x + w - 16}" y="${yy + 17}" width="16" height="16" fill="${pal.trim}" opacity=".55"/>`;
    }
    s += `<rect x="${x + w - 12}" y="${top}" width="12" height="${GROUND - top}" fill="#000" opacity=".07"/>`;
    // ground floor rustication
    s += `<rect x="${x}" y="${GROUND - GF}" width="${w}" height="${GF}" fill="${pal.dark}"/>`;
    for (let yy = GROUND - GF + 26; yy < GROUND; yy += 26) s += `<rect x="${x}" y="${yy}" width="${w}" height="2" fill="#000" opacity=".09"/>`;
    // floor bands
    for (let i = 0; i <= b.floors; i++) {
      const y = GROUND - GF - i * FH;
      s += `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${i === 0 ? 14 : 9}" fill="${pal.trim}"/><rect x="${x - 6}" y="${y + (i === 0 ? 8 : 3)}" width="${w + 12}" height="3" fill="#000" opacity=".13"/>`;
    }
    // windows
    const cols = Math.max(2, Math.floor((w - 30) / 105));
    const sp = w / cols;
    const balconyFloors = new Set();
    for (let i = 0; i < b.floors; i++) if ((i === 0 && rnd() < 0.8) || rnd() < 0.3) balconyFloors.add(i);
    let laundryDone = !b.laundry;
    for (let i = 0; i < b.floors; i++) {
      const floorBottom = GROUND - GF - i * FH;
      const wy = floorBottom - FH + 24, wh = 80, ww = 42;
      for (let j = 0; j < cols; j++) {
        const cx = x + sp * (j + 0.5);
        const r = rnd();
        const type = r < 0.38 ? 'closed' : r < 0.62 ? 'open' : r < 0.72 ? 'lit' : 'glass';
        s += windowSVG(cx, wy, ww, wh, pal, type, shut);
        if (rnd() < 0.16) s += acUnit(cx + 30, wy + 34);
      }
      if (balconyFloors.has(i)) {
        const by = floorBottom - 8;
        const full = rnd() < 0.55;
        const spans = full ? [[x + 12, w - 24]] : Array.from({ length: cols }, (_, j) => [x + sp * (j + 0.5) - 36, 72]);
        for (const [bx, bw] of spans) {
          s += `<rect x="${bx - 4}" y="${by}" width="${bw + 8}" height="9" fill="${pal.trim}"/><rect x="${bx - 4}" y="${by + 9}" width="${bw + 8}" height="4" fill="#000" opacity=".15"/>`;
          s += `<rect x="${bx}" y="${by - 34}" width="${bw}" height="34" fill="url(#rail)"/><rect x="${bx - 2}" y="${by - 37}" width="${bw + 4}" height="4" rx="2" fill="#2b2420"/>`;
          if (!laundryDone && i === 1) {
            laundryDone = true;
            const ly = by - 52;
            s += `<path d="M${bx},${ly} Q${bx + bw / 2},${ly + 10} ${bx + bw},${ly}" stroke="#555" stroke-width="1.2" fill="none"/>`;
            const cl = ['#c0392b', '#f1c40f', '#2e86ab', '#ffffff', '#8e44ad', '#27ae60', '#e67e22'];
            for (let k = 0; k < Math.floor(bw / 34); k++) {
              const lx = bx + 14 + k * 34, sag = Math.sin((k / Math.max(1, bw / 34)) * Math.PI) * 8;
              s += `<g class="cloth" style="--d:${(k * 0.37) % 2}s"><rect x="${lx}" y="${ly + sag}" width="${18 + rnd() * 8}" height="${20 + rnd() * 16}" rx="2" fill="${cl[k % cl.length]}"/></g>`;
            }
          }
        }
      }
    }
    // cornice + parapet
    s += `<rect x="${x - 10}" y="${top}" width="${w + 20}" height="22" fill="${pal.trim}"/>`;
    for (let dx = x - 6; dx < x + w + 6; dx += 12) s += `<rect x="${dx}" y="${top + 22}" width="7" height="8" fill="${pal.trim}"/>`;
    s += `<rect x="${x - 10}" y="${top + 30}" width="${w + 20}" height="4" fill="#000" opacity=".14"/>`;
    s += `<rect x="${x - 4}" y="${top - 18}" width="${w + 8}" height="18" fill="${pal.wall}"/><rect x="${x - 4}" y="${top - 22}" width="${w + 8}" height="5" fill="${pal.trim}"/>`;
    s += roofProps(x, w, top - 22);
    // ground floor shops
    if (!b.cafe) s += shops(x, w, pal);
    s += `</g>`;
    return s;
  }

  function shops(x, w, pal) {
    let s = '';
    const bays = Math.max(1, Math.floor(w / 165));
    const bw = w / bays;
    for (let j = 0; j < bays; j++) {
      const bx = x + j * bw + 14, bwid = bw - 28;
      const oy = GROUND - GF + 58;
      const kind = j === Math.floor(bays / 2) && bays > 2 ? 'door' : rnd() < 0.45 ? 'shutter' : 'glass';
      if (kind === 'door') {
        const dw = Math.min(90, bwid);
        const dx = bx + (bwid - dw) / 2;
        s += `<path d="${arch(dx - 8, oy - 30, dw + 16, GROUND - oy + 30)}" fill="${pal.trim}"/>`;
        s += `<path d="${arch(dx, oy - 22, dw, GROUND - oy + 22)}" fill="#4a2f1f"/>`;
        s += `<rect x="${dx + dw / 2 - 1}" y="${oy + 20}" width="2" height="${GROUND - oy - 20}" fill="#2a1a10"/>`;
        s += `<path d="${arch(dx + 8, oy - 14, dw - 16, 60)}" fill="url(#rail)" opacity=".9"/>`;
        s += `<text x="${dx + dw / 2}" y="${oy - 38}" text-anchor="middle" font-family="Aref Ruqaa" font-size="15" fill="${pal.dark}">عمارة ${pick(['الإيموبيليا', 'الشمس', 'الحرية', 'النهضة', 'الوطن'])}</text>`;
        continue;
      }
      const sign = pick(SIGNS);
      s += `<rect x="${bx - 4}" y="${GROUND - GF + 16}" width="${bwid + 8}" height="34" rx="3" fill="${sign.bg}"/>`;
      s += `<rect x="${bx}" y="${GROUND - GF + 20}" width="${bwid}" height="26" rx="2" fill="none" stroke="${sign.fg}" stroke-opacity=".5"/>`;
      s += `<text x="${bx + bwid / 2}" y="${GROUND - GF + 40}" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="${Math.min(19, bwid / 6)}" fill="${sign.fg}">${sign.t}</text>`;
      if (kind === 'shutter') {
        const half = oy + (GROUND - oy) * (0.35 + rnd() * 0.4);
        s += `<rect x="${bx}" y="${oy}" width="${bwid}" height="${GROUND - oy}" fill="#2c2420"/>`;
        s += `<rect x="${bx}" y="${oy}" width="${bwid}" height="${half - oy}" fill="url(#shutter)"/>`;
        s += `<rect x="${bx}" y="${half - 4}" width="${bwid}" height="5" fill="#77746d"/>`;
        // goods glimpse
        for (let k = 0; k < 4; k++) s += `<rect x="${bx + 8 + k * (bwid / 4)}" y="${half + 14}" width="${bwid / 4 - 12}" height="${GROUND - half - 22}" fill="${pick(['#6b4b3a', '#8a6d4d', '#3c4a5a', '#7a3a2f'])}" opacity=".7"/>`;
      } else {
        s += `<rect x="${bx}" y="${oy}" width="${bwid}" height="${GROUND - oy}" fill="url(#shopGlow)"/>`;
        s += `<rect x="${bx}" y="${oy}" width="${bwid}" height="${GROUND - oy}" fill="none" stroke="#3a2a1e" stroke-width="5"/>`;
        s += `<rect x="${bx + bwid / 2 - 2}" y="${oy}" width="4" height="${GROUND - oy}" fill="#3a2a1e"/>`;
        s += `<path d="M${bx + 10},${GROUND - 6} L${bx + bwid * 0.4},${oy + 8}" stroke="#fff" stroke-opacity=".18" stroke-width="10"/>`;
        for (let k = 0; k < 3; k++) s += `<rect x="${bx + 10 + k * (bwid / 3)}" y="${GROUND - 46}" width="${bwid / 3 - 18}" height="34" rx="3" fill="${pick(['#b5523b', '#2e5e4e', '#c9a24d', '#4b4b7a', '#8a5a3c'])}" opacity=".85"/>`;
      }
      // awning sometimes
      if (rnd() < 0.5) {
        const ac = pick([['#b5452f', '#f3e6cf'], ['#2f5d4a', '#f3e6cf'], ['#c78a2c', '#fff3d6']]);
        s += `<path d="M${bx - 6},${oy - 6} h${bwid + 12} l14,40 h-${bwid + 40} z" fill="${ac[0]}"/>`;
        for (let k = 0; k < bwid + 30; k += 24) s += `<path d="M${bx - 6 + k * ((bwid + 12) / (bwid + 30))},${oy - 6} l${-14 + (k / (bwid + 30)) * 28},40 h12 l${14 - (k / (bwid + 30)) * 28},-40z" fill="${ac[1]}" opacity=".9"/>`;
        s += `<path d="M${bx - 20},${oy + 34} h${bwid + 40}" stroke="#000" stroke-opacity=".15" stroke-width="4"/>`;
      }
    }
    return s;
  }

  /* ---------- the café (Shubbak) ---------- */
  const CAFE = { x: 2880, w: 600 };
  const WIN = { x: 3005, w: 190, top: 512, sill: 668 }; // the takeaway window
  WIN.cx = WIN.x + WIN.w / 2; WIN.cy = (WIN.top + WIN.sill) / 2 + 8;

  function cafeFront() {
    const gy = GROUND - GF;
    let s = `<g id="cafe">`;
    // dark green wood shopfront
    s += `<rect x="${CAFE.x}" y="${gy}" width="${CAFE.w}" height="${GF}" fill="#1f3a30"/>`;
    s += `<rect x="${CAFE.x}" y="${gy}" width="${CAFE.w}" height="10" fill="#b88a3e"/>`;
    // big sign board over the mezzanine (very Downtown)
    const sy = gy - 112;
    s += `<rect x="${CAFE.x + 14}" y="${sy}" width="${CAFE.w - 28}" height="96" rx="8" fill="#16291f" stroke="#c9a04a" stroke-width="4"/>`;
    s += `<rect x="${CAFE.x + 24}" y="${sy + 10}" width="${CAFE.w - 48}" height="76" rx="4" fill="none" stroke="#c9a04a" stroke-opacity=".45"/>`;
    s += `<text x="${CAFE.x + CAFE.w / 2}" y="${sy + 72}" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="66" fill="#f0c66b" class="neon">شبّاك</text>`;
    s += `<text x="${CAFE.x + 95}" y="${sy + 56}" text-anchor="middle" font-family="Fraunces, serif" font-size="16" letter-spacing="4" fill="#c9a04a">COFFEE</text>`;
    s += `<text x="${CAFE.x + CAFE.w - 95}" y="${sy + 60}" text-anchor="middle" font-family="Aref Ruqaa" font-size="24" fill="#c9a04a">قهوة</text>`;
    s += `<g fill="#c9a04a"><circle cx="${CAFE.x + 160}" cy="${sy + 48}" r="3"/><circle cx="${CAFE.x + CAFE.w - 160}" cy="${sy + 48}" r="3"/></g>`;
    // door (left)
    const dx = CAFE.x + 30, dw = 82, dy = gy + 96;
    s += `<rect x="${dx}" y="${dy}" width="${dw}" height="${GROUND - dy}" fill="#2a1c14" stroke="#b88a3e" stroke-width="3"/>`;
    s += `<rect x="${dx + 9}" y="${dy + 9}" width="${dw - 18}" height="${(GROUND - dy) * 0.55}" fill="url(#cafeGlow)"/>`;
    s += `<rect x="${dx + 18}" y="${dy + 30}" width="${dw - 36}" height="20" rx="3" fill="#f3e6cf"/><text x="${dx + dw / 2}" y="${dy + 45}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="11" fill="#1f3a30">مفتوح</text>`;
    s += `<circle cx="${dx + dw - 12}" cy="${dy + (GROUND - dy) * 0.62}" r="4" fill="#d9b35e"/>`;
    // THE window
    s += `<path d="${arch(WIN.x - 16, WIN.top - 16, WIN.w + 32, WIN.sill - WIN.top + 16)}" fill="#b88a3e"/>`;
    s += `<path d="${arch(WIN.x - 8, WIN.top - 8, WIN.w + 16, WIN.sill - WIN.top + 8)}" fill="#2a1c14"/>`;
    s += `<g id="winInside"><path d="${arch(WIN.x, WIN.top, WIN.w, WIN.sill - WIN.top)}" fill="url(#cafeGlow)"/>`;
    // glimpses inside: pendant lamps, shelf, cups
    s += `<clipPath id="winClip"><path d="${arch(WIN.x, WIN.top, WIN.w, WIN.sill - WIN.top)}"/></clipPath><g clip-path="url(#winClip)">`;
    for (let k = 0; k < 3; k++) {
      const lx = WIN.x + 35 + k * 60;
      s += `<line x1="${lx}" y1="${WIN.top}" x2="${lx}" y2="${WIN.top + 46}" stroke="#3a2516" stroke-width="1.5"/><path d="M${lx - 13},${WIN.top + 58} q13,-20 26,0z" fill="#b88a3e"/><circle cx="${lx}" cy="${WIN.top + 66}" r="22" fill="#ffd98a" opacity=".35"/>`;
    }
    s += `<rect x="${WIN.x}" y="${WIN.top + 92}" width="${WIN.w}" height="5" fill="#5a3a22"/>`;
    for (let k = 0; k < 7; k++) s += `<rect x="${WIN.x + 12 + k * 25}" y="${WIN.top + 72}" width="14" height="20" rx="2" fill="${['#8a5a34', '#c9a04a', '#5a3a22', '#e7d3a8'][k % 4]}"/>`;
    s += `<rect x="${WIN.x}" y="${WIN.sill - 44}" width="${WIN.w}" height="44" fill="#3b2416"/>`;
    s += `</g></g>`;
    // sill / counter ledge
    s += `<rect x="${WIN.x - 26}" y="${WIN.sill}" width="${WIN.w + 52}" height="12" rx="3" fill="#c9a04a"/><rect x="${WIN.x - 20}" y="${WIN.sill + 12}" width="${WIN.w + 40}" height="${GROUND - WIN.sill - 12}" fill="#2a1c14"/>`;
    for (let k = 0; k < 6; k++) s += `<rect x="${WIN.x - 12 + k * 38}" y="${WIN.sill + 20}" width="28" height="${GROUND - WIN.sill - 26}" rx="2" fill="#1a110b"/>`;
    // little cups on the sill
    s += `<g transform="translate(${WIN.x + 150},${WIN.sill})"><path d="M-9,-16 h18 l-2,16 h-14z" fill="#f3e6cf"/><path d="M9,-12 q7,0 6,6 q-1,5 -7,4" stroke="#f3e6cf" stroke-width="2.5" fill="none"/></g>`;
    // window label
    s += `<text x="${WIN.cx}" y="${WIN.top - 24}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="12" letter-spacing="1" fill="#c9a04a">⟵ تيك أواي من الشباك</text>`;
    // right: chalk board
    const mx = CAFE.x + CAFE.w - 170, my = gy + 100;
    s += `<rect x="${mx}" y="${my}" width="140" height="150" rx="4" fill="#24302a" stroke="#b88a3e" stroke-width="5"/>`;
    s += `<text x="${mx + 70}" y="${my + 30}" text-anchor="middle" font-family="Aref Ruqaa" font-size="22" fill="#f3e6cf">النهارده</text>`;
    const items = ['تركي ٤٥', 'إسبريسو ٦٠', 'سبانش ٩٥', 'بسبوسة ٥٥'];
    items.forEach((t, i) => { s += `<text x="${mx + 70}" y="${my + 60 + i * 24}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-size="14" fill="#e9dcc0" opacity=".9">${t}</text>`; });
    // neon cup sign
    s += `<g class="neon" transform="translate(${CAFE.x + CAFE.w - 100},${gy + 300})"></g>`;
    s += `</g>`;
    return s;
  }

  // sidewalk café furniture (front layer)
  function bistro(x) {
    return `<g transform="translate(${x},${SW - 4})">
      <ellipse cx="0" cy="0" rx="30" ry="4" fill="#000" opacity=".15"/>
      <rect x="-2" y="-46" width="4" height="46" fill="#2b2a28"/><rect x="-14" y="-3" width="28" height="3" fill="#2b2a28"/>
      <ellipse cx="0" cy="-47" rx="26" ry="5" fill="#d8c8a6" stroke="#8a7a5a"/>
      <g transform="translate(-6,-58)"><path d="M-6,-10 h12 l-1.5,10 h-9z" fill="#f3e6cf"/><ellipse cx="0" cy="0" rx="9" ry="2" fill="#e6d6b6"/></g>
      <g transform="translate(-44,0)"><path d="M0,0 v-30 M14,0 v-30 M-2,-30 h18 M0,-30 q-2,-26 4,-30 h8 q6,4 4,30" stroke="#3a3a36" stroke-width="2.4" fill="none"/></g>
      <g transform="translate(30,0)"><path d="M0,0 v-30 M14,0 v-30 M-2,-30 h18 M14,-30 q2,-26 -4,-30 h-8 q-6,4 -4,30" stroke="#3a3a36" stroke-width="2.4" fill="none"/></g>
    </g>`;
  }

  function streetLamp(x) {
    return `<g transform="translate(${x},${SW + 2})">
      <rect x="-9" y="-14" width="18" height="14" rx="2" fill="#24302b"/>
      <rect x="-4" y="-250" width="8" height="240" fill="#24302b"/>
      <rect x="-6" y="-150" width="12" height="6" fill="#24302b"/><rect x="-6" y="-200" width="12" height="5" fill="#24302b"/>
      <path d="M0,-250 q0,-16 30,-20 M0,-250 q0,-16 -30,-20" stroke="#24302b" stroke-width="4" fill="none"/>
      <g transform="translate(30,-268)"><path d="M-9,0 h18 l-4,26 h-10z" fill="#f6dc9a" stroke="#24302b" stroke-width="2.5"/><path d="M-11,0 h22 l-11,-10z" fill="#24302b"/></g>
      <g transform="translate(-30,-268)"><path d="M-9,0 h18 l-4,26 h-10z" fill="#f6dc9a" stroke="#24302b" stroke-width="2.5"/><path d="M-11,0 h22 l-11,-10z" fill="#24302b"/></g>
    </g>`;
  }

  function fuulCart(x) {
    return `<g transform="translate(${x},${GROUND + 26})">
      <ellipse cx="60" cy="16" rx="80" ry="6" fill="#000" opacity=".15"/>
      <rect x="0" y="-60" width="130" height="62" rx="4" fill="#2f6f8f"/>
      <rect x="0" y="-60" width="130" height="10" fill="#f2c14e"/>
      <text x="65" y="-18" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="20" fill="#fff3d6">فول وطعمية</text>
      <circle cx="28" cy="8" r="12" fill="#2a2522"/><circle cx="28" cy="8" r="4" fill="#9c958b"/>
      <circle cx="104" cy="8" r="12" fill="#2a2522"/><circle cx="104" cy="8" r="4" fill="#9c958b"/>
      <path d="M40,-60 q0,-34 26,-36 q26,2 26,36z" fill="#c07a3a"/><ellipse cx="66" cy="-95" rx="9" ry="4" fill="#9a5a26"/>
      <path d="M50,-62 q16,-6 32,0" stroke="#e2a463" stroke-width="3" fill="none"/>
      <rect x="-4" y="-130" width="4" height="72" fill="#5a4636"/><rect x="130" y="-130" width="4" height="72" fill="#5a4636"/>
      <path d="M-12,-130 h158 l-10,-16 h-138z" fill="#e94f37"/>
      <g class="steam-s"><path d="M58,-104 q-8,-14 0,-26 q8,-12 0,-24" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/><path d="M74,-102 q8,-14 0,-26 q-8,-12 0,-22" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/></g>
    </g>`;
  }

  function kiosk(x) {
    return `<g transform="translate(${x},${GROUND + 12})">
      <rect x="0" y="-150" width="120" height="150" fill="#7d2f27"/>
      <rect x="-8" y="-162" width="136" height="16" fill="#5c201b"/>
      <text x="60" y="-128" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="20" fill="#ffe9b8">جرايد ومجلات</text>
      <rect x="10" y="-112" width="100" height="70" fill="#f1e9d6"/>
      ${[0, 1, 2, 3].map((k) => `<rect x="${14 + k * 24}" y="-108" width="20" height="28" fill="${['#e8e1cf', '#d9cfb6', '#efe6d2', '#d6c8a8'][k]}" stroke="#9a907a" stroke-width=".8"/><rect x="${16 + k * 24}" y="-104" width="16" height="3" fill="#333"/><rect x="${16 + k * 24}" y="-98" width="12" height="2" fill="#888"/>`).join('')}
      ${[0, 1, 2, 3].map((k) => `<rect x="${14 + k * 24}" y="-76" width="20" height="28" fill="${['#c0392b', '#2e86ab', '#f1c40f', '#16a085'][k]}" opacity=".8"/>`).join('')}
      <rect x="0" y="-36" width="120" height="36" fill="#6a2721"/>
    </g>`;
  }

  function pigeon(i) {
    return `<g class="pigeon" id="pg${i}"><ellipse cx="0" cy="0" rx="11" ry="7" fill="#7d8691"/><circle cx="9" cy="-6" r="4.5" fill="#6b7480"/><path d="M13,-6 l4,1 l-4,1z" fill="#d29a4a"/><circle cx="10" cy="-7" r=".9" fill="#111"/><path d="M-10,-1 l-8,-2 l2,5z" fill="#5d6570"/><path class="wing" d="M-4,-2 q4,-12 12,-2z" fill="#a3abb4"/><path d="M6,-2 q2,4 -1,6" stroke="#8a4f73" stroke-width="2" fill="none" opacity=".6"/></g>`;
  }

  /* ---------- far skyline (Cairo Tower, minarets, domes) ---------- */
  function skyline() {
    let s = `<g fill="#d7b99b">`;
    let x = -1200;
    while (x < 5200) {
      const w = 80 + rnd() * 160, h = 190 + rnd() * 120;
      s += `<rect x="${x}" y="${420 - h}" width="${w}" height="${h + 400}"/>`;
      if (rnd() < 0.3) s += `<rect x="${x + w * 0.3}" y="${420 - h - 26}" width="${w * 0.25}" height="26"/>`;
      x += w + rnd() * 20;
    }
    s += `</g>`;
    // minarets + domes
    const mosque = (mx) => `<g fill="#cfae8e"><path d="M${mx - 70},240 q70,-110 140,0z"/><rect x="${mx - 80}" y="230" width="160" height="400"/>
      <rect x="${mx + 100}" y="20" width="16" height="600"/><rect x="${mx + 94}" y="100" width="28" height="8"/><rect x="${mx + 96}" y="40" width="24" height="7"/><path d="M${mx + 100},20 l8,-36 l8,36z"/><circle cx="${mx + 108}" cy="-20" r="3"/></g>`;
    s += mosque(-300) + mosque(2100) + mosque(3900);
    // Cairo Tower (lotus lattice)
    const tx = 1200;
    s += `<g fill="#c9a688" transform="translate(0,-330)"><path d="M${tx - 18},740 L${tx - 11},330 L${tx - 26},300 L${tx - 22},268 L${tx + 22},268 L${tx + 26},300 L${tx + 11},330 L${tx + 18},740Z"/>
      <rect x="${tx - 24}" y="256" width="48" height="12"/><rect x="${tx - 4}" y="180" width="8" height="78"/><rect x="${tx - 1}" y="150" width="2" height="32"/>
      ${Array.from({ length: 20 }, (_, k) => `<path d="M${tx - 16 + k * 0.3},${720 - k * 19} l${32 - k * 0.6},0" stroke="#d7b99b" stroke-width="2"/>`).join('')}</g>`;
    return s;
  }

  /* ---------- the runner ---------- */
  const SKIN = '#b9784e', SHIRT = '#f3f0e8', SHIRT_B = '#d9d4c8', PANTS = '#25304a', PANTS_B = '#1b2338', SHOE = '#140d09';
  const leg = (id, pants) => `<g id="th${id}"><rect x="-8.5" y="-4" width="17" height="50" rx="8.5" fill="${pants}"/>
      <g id="sh${id}" transform="translate(0,43)"><rect x="-7.5" y="-4" width="15" height="47" rx="7.5" fill="${pants}"/><path d="M-8,38 h17 q9,0 9,7 v3 h-26z" fill="${SHOE}"/></g></g>`;
  const arm = (id, shirt, extra = '') => `<g id="ua${id}"><rect x="-6" y="-4" width="12" height="33" rx="6" fill="${shirt}"/>
      <g id="fa${id}" transform="translate(0,28)"><rect x="-5" y="-3" width="10" height="28" rx="5" fill="${SKIN}"/><rect x="-6" y="-4" width="12" height="7" rx="3" fill="${shirt}"/><circle cx="0" cy="26" r="5.6" fill="${SKIN}"/>${extra}</g></g>`;
  const cupSVG = (id) => `<g id="${id}"><path d="M-8,-16 h16 l-2.2,22 h-11.6z" fill="#f7f2e8" stroke="#d9cbb0" stroke-width=".8"/><path d="M-7.4,-9 h14.8 l-1,10 h-12.8z" fill="#8b5a36"/><text x="0" y="-1.5" text-anchor="middle" font-family="Aref Ruqaa" font-size="6" fill="#f3e6cf">قهوة</text><rect x="-9.5" y="-20" width="19" height="5" rx="2" fill="#ece5d6" stroke="#cbbda0" stroke-width=".6"/></g>`;

  function runnerSVG() {
    return `<g id="runner"><g id="rTilt"><g id="rBody">
      <ellipse id="rShadow" cx="0" cy="92" rx="34" ry="5" fill="#000" opacity=".18"/>
      ${leg('B', PANTS_B)}
      <g id="torsoB" class="torso">${arm('B', SHIRT_B)}</g>
      <g id="torso" class="torso">
        <rect x="-27" y="-46" width="18" height="34" rx="5" fill="#6b4426"/><rect x="-27" y="-40" width="18" height="5" fill="#553419"/>
        <path d="M-14,4 L-16,-48 Q-16,-61 -4,-62 L7,-62 Q17,-61 17,-48 L15,4 Z" fill="${SHIRT}"/>
        <path d="M-3,-62 l5,7 l5,-7" fill="none" stroke="#d6d0c2" stroke-width="2"/>
        <path d="M3,-57 l-3.5,6 l3.5,27 l3.5,-27z" fill="#9b2f2b"/>
        <path d="M10,-60 L-15,-4" stroke="#553419" stroke-width="4"/>
        <rect x="-15" y="-3" width="31" height="7" rx="2" fill="#3a2a1e"/>
        <g id="head" transform="translate(2,-62)">
          <rect x="-4.5" y="-9" width="10" height="11" fill="${SKIN}"/>
          <circle cx="3" cy="-22" r="15.5" fill="${SKIN}"/>
          <path d="M-12.5,-22 Q-14,-40 3,-40 Q17,-40 19,-29 Q12,-32 6,-31 Q1,-27 -5,-28 Q-6,-21 -9,-15 Q-13,-16 -12.5,-22Z" fill="#1b1410"/>
          <ellipse cx="-3" cy="-20" rx="3" ry="4" fill="#a8693f"/>
          <g id="face"><circle cx="11.5" cy="-24" r="1.9" fill="#1b1410"/><path d="M8,-29 l7,-1" stroke="#1b1410" stroke-width="1.6"/>
          <path d="M17.5,-22 q4,3 0,6" fill="none" stroke="#9a5f38" stroke-width="1.6"/>
          <path d="M9.5,-14 q5,-3.5 10,0 q-5,2.2 -10,0z" fill="#1b1410"/>
          <path id="mouth" d="M11,-10 q4,1.5 7,0" fill="none" stroke="#5a2a1a" stroke-width="1.4"/></g>
          <g id="sweat" opacity="0"><path d="M-6,-36 q-3,5 0,7 q3,-2 0,-7z" fill="#9fd3ef"/></g>
        </g>
      </g>
      ${leg('F', PANTS)}
      <g id="torsoF" class="torso">${arm('F', SHIRT, `<g id="cupHand" transform="translate(1,24)">${cupSVG('cupInHand')}</g>`)}</g>
    </g></g></g>`;
  }

  function taxiSVG() {
    return `<g id="taxi">
      <ellipse cx="0" cy="40" rx="150" ry="8" fill="#000" opacity=".2"/>
      <path d="M-140,30 v-38 q0,-10 12,-12 l40,-6 l34,-34 q6,-6 16,-6 h92 q10,0 16,8 l30,36 l30,6 q10,2 10,14 v32z" fill="#1a1a1a"/>
      <path d="M-74,-28 l30,-30 q4,-4 10,-4 h40 v34z" fill="#9cc6d6" opacity=".9"/><path d="M12,-62 h46 q8,0 12,6 l24,28 h-82z" fill="#9cc6d6" opacity=".9"/>
      <path d="M-140,-8 h290 v14 h-290z" fill="#f4f1ea"/>
      <rect x="-12" y="-90" width="40" height="14" rx="2" fill="#f4f1ea"/><text x="8" y="-79" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="9" fill="#111">تاكسي</text>
      <rect x="140" y="-10" width="12" height="8" fill="#f6dc9a"/><rect x="-142" y="-8" width="8" height="8" fill="#c0392b"/>
      <g id="wh1" transform="translate(-88,30)"><circle r="20" fill="#111"/><circle r="9" fill="#bbb"/><rect x="-1.5" y="-9" width="3" height="18" fill="#777"/></g>
      <g id="wh2" transform="translate(96,30)"><circle r="20" fill="#111"/><circle r="9" fill="#bbb"/><rect x="-1.5" y="-9" width="3" height="18" fill="#777"/></g>
    </g>`;
  }

  /* ---------- build the street svg ---------- */
  const BUILDINGS = [
    { x: -900, w: 520, floors: 5 }, { x: -380, w: 420, floors: 4 },
    { x: 40, w: 560, floors: 5, laundry: true }, { x: 600, w: 470, floors: 4 },
    { x: 1070, w: 640, floors: 5 }, { x: 1710, w: 520, floors: 4, laundry: true },
    { x: 2230, w: 650, floors: 5 }, { x: CAFE.x, w: CAFE.w, floors: 5, cafe: true, pal: PALS[0] },
    { x: 3480, w: 520, floors: 4 }, { x: 4000, w: 600, floors: 5 }, { x: 4600, w: 600, floors: 4 },
  ];
  const TILE_X = 2720;

  function buildStreet(svg) {
    seed = 11;
    let defs = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ec7da"/><stop offset=".55" stop-color="#f2dfba"/><stop offset="1" stop-color="#f6c890"/></linearGradient>
      <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6dc"/><stop offset=".35" stop-color="#ffe7b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd38a" stop-opacity="0"/></radialGradient>
      <linearGradient id="warmWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a3"/><stop offset="1" stop-color="#e59a4b"/></linearGradient>
      <linearGradient id="shopGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d58d"/><stop offset="1" stop-color="#b9743a"/></linearGradient>
      <radialGradient id="cafeGlow" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#ffe7a6"/><stop offset=".6" stop-color="#e8a256"/><stop offset="1" stop-color="#8a4a22"/></radialGradient>
      <pattern id="rail" width="11" height="34" patternUnits="userSpaceOnUse"><rect x="4.5" y="0" width="1.8" height="34" fill="#2b2420"/><circle cx="5.4" cy="18" r="3.6" fill="none" stroke="#2b2420" stroke-width="1.3"/><rect x="0" y="30" width="11" height="2" fill="#2b2420"/></pattern>
      <pattern id="shutter" width="10" height="7" patternUnits="userSpaceOnUse"><rect width="10" height="7" fill="#9b978e"/><rect y="5" width="10" height="2" fill="#77736b"/></pattern>
      <pattern id="tiles" width="64" height="72" patternUnits="userSpaceOnUse"><rect width="64" height="72" fill="#cdbfa6"/><path d="M0,0 V72 M0,36 H64" stroke="#b3a68d" stroke-width="2"/><rect x="2" y="2" width="60" height="32" fill="#d4c7af" opacity=".6"/></pattern>
      <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4743"/><stop offset="1" stop-color="#3a3734"/></linearGradient>
      <linearGradient id="spill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3d2112"/><stop offset="1" stop-color="#6b3a1d"/></linearGradient>
    </defs>`;
    let s = defs;
    s += `<rect id="skyRect" x="-2000" y="-2000" width="6000" height="5000" fill="url(#sky)"/>`;
    s += `<g id="sky"><circle cx="420" cy="230" r="300" fill="url(#sun)"/>`;
    // kites (birds)
    for (let i = 0; i < 6; i++) s += `<path class="bird" style="--d:${i * 0.6}s" d="M${200 + i * 210},${120 + (i % 3) * 40} q8,-8 16,0 q8,-8 16,0" stroke="#5b4a3a" stroke-width="2" fill="none"/>`;
    s += `</g>`;
    s += `<g id="far" opacity=".75">${skyline()}</g>`;
    s += `<g id="world">`;
    // road + sidewalk
    s += `<rect x="-1500" y="${SW + 12}" width="8000" height="900" fill="url(#road)"/>`;
    for (let x = -1500; x < 6500; x += 140) s += `<rect x="${x}" y="${SW + 92}" width="70" height="6" fill="#e9e2cf" opacity=".7"/>`;
    s += `<rect x="-1500" y="${GROUND}" width="8000" height="${SW - GROUND}" fill="url(#tiles)"/>`;
    s += `<rect x="-1500" y="${SW}" width="8000" height="14" fill="#a39780"/><rect x="-1500" y="${SW}" width="8000" height="3" fill="#cfc4ad"/>`;
    // curb paint stripes (black/white)
    for (let x = 2450; x < 2700; x += 40) s += `<rect x="${x}" y="${SW + 3}" width="20" height="11" fill="${(x / 40) % 2 ? '#f0ece2' : '#222'}"/>`;
    // buildings
    for (const b of BUILDINGS) s += building(b);
    s += cafeFront();
    // light shafts
    s += `<g opacity=".16" fill="#fff8e1">`;
    for (let x = -600; x < 5000; x += 700) s += `<path d="M${x},-300 l220,0 l420,1100 l-220,0z"/>`;
    s += `</g>`;
    // blue street sign on corner of building 4
    s += `<g transform="translate(1085,430)"><rect x="0" y="0" width="150" height="54" rx="4" fill="#1d4f91" stroke="#fff" stroke-width="3"/><text x="75" y="26" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="17" fill="#fff">شارع قصر النيل</text><text x="75" y="45" text-anchor="middle" font-family="Fraunces, serif" font-size="11" fill="#fff">Kasr El Nil St.</text></g>`;
    s += `<g transform="translate(2245,450)"><rect x="0" y="0" width="76" height="26" rx="3" fill="#1d4f91" stroke="#fff" stroke-width="2"/><text x="38" y="18" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="12" fill="#fff">ميدان ←</text></g>`;
    // back props
    s += fuulCart(640);
    s += kiosk(1960);
    // the lifted tile
    s += `<g id="tile" transform="translate(${TILE_X},${FEET + 2})"><path d="M-30,0 L28,-10 L34,-2 L-24,8z" fill="#d6c9b0" stroke="#9e9078" stroke-width="1.5"/><path d="M-24,8 L34,-2 L34,4 L-24,14z" fill="#8f8370"/></g>`;
    // spill + flying stuff
    s += `<ellipse id="puddle" cx="2985" cy="${FEET + 4}" rx="0" ry="0" fill="url(#spill)" opacity=".92"/>`;
    s += `<g id="drops">${Array.from({ length: 16 }, (_, i) => `<circle class="drop" r="${2 + (i % 4)}" fill="#5a3018"/>`).join('')}</g>`;
    s += `<g id="lidFly"><rect x="-9.5" y="-2.5" width="19" height="5" rx="2" fill="#ece5d6" stroke="#cbbda0" stroke-width=".6"/></g>`;
    s += `<g id="cupFly">${cupSVG('cupFlyInner')}</g>`;
    // pigeons
    s += `<g id="pigeons">${Array.from({ length: 5 }, (_, i) => pigeon(i)).join('')}</g>`;
    // the runner
    s += runnerSVG();
    // the barista arm from the window (with a fresh cup)
    s += `<g id="baristaArm"><rect x="0" y="-9" width="150" height="20" rx="10" fill="#1f3a30"/><rect x="-2" y="-10" width="18" height="22" rx="5" fill="#f3e6cf"/><circle cx="-6" cy="1" r="9" fill="#c08a5f"/>
      <g transform="translate(-10,-8)">${cupSVG('cupGift')}<g class="steam-s"><path d="M-3,-24 q-6,-10 0,-20 q6,-10 0,-18" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/><path d="M5,-24 q6,-10 0,-18" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/></g></g></g>`;
    // front layer
    s += `<g id="front">`;
    for (let x = 180; x < 4800; x += 820) s += streetLamp(x);
    s += bistro(3260) + bistro(3400);
    s += `</g>`;
    // taxi on the road
    s += `<g id="taxiWrap">${taxiSVG()}</g>`;
    s += `</g>`; // world
    svg.innerHTML = s;
  }

  /* ---------- interior ---------- */
  function buildInterior(svg) {
    let s = `<defs>
      <linearGradient id="inWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d5ae"/><stop offset="1" stop-color="#d9bd8c"/></linearGradient>
      <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc870" stop-opacity=".35"/><stop offset="1" stop-color="#ffb24d" stop-opacity="0"/></radialGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3721"/><stop offset="1" stop-color="#2f1c10"/></linearGradient>
      <linearGradient id="counterTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a5e"/><stop offset="1" stop-color="#9c6f3c"/></linearGradient>
      <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c8a86"/><stop offset=".3" stop-color="#f1efe9"/><stop offset=".6" stop-color="#b8b5ae"/><stop offset="1" stop-color="#e6e3dc"/></linearGradient>
      <linearGradient id="copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4b25"/><stop offset=".4" stop-color="#e09a5c"/><stop offset="1" stop-color="#9c5a2c"/></linearGradient>
      <pattern id="cement" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#2f4a3d"/><path d="M40,4 L76,40 L40,76 L4,40Z" fill="#c9a04a" opacity=".55"/><circle cx="40" cy="40" r="12" fill="#e9d5ae" opacity=".7"/><circle cx="0" cy="0" r="10" fill="#8a3b2a" opacity=".7"/><circle cx="80" cy="0" r="10" fill="#8a3b2a" opacity=".7"/><circle cx="0" cy="80" r="10" fill="#8a3b2a" opacity=".7"/><circle cx="80" cy="80" r="10" fill="#8a3b2a" opacity=".7"/></pattern>
      <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
    </defs><g id="inCam">`;
    s += `<rect x="-400" y="-400" width="2400" height="1700" fill="url(#inWall)"/>`;
    // tile frieze
    s += `<rect x="-400" y="470" width="2400" height="80" fill="url(#cement)"/><rect x="-400" y="466" width="2400" height="6" fill="#b88a3e"/><rect x="-400" y="548" width="2400" height="6" fill="#b88a3e"/>`;
    // arches on the back wall
    for (const ax of [-40, 1160]) {
      s += `<path d="${arch(ax, 80, 420, 390)}" fill="#d8bf92"/><path d="${arch(ax + 18, 98, 384, 372)}" fill="#c9aa76"/>`;
    }
    // left: framed poster + clock
    s += `<g transform="translate(70,150)"><rect width="190" height="250" fill="#2a1c14"/><rect x="10" y="10" width="170" height="230" fill="#efe2c6"/>
      <text x="95" y="70" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="44" fill="#8a2f25">قهوة</text>
      <text x="95" y="112" text-anchor="middle" font-family="Aref Ruqaa" font-size="22" fill="#2a1c14">وسط البلد</text>
      <circle cx="95" cy="168" r="36" fill="#2f4a3d"/><path d="M75,160 h40 l-5,26 h-30z" fill="#efe2c6"/><path d="M115,166 q12,0 10,10 q-2,8 -12,6" stroke="#efe2c6" stroke-width="4" fill="none"/>
      <text x="95" y="228" text-anchor="middle" font-family="Fraunces, serif" font-size="12" letter-spacing="3" fill="#2a1c14">EST. CAIRO</text></g>`;
    s += `<g transform="translate(360,180)"><circle r="50" fill="#2a1c14"/><circle r="43" fill="#f3e6cf"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-1.5" y="-40" width="3" height="7" fill="#2a1c14" transform="rotate(${i * 30})"/>`).join('')}<rect id="clockH" x="-2" y="-24" width="4" height="26" fill="#2a1c14" transform="rotate(240)"/><rect id="clockM" x="-1.5" y="-36" width="3" height="38" fill="#8a2f25"/><circle r="4" fill="#2a1c14"/></g>`;
    // menu board
    s += `<g transform="translate(560,90)"><rect width="480" height="320" rx="8" fill="#5a3721"/><rect x="14" y="14" width="452" height="292" rx="4" fill="#24302a"/>
      <text x="240" y="66" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="42" fill="#f3e6cf">المنيو</text>
      <path d="M150,84 h180" stroke="#c9a04a" stroke-width="2" stroke-dasharray="6 6"/>
      ${[['قهوة تركي', '٤٥'], ['إسبريسو', '٦٠'], ['فلات وايت', '٨٥'], ['سبانش لاتيه', '٩٥'], ['V60 بن اليوم', '١١٠'], ['بسبوسة بالقشطة', '٥٥']].map(([n, pr], i) => `<text x="410" y="${126 + i * 32}" text-anchor="start" direction="rtl" font-family="IBM Plex Sans Arabic" font-size="20" fill="#e9dcc0">${n}</text><text x="70" y="${126 + i * 32}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="20" fill="#f0c66b">${pr}</text><path d="M110,${120 + i * 32} H${290 - n.length * 4}" stroke="#e9dcc0" stroke-opacity=".3" stroke-dasharray="2 5"/>`).join('')}
      </g>`;
    // right shelves with bean bags + brass kanakas
    s += `<g transform="translate(1180,120)">`;
    for (let r = 0; r < 3; r++) {
      const y = 100 + r * 110;
      s += `<rect x="0" y="${y}" width="380" height="10" fill="#5a3721"/><rect x="0" y="${y + 10}" width="380" height="4" fill="#000" opacity=".15"/>`;
      if (r < 2) {
        ['إثيوبيا', 'اليمن', 'كولومبيا', 'البرازيل'].forEach((n, k) => {
          const bx = 20 + k * 90;
          s += `<path d="M${bx},${y} v-70 q0,-12 10,-14 h50 q10,2 10,14 v70z" fill="${['#c7a06a', '#b98d55', '#d2ae78', '#b38450'][k]}"/><path d="M${bx + 8},${y - 70} q32,-10 54,0" stroke="#7a5a32" stroke-width="2" fill="none"/>
            <rect x="${bx + 12}" y="${y - 52}" width="46" height="30" rx="2" fill="#f3e6cf"/><text x="${bx + 35}" y="${y - 32}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="${r ? 11 : 12}" fill="#2a1c14">${r ? ['قهوة', 'محوّجة', 'فاتح', 'غامق'][k] : n}</text>`;
        });
      } else {
        for (let k = 0; k < 5; k++) s += `<g transform="translate(${36 + k * 74},${y})"><path d="M-16,0 q-4,-30 6,-40 h20 q10,10 6,40z" fill="url(#copper)"/><rect x="10" y="-30" width="40" height="5" rx="2" fill="#8a4b25" transform="rotate(-20 10 -30)"/></g>`;
      }
    }
    s += `</g>`;
    // pendant lamps
    for (const lx of [330, 1270]) {
      s += `<g class="lamp"><line x1="${lx}" y1="-400" x2="${lx}" y2="200" stroke="#2a1c14" stroke-width="3"/><circle class="lampGlow" cx="${lx}" cy="250" r="190" fill="url(#lampGlow)"/><path d="M${lx - 52},248 q52,-70 104,0z" fill="url(#copper)"/><rect x="${lx - 54}" y="246" width="108" height="6" rx="3" fill="#8a4b25"/><ellipse cx="${lx}" cy="254" rx="20" ry="8" fill="#fff4d0"/></g>`;
    }
    // ceiling fan
    s += `<g transform="translate(800,-8)"><rect x="-3" y="-60" width="6" height="60" fill="#2a1c14"/><g class="fan">${[0, 90, 180, 270].map((a) => `<ellipse cx="90" cy="0" rx="85" ry="10" fill="#5a3721" transform="rotate(${a}) scale(1 .35)"/>`).join('')}</g><circle r="16" fill="#8a4b25"/></g>`;
    // counter
    s += `<rect x="-400" y="640" width="2400" height="600" fill="url(#wood)"/>`;
    for (let x = -400; x < 2000; x += 70) s += `<rect x="${x}" y="680" width="56" height="300" rx="4" fill="#000" opacity=".12"/>`;
    s += `<rect x="-400" y="616" width="2400" height="34" fill="url(#counterTop)"/><rect x="-400" y="646" width="2400" height="6" fill="#c9a04a"/>`;
    s += `<rect x="-400" y="850" width="2400" height="10" rx="5" fill="url(#chrome)"/>`;
    // espresso machine
    s += `<g transform="translate(200,616)"><rect x="0" y="-250" width="380" height="250" rx="16" fill="url(#copper)"/>
      <rect x="20" y="-230" width="340" height="40" rx="8" fill="#6d3618" opacity=".55"/>
      <text x="190" y="-202" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="26" fill="#ffe2a0">شبّاك</text>
      <path d="M40,-250 q150,-90 300,0z" fill="url(#chrome)"/><circle cx="190" cy="-306" r="12" fill="#c9a04a"/>
      <circle cx="80" cy="-150" r="26" fill="url(#chrome)"/><circle cx="80" cy="-150" r="18" fill="#f3efe2"/><path d="M80,-150 l10,-10" stroke="#8a2f25" stroke-width="2"/>
      ${[130, 270].map((gx) => `<g transform="translate(${gx},-110)"><rect x="-24" y="0" width="48" height="26" rx="5" fill="url(#chrome)"/><rect x="-16" y="26" width="32" height="12" rx="3" fill="#555"/><rect x="16" y="26" width="70" height="10" rx="5" fill="#1a110b"/></g>`).join('')}
      <rect id="pour" x="127" y="-72" width="6" height="0" fill="#5a2e14"/>
      <rect x="10" y="-8" width="360" height="12" rx="3" fill="url(#chrome)"/>
      <g transform="translate(130,-8)"><path d="M-22,-46 h44 l-5,46 h-34z" fill="#f7f2e8"/><path d="M22,-38 q14,0 12,14 q-2,10 -14,8" stroke="#f7f2e8" stroke-width="6" fill="none"/><rect id="lvl" x="-20" y="-6" width="40" height="0" fill="#7a3e1a" opacity=".9"/></g>
      <g transform="translate(270,-8)"><path d="M-18,-36 h36 l-4,36 h-28z" fill="#efe2c6"/></g>
    </g>`;
    // grinder
    s += `<g transform="translate(650,616)"><rect x="-30" y="-120" width="60" height="120" rx="10" fill="#2a1c14"/><path d="M-36,-120 l14,-80 h44 l14,80z" fill="#d9c7a6" opacity=".7"/><path d="M-28,-130 l8,-50 h40 l8,50z" fill="#4a2a14"/><rect x="-14" y="-60" width="28" height="30" fill="#1a110b"/></g>`;
    // hero cup on saucer (right of center)
    s += `<g id="heroCup" transform="translate(1000,616)"><ellipse cx="0" cy="-4" rx="110" ry="18" fill="#f3e6cf"/><ellipse cx="0" cy="-8" rx="80" ry="10" fill="#e4d4b2"/>
      <path d="M-74,-120 h148 q-4,96 -40,112 h-68 q-36,-16 -40,-112z" fill="#f7f2e8"/><path d="M72,-102 q44,-6 40,30 q-4,30 -46,22" stroke="#f7f2e8" stroke-width="12" fill="none"/>
      <ellipse cx="0" cy="-120" rx="74" ry="14" fill="#6e3a1a"/><ellipse cx="0" cy="-120" rx="66" ry="11" fill="#9b5a2a"/>
      <path id="art" d="M0,-112 c-26,-14 -24,-26 -10,-26 c6,0 10,6 10,10 c0,-4 4,-10 10,-10 c14,0 16,12 -10,26z" fill="#f3e2c4" opacity="0" transform="translate(0,0) scale(1.6 .55) translate(0,-100)"/>
      <path d="M-60,-70 q60,10 120,0" stroke="#c9a04a" stroke-width="5" fill="none"/></g>`;
    s += `<g id="steamBig" class="steam-b" transform="translate(1000,470)">${[-30, 0, 30].map((dx, i) => `<path d="M${dx},0 q-22,-40 0,-80 q22,-40 0,-90" stroke="#fff" stroke-width="${10 - i * 2}" fill="none" stroke-linecap="round" opacity=".55" style="--d:${i * 0.7}s"/>`).join('')}</g>`;
    // turkish coffee set (kanaka + cups) on a brass tray
    s += `<g transform="translate(1320,616)"><ellipse cx="0" cy="-4" rx="120" ry="14" fill="url(#copper)"/><g transform="translate(-50,-6)"><path d="M-24,0 q-8,-50 6,-64 h36 q14,14 6,64z" fill="url(#copper)"/><rect x="18" y="-56" width="70" height="8" rx="4" fill="#5a3721" transform="rotate(-18 18 -56)"/></g>
      ${[30, 80].map((cx) => `<g transform="translate(${cx},-6)"><path d="M-14,-30 h28 l-3,30 h-22z" fill="#f7f2e8"/><path d="M-14,-24 h28" stroke="#1d4f91" stroke-width="3"/><path d="M14,-24 q8,0 7,7 q-1,5 -8,4" stroke="#f7f2e8" stroke-width="3" fill="none"/></g>`).join('')}</g>`;
    // plant
    s += `<g transform="translate(1520,616)"><path d="M-30,0 l6,-60 h48 l6,60z" fill="#b5452f"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-30 + i * 8}" cy="${-80 - (i % 3) * 22}" rx="16" ry="8" fill="${i % 2 ? '#3d7a3a' : '#2f6a33'}" transform="rotate(${-40 + i * 12} ${-30 + i * 8} ${-80 - (i % 3) * 22})"/>`).join('')}</g>`;
    s += `</g>`;
    svg.innerHTML = s;
  }

  /* ---------- kinematics ---------- */
  const RX0 = 260, RX_TRIP = TILE_X - 30, S = 0.72;
  const P = { runA: 0.05, runB: 0.43, tripA: 0.43, tripB: 0.54, lookA: 0.55, lookB: 0.65, zoomA: 0.64, zoomB: 0.78 };
  const STRIDE = 26;

  function runPose(ph) {
    const s = Math.sin(ph), c = Math.cos(ph);
    const sB = Math.sin(ph + Math.PI), cB = Math.cos(ph + Math.PI);
    return {
      thF: -36 * s, shF: 10 + 80 * Math.pow(Math.max(0, c), 1.3),
      thB: -36 * sB, shB: 10 + 80 * Math.pow(Math.max(0, cB), 1.3),
      uB: 42 * s, fB: -80, uF: -28 + 6 * s, fF: -96,
      lean: 13, bob: -5 * Math.abs(Math.sin(ph)), tilt: 0, dy: 0, head: 0, cupVis: 1,
    };
  }
  const KNEEL = { thF: -84, shF: 86, thB: -4, shB: 92, uB: -168, fB: -70, uF: -40, fF: -60, lean: 6, bob: 0, tilt: 0, dy: 40, head: 12 };
  const STUMBLE = { thF: -10, shF: 50, thB: 60, shB: 80, uF: -150, fF: -30, uB: -130, fB: -20, lean: 42, bob: -14, tilt: 18, dy: 0, head: -10 };
  const IMPACT = { thF: -60, shF: 100, thB: 20, shB: 100, uF: -80, fF: -20, uB: -60, fB: -30, lean: 55, bob: 0, tilt: 8, dy: 34, head: 18 };
  const LOOK = { thF: -84, shF: 86, thB: -4, shB: 92, uB: -20, fB: -30, uF: -112, fF: -40, lean: -4, bob: 0, tilt: 0, dy: 38, head: -18 };
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k] ?? a[k], t); return o; };

  const rot = (x, y, deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
  // hand (cup) position in runner-local coords for a pose
  function handLocal(po) {
    let [x, y] = rot(0, 24, po.uF + po.fF);
    let [x2, y2] = rot(0, 28, po.uF);
    x += x2; y += y2;
    x += 2; y += -55; // shoulder
    [x, y] = rot(x, y, po.lean);
    y += po.bob + po.dy;
    return [x, y];
  }

  let els = {};
  let tripStart = null;

  function init() {
    buildStreet(document.getElementById('street'));
    buildInterior(document.getElementById('interior'));
    els = {
      world: $('world'), far: $('far'), sky: $('sky'), runner: $('runner'), rTilt: $('rTilt'), rBody: $('rBody'),
      thF: $('thF'), shF: $('shF'), thB: $('thB'), shB: $('shB'), uaF: $('uaF'), faF: $('faF'), uaB: $('uaB'), faB: $('faB'),
      torso: $('torso'), torsoB: $('torsoB'), torsoF: $('torsoF'), head: $('head'), cupHand: $('cupHand'), cupInHand: $('cupInHand'),
      cupFly: $('cupFly'), lidFly: $('lidFly'), drops: [...document.querySelectorAll('#drops .drop')], puddle: $('puddle'),
      pigeons: [...document.querySelectorAll('.pigeon')], taxi: $('taxi'), wh1: $('wh1'), wh2: $('wh2'), arm: $('baristaArm'),
      mouth: $('mouth'), sweat: $('sweat'), interior: $('interior'), inCam: $('inCam'), pour: $('pour'), lvl: $('lvl'), art: $('art'),
      steamBig: $('steamBig'), flash: $('flash'), street: $('street'), clockM: $('clockM'), clockH: $('clockH'),
    };
    const ph = (RX_TRIP - RX0) / STRIDE;
    const hp = handLocal(runPose(ph));
    tripStart = { x: RX_TRIP + hp[0] * S, y: FEET - 88 * S + hp[1] * S };
    els.dropSeeds = els.drops.map((_, i) => ({ vx: 120 + ((i * 53) % 90), vy: -160 - ((i * 37) % 120), d: (i % 5) * 0.02 }));
  }

  function applyPose(po, rx) {
    T(els.runner, `translate(${rx},${FEET - 88 * S}) scale(${S})`);
    T(els.rTilt, `rotate(${po.tilt} 0 88)`);
    T(els.rBody, `translate(0,${po.bob + po.dy})`);
    const lt = `rotate(${po.lean})`;
    T(els.torso, lt); T(els.torsoB, lt); T(els.torsoF, lt);
    T(els.thF, `rotate(${po.thF})`); T(els.shF, `translate(0,43) rotate(${po.shF})`);
    T(els.thB, `rotate(${po.thB})`); T(els.shB, `translate(0,43) rotate(${po.shB})`);
    T(els.uaF, `translate(2,-55) rotate(${po.uF})`); T(els.faF, `translate(0,28) rotate(${po.fF})`);
    T(els.uaB, `translate(2,-55) rotate(${po.uB})`); T(els.faB, `translate(0,28) rotate(${po.fB})`);
    T(els.cupHand, `translate(1,24) rotate(${-(po.lean + po.uF + po.fF)})`);
    T(els.head, `translate(2,-62) rotate(${po.head})`);
  }

  function camera(p) {
    // returns {cx, cy, z}
    const rx = runnerX(p);
    const port = innerWidth / innerHeight < 0.9;
    const follow = port ? { cx: rx + 30, cy: 640, z: 0.95 } : { cx: rx + 170, cy: 560, z: 1.22 };
    if (p < 0.06) {
      const t = easeInOut(map(p, 0.004, 0.065));
      return { cx: lerp(port ? 1160 : 720, follow.cx, t), cy: lerp(port ? 60 : -80, follow.cy, t), z: lerp(port ? 0.6 : 0.55, follow.z, t) };
    }
    if (p < P.tripB) return follow;
    const tripEnd = { cx: RX_TRIP + 90 + (port ? 30 : 170), cy: follow.cy, z: follow.z };
    const look = port ? { cx: 2975, cy: 620, z: 1.0 } : { cx: 2960, cy: 575, z: 1.32 };
    if (p < P.zoomA) { const t = easeInOut(map(p, P.tripB, P.lookA + 0.03)); return { cx: lerp(tripEnd.cx, look.cx, t), cy: lerp(tripEnd.cy, look.cy, t), z: lerp(tripEnd.z, look.z, t) }; }
    const t = easeInOut(map(p, P.zoomA, P.zoomB));
    const z = look.z * Math.pow(14 / look.z, t);
    const k = 1 - (look.z / z - look.z / 14) / (1 - look.z / 14); // converge on window as zoom grows
    return { cx: lerp(look.cx, WIN.cx, clamp(k)), cy: lerp(look.cy, WIN.cy - 6, clamp(k)), z };
  }

  function runnerX(p) {
    if (p < P.runA) return RX0 - (1 - p / P.runA) * 0;
    if (p < P.runB) return lerp(RX0, RX_TRIP, map(p, P.runA, P.runB));
    return RX_TRIP + 90 * easeOut(map(p, P.tripA, P.tripB));
  }

  function render(p) {
    if (!els.world) return;
    // camera
    const c = camera(p);
    T(els.world, `translate(800,450) scale(${c.z}) translate(${-c.cx},${-c.cy})`);
    const zf = 1 + (c.z - 1) * 0.22;
    T(els.far, `translate(800,450) scale(${zf}) translate(${-(800 + (c.cx - 800) * 0.25)},${-(450 + (c.cy - 450) * 0.3)})`);
    T(els.sky, `translate(${-(c.cx - 800) * 0.05},${-(c.cy - 450) * 0.1})`);

    // runner
    const rx = runnerX(p);
    let po;
    if (p < P.runB) {
      const moving = p >= P.runA;
      po = moving ? runPose((rx - RX0) / STRIDE) : runPose(0);
      if (!moving) { po.uF = -28; po.fF = -96; }
    } else if (p < P.lookA) {
      const t = map(p, P.tripA, P.tripB);
      const base = runPose((RX_TRIP - RX0) / STRIDE);
      if (t < 0.3) po = mix(base, STUMBLE, smooth(t / 0.3));
      else if (t < 0.62) po = mix(STUMBLE, IMPACT, smooth((t - 0.3) / 0.32));
      else po = mix(IMPACT, KNEEL, smooth((t - 0.62) / 0.38));
    } else {
      po = mix(KNEEL, LOOK, smooth(map(p, P.lookA + 0.02, P.lookB - 0.02)));
    }
    applyPose(po, rx);
    // face: worried after the spill
    const sad = p > P.tripA + 0.03;
    els.mouth.setAttribute('d', sad ? (p > P.lookB - 0.04 ? 'M11,-11 q4,3 8,0' : 'M11,-9 q4,-3 7,0') : 'M11,-10 q4,1.5 7,0');
    els.sweat.setAttribute('opacity', p > 0.2 && p < P.tripA ? 0.9 : 0);

    // cup: in hand → flying → on the ground
    const tt = map(p, P.tripA, P.tripB);
    const inHand = p < P.tripA + 0.004;
    els.cupInHand.style.display = inHand ? '' : 'none';
    const flying = !inHand;
    els.cupFly.style.display = flying ? '' : 'none';
    els.lidFly.style.display = flying ? '' : 'none';
    if (flying) {
      const t = clamp(tt / 0.7); // flight time portion
      const x0 = tripStart.x, y0 = tripStart.y;
      const land = { x: 2975, y: FEET - 4 };
      const cx = lerp(x0, land.x, t);
      const arcH = 190;
      const cy = lerp(y0, land.y, t) - arcH * 4 * t * (1 - t);
      const r = t < 1 ? 520 * t : 520 + 0; // spins, ends lying on its side
      const settle = clamp((tt - 0.7) / 0.3);
      T(els.cupFly, `translate(${cx + settle * 6},${cy - (t >= 1 ? 7 : 0)}) rotate(${t >= 1 ? lerp(520, 450, smooth(settle)) : r})`);
      const lt = clamp(tt / 0.55);
      T(els.lidFly, `translate(${lerp(x0, 2875, lt)},${lerp(y0 - 12, FEET + 6, lt) - 260 * 4 * lt * (1 - lt)}) rotate(${lt * 760})`);
      // drops
      els.drops.forEach((d, i) => {
        const sd = els.dropSeeds[i];
        const td = clamp((tt - 0.06 - sd.d) / 0.5);
        if (td <= 0) { d.setAttribute('opacity', 0); return; }
        const dt = td * 1.15;
        let x = x0 + 30 + sd.vx * dt * 1.4, y = y0 - 10 + sd.vy * dt + 420 * dt * dt;
        if (y > FEET + 2) y = FEET + 2;
        d.setAttribute('cx', x); d.setAttribute('cy', y);
        d.setAttribute('opacity', td >= 1 ? 0 : 1);
      });
      // puddle grows after landing
      const pu = smooth(clamp((tt - 0.62) / 0.38));
      els.puddle.setAttribute('rx', 78 * pu); els.puddle.setAttribute('ry', 9 * pu);
      els.puddle.setAttribute('cx', 2985 - 30 * pu);
    } else {
      els.puddle.setAttribute('rx', 0); els.puddle.setAttribute('ry', 0);
      els.drops.forEach((d) => d.setAttribute('opacity', 0));
    }

    // pigeons scatter when the runner passes
    els.pigeons.forEach((g, i) => {
      const px = 1480 + i * 34, py = FEET + (i % 2) * 6 - 6;
      const f = clamp((rx - 1330 - i * 10) / 380);
      const fx = px + f * (i % 2 ? 260 : -180) + f * f * 120;
      const fy = py - (f * 340 + f * f * 200) * (0.8 + (i % 3) * 0.15);
      const flap = f > 0 ? Math.sin(p * 900 + i) : 0;
      T(g, `translate(${fx},${fy}) scale(${i % 2 ? -1 : 1},1)`);
      const w = g.querySelector('.wing');
      T(w, `translate(0,-2) scale(1,${f > 0 ? flap * 1.6 : 1}) translate(0,2)`);
    });

    // taxi passing on the road (right → left)
    const tp = map(p, 0.12, 0.34);
    const tx = lerp(rx + 1500, rx - 1100, tp);
    T(els.taxi, `translate(${tx},${SW + 50}) scale(-1,1)`);
    const wr = -tx * 1.6;
    T(els.wh1, `translate(-88,30) rotate(${wr})`); T(els.wh2, `translate(96,30) rotate(${wr})`);

    // barista arm with a fresh cup
    const at = smooth(map(p, P.lookA + 0.015, P.lookB - 0.03));
    const ax = lerp(WIN.x + 120, WIN.x - 96, at);
    T(els.arm, `translate(${ax},${WIN.sill - 24})`);
    els.arm.style.opacity = p > P.lookA ? 1 : 0;

    // interior crossfade
    const io = smooth(map(p, 0.718, 0.762));
    els.interior.style.opacity = io;
    if (els.flash) els.flash.style.opacity = 0.92 * Math.exp(-Math.pow((p - 0.742) / 0.013, 2));
    els.street.style.opacity = 1 - smooth(map(p, 0.735, 0.768));
    const ip = map(p, 0.72, 1);
    const iz = lerp(1.5, 1.0, easeOut(map(p, 0.72, 0.86))) * lerp(1, 1.06, map(p, 0.86, 1));
    const ipan = lerp(140, -60, easeInOut(ip));
    T(els.inCam, `translate(800,450) scale(${iz}) translate(${-800 - ipan},${-470 + ip * 20})`);
    // espresso pour fills the cup
    const pourT = map(p, 0.8, 0.92);
    els.pour.setAttribute('height', pourT > 0 && pourT < 1 ? 72 : 0);
    els.lvl.setAttribute('height', 36 * pourT); els.lvl.setAttribute('y', -6 - 36 * pourT);
    const artT = smooth(map(p, 0.88, 0.96));
    els.art.setAttribute('opacity', artT);
    els.clockM.setAttribute('transform', `rotate(${p * 720})`);
    els.clockH.setAttribute('transform', `rotate(${240 + p * 60})`);
  }

  window.Film = { init, render, P };
})();
