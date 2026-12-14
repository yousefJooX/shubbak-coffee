(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REC = new URLSearchParams(location.search).has('rec'); // frame-exact mode for video capture

  /* ---------- content ---------- */
  const MENU = {
    hot: [
      ['قهوة تركي', 'Turkish coffee', 'سادة، مظبوط، أو زيادة — على الرملة', 'Plain, medium or sweet — brewed on hot sand', 45],
      ['قهوة محوّجة', 'Spiced Turkish', 'بالحبهان والمستكة، زي بتاعة زمان', 'With cardamom & mastic, the old-school way', 50],
      ['إسبريسو', 'Espresso', 'دبل شوت من خلطة البيت', 'Double shot of our house blend', 60],
      ['كورتادو', 'Cortado', 'إسبريسو ولبن بالنص', 'Espresso cut with warm milk', 70],
      ['كابتشينو', 'Cappuccino', 'رغوة كتير وقرفة لو تحب', 'Big foam, cinnamon if you like', 80],
      ['فلات وايت', 'Flat white', 'لبن ناعم ورسمة قلب', 'Silky milk, a heart on top', 85],
      ['سبانش لاتيه', 'Spanish latte', 'باللبن المكثف المحلى', 'With sweetened condensed milk', 95],
      ['V60 بن اليوم', 'V60, bean of the day', 'اسأل الباريستا عن بن النهارده', 'Ask the barista what we are pouring', 110],
    ],
    cold: [
      ['آيس لاتيه', 'Iced latte', 'إسبريسو على تلج ولبن', 'Espresso over ice and milk', 90],
      ['آيس سبانش', 'Iced Spanish latte', 'الأكثر طلباً في الصيف', 'Our summer best-seller', 100],
      ['كولد برو', 'Cold brew', 'منقوع ١٨ ساعة', 'Steeped for 18 hours', 95],
      ['فرابيه كراميل', 'Caramel frappé', 'مضروب بالتلج وصوص كراميل', 'Blended with ice and caramel', 105],
      ['تونيك إسبريسو', 'Espresso tonic', 'منعش ومر شوية', 'Bright, bitter, refreshing', 95],
      ['عصير قصب بالقهوة', 'Sugarcane cold brew', 'تجربة من وسط البلد', 'A Downtown experiment', 85],
    ],
    sweet: [
      ['بسبوسة بالقشطة', 'Basbousa with cream', 'من الحلواني اللي جنبنا', 'From the sweet shop next door', 55],
      ['كرواسون زبدة', 'Butter croissant', 'طازة كل الصبح', 'Baked every morning', 65],
      ['براونيز', 'Brownie', 'شوكولاتة غامقة وملح بحري', 'Dark chocolate, sea salt', 70],
      ['أم علي', 'Om Ali', 'سخنة بالمكسرات', 'Warm, with nuts', 80],
      ['ساندوتش جبنة رومي', 'Roumi cheese sandwich', 'عيش فينو وطماطم', 'On fino bread with tomato', 75],
      ['فطار شبّاك', 'Shubbak breakfast', 'فول، بيض، جبنة، ومشروب', 'Fuul, eggs, cheese and a drink', 140],
    ],
  };
  const BEANS = [
    { ar: 'إثيوبيا', en: 'Ethiopia', oAr: 'يرغاتشيفي · غسيل', oEn: 'Yirgacheffe · washed', nAr: ['ياسمين', 'ليمون', 'شاي'], nEn: ['Jasmine', 'Lemon', 'Black tea'], r: 1, p: 320, c: '#c7a06a', l: '#2f5d4a' },
    { ar: 'كولومبيا', en: 'Colombia', oAr: 'هويلا · غسيل', oEn: 'Huila · washed', nAr: ['كراميل', 'شوكولاتة', 'تفاح'], nEn: ['Caramel', 'Chocolate', 'Apple'], r: 3, p: 290, c: '#b98d55', l: '#b5452f' },
    { ar: 'البرازيل', en: 'Brazil', oAr: 'سانتوس · طبيعي', oEn: 'Santos · natural', nAr: ['بندق', 'كاكاو', 'سكر بني'], nEn: ['Hazelnut', 'Cocoa', 'Brown sugar'], r: 4, p: 260, c: '#d2ae78', l: '#1d4f91' },
    { ar: 'اليمن', en: 'Yemen', oAr: 'موكا حراز · طبيعي', oEn: 'Mocha Haraz · natural', nAr: ['عنب', 'توابل', 'شوكولاتة'], nEn: ['Grape', 'Spice', 'Chocolate'], r: 3, p: 480, c: '#b38450', l: '#8a2f39' },
  ];

  const I18N = {
    ar: {
      'nav.story': 'الحكاية', 'nav.menu': 'المنيو', 'nav.beans': 'البن', 'nav.visit': 'تعالى زورنا', 'cta.order': 'اطلب دلوقتي',
      'hero.kicker': 'قهوة مختصة · تحميص أسبوعي · وسط البلد', 'hero.title': 'شبّاك', 'hero.sub': 'حكاية فنجان من شارع قصر النيل. انزل بالراحة…',
      'c1.tag': 'مشهد ١', 'c1.h': '٨ الصبح، شارع قصر النيل.', 'c1.p': 'وسط البلد صاحية بدري: عربية الفول، الحمام، وأصوات الكلاكسات.',
      'c2.tag': 'مشهد ٢', 'c2.h': 'متأخر، والمدير مستني…', 'c2.p': 'بس الحمد لله، القهوة في إيده. ده أهم حاجة.',
      'c3.tag': 'مشهد ٣', 'c3.h': 'كل حاجة ماشية تمام…',
      'c4.tag': 'عاجل', 'c4.h': '…لحد ما قابل بلاطة وسط البلد.', 'c4.p': 'القهوة راحت. اليوم باظ. ولا لأ؟',
      'c5.tag': 'مشهد ٤', 'c5.h': 'متزعلش. فيه شبّاك بيعوّضك.', 'c5.p': 'ادخل من الشباك… القهوة جوّه.',
      'c6.k': 'أهلاً بيك في شبّاك', 'c6.h': 'القهوة هنا لسه طازة.', 'c6.p': 'بن بنحمّصه كل أسبوع، على بعد خطوتين من الميدان. تركي على الرملة، أو إسبريسو من مكنة نحاس عمرها أكبر من عمرك.',
      'c7.h': 'فنجانك مستنيك.', 'c7.b1': 'شوف المنيو', 'c7.b2': 'اطلب على واتساب', hint: 'انزل',
      'story.eye': 'الحكاية', 'story.h': 'كل البيوت القديمة في وسط البلد ليها شبّاك… ده بتاعنا.',
      'story.p1': 'بدأنا من شباك صغير في عمارة قديمة على قصر النيل: كنكة، ومكنة إسبريسو نحاس، وناس معدّية رايحة شغلها. النهارده بقينا محمصة صغيرة وكافيه، بس لسه بنسلّم القهوة من نفس الشباك.',
      'story.p2': 'بنشتري البن الأخضر من مزارع بنعرفها بالاسم، ونحمّصه كل أسبوع على دفعات صغيرة، عشان اللي يوصلك يكون طازة فعلاً.',
      'story.s1': 'الصبح بنفتح الشباك', 'story.s2': 'أصناف بن من ٤ بلاد', 'story.s3': 'خطوة من الميدان',
      'menu.eye': 'المنيو', 'menu.h': 'على اللوحة النهارده', 'menu.t1': 'سخن', 'menu.t2': 'ساقع', 'menu.t3': 'حلو وفطار',
      'menu.note': 'الأسعار بالجنيه المصري · ممكن تطلب أي مشروب ببن منزوع الكافيين',
      'beans.eye': 'المحمصة', 'beans.h': 'بن بنحمّصه كل خميس', 'beans.p': 'خد معاك ٢٥٠ جرام للبيت. بنطحنه على حسب طريقتك: تركي، فرنساوي، إسبريسو، أو V60.',
      'visit.eye': 'تعالى زورنا', 'visit.h': 'الشباك الأخضر على قصر النيل', 'visit.addrL': 'العنوان', 'visit.addr': '١٢ شارع قصر النيل، وسط البلد، القاهرة',
      'visit.hoursL': 'المواعيد', 'visit.hours': 'كل يوم من ٧ الصبح لـ ١٢ بالليل', 'visit.phoneL': 'تليفون', 'visit.wa': 'اطلب على واتساب', 'visit.map': 'افتح الخريطة',
      'foot.tag': 'قهوة من قلب وسط البلد.', 'foot.note': 'موقع تجريبي (Concept) لعرض التصميم — المحل ده مش حقيقي.',
      cur: 'ج.م', roast: 'التحميص', per: '/ ٢٥٠ جم', add: 'أضف', added: 'اتضاف للطلب ☕ (ديمو)', demo: 'ده موقع تجريبي — الزرار ده للعرض بس.',
    },
    en: {
      'nav.story': 'Story', 'nav.menu': 'Menu', 'nav.beans': 'Beans', 'nav.visit': 'Visit', 'cta.order': 'Order now',
      'hero.kicker': 'Specialty coffee · roasted weekly · Downtown Cairo', 'hero.title': 'Shubbak', 'hero.sub': 'The story of one cup on Kasr El Nil Street. Scroll slowly…',
      'c1.tag': 'Scene 1', 'c1.h': '8 AM, Kasr El Nil Street.', 'c1.p': 'Downtown wakes up early: the fuul cart, the pigeons, the honking.',
      'c2.tag': 'Scene 2', 'c2.h': 'Late. The boss is waiting…', 'c2.p': 'But at least the coffee is in his hand. That’s what matters.',
      'c3.tag': 'Scene 3', 'c3.h': 'Everything is going fine…',
      'c4.tag': 'Breaking', 'c4.h': '…until he met a Downtown sidewalk tile.', 'c4.p': 'Coffee gone. Day ruined. Or is it?',
      'c5.tag': 'Scene 4', 'c5.h': 'Don’t worry. There’s a window for that.', 'c5.p': 'Step through the window… the coffee is inside.',
      'c6.k': 'Welcome to Shubbak', 'c6.h': 'The coffee here is still fresh.', 'c6.p': 'Beans we roast every week, two steps from the square. Turkish coffee brewed on sand, or espresso from a copper machine older than you.',
      'c7.h': 'Your cup is waiting.', 'c7.b1': 'See the menu', 'c7.b2': 'Order on WhatsApp', hint: 'SCROLL',
      'story.eye': 'Our story', 'story.h': 'Every old Downtown building has a window. This one is ours.',
      'story.p1': 'We started from a small window in an old building on Kasr El Nil: a kanaka, a copper espresso machine, and people passing by on their way to work. Today we are a small roastery and café — and we still hand out coffee through the same window.',
      'story.p2': 'We buy green coffee from farms we know by name and roast it weekly in small batches, so what reaches you is actually fresh.',
      'story.s1': 'AM — the window opens', 'story.s2': 'single origins, 4 countries', 'story.s3': 'steps from the square',
      'menu.eye': 'Menu', 'menu.h': 'On the board today', 'menu.t1': 'Hot', 'menu.t2': 'Cold', 'menu.t3': 'Sweets & breakfast',
      'menu.note': 'Prices in Egyptian pounds · any drink can be made decaf',
      'beans.eye': 'Roastery', 'beans.h': 'Roasted every Thursday', 'beans.p': 'Take 250 g home. We grind it for your brew: Turkish, French press, espresso or V60.',
      'visit.eye': 'Visit us', 'visit.h': 'The green window on Kasr El Nil', 'visit.addrL': 'Address', 'visit.addr': '12 Kasr El Nil St., Downtown, Cairo',
      'visit.hoursL': 'Hours', 'visit.hours': 'Daily, 7 AM – midnight', 'visit.phoneL': 'Phone', 'visit.wa': 'Order on WhatsApp', 'visit.map': 'Open the map',
      'foot.tag': 'Coffee from the heart of Downtown.', 'foot.note': 'Concept website for design showcase — this shop is not real.',
      cur: 'EGP', roast: 'Roast', per: '/ 250 g', add: 'Add', added: 'Added to your order ☕ (demo)', demo: 'This is a concept site — this button is for show.',
    },
  };

  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  let lang = localStorage.getItem('shubbak-lang') || 'ar';
  const t = (k) => I18N[lang][k] ?? I18N.ar[k] ?? k;
  const num = (n) => (lang === 'ar' ? String(n).replace(/\d/g, (d) => AR_DIGITS[d]) : String(n));

  let tab = 'hot';
  function renderMenu() {
    const ul = document.getElementById('menuList');
    ul.innerHTML = '';
    MENU[tab].forEach((m, i) => {
      const li = document.createElement('li');
      li.style.animationDelay = `${i * 0.05}s`;
      const left = document.createElement('div');
      const n = document.createElement('span'); n.className = 'n'; n.textContent = lang === 'ar' ? m[0] : m[1];
      const d = document.createElement('span'); d.className = 'd'; d.textContent = lang === 'ar' ? m[2] : m[3];
      left.append(n, d);
      const dots = document.createElement('span'); dots.className = 'dots';
      const p = document.createElement('span'); p.className = 'p'; p.textContent = `${num(m[4])} ${t('cur')}`;
      li.append(left, dots, p);
      ul.append(li);
    });
  }

  function bagSVG(b) {
    return `<svg viewBox="0 0 200 170" aria-hidden="true"><ellipse cx="100" cy="160" rx="70" ry="8" fill="#000" opacity=".1"/>
      <path d="M50 160V48q0-14 12-18h76q12 4 12 18v112z" fill="${b.c}"/><path d="M58 40q42-14 84 0" stroke="#7a5a32" stroke-width="3" fill="none"/>
      <path d="M50 70h100" stroke="#000" stroke-opacity=".08" stroke-width="6"/>
      <rect x="66" y="78" width="68" height="62" rx="4" fill="#f7efdd"/><rect x="66" y="78" width="68" height="16" rx="4" fill="${b.l}"/>
      <text x="100" y="122" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="20" fill="#2a1a10">${b.ar}</text>
      <text x="100" y="90" text-anchor="middle" font-family="Fraunces" font-size="9" letter-spacing="2" fill="#f7efdd">SHUBBAK</text></svg>`;
  }
  function renderBeans() {
    const g = document.getElementById('beanGrid');
    g.innerHTML = BEANS.map((b) => `<article class="bean reveal">${bagSVG(b)}
      <h3>${lang === 'ar' ? b.ar : b.en}</h3><p class="origin">${lang === 'ar' ? b.oAr : b.oEn}</p>
      <div class="notes">${(lang === 'ar' ? b.nAr : b.nEn).map((n) => `<span>${n}</span>`).join('')}</div>
      <div class="roast">${t('roast')} ${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= b.r ? 'on' : ''}"></i>`).join('')}</div>
      <div class="bean-foot"><b>${num(b.p)} <small>${t('cur')}</small> <small style="font-size:12px;opacity:.7">${t('per')}</small></b><button type="button" data-add>${t('add')}</button></div></article>`).join('');
    if (window.gsap && !reduced) g.querySelectorAll('.reveal').forEach((el) => revealEl(el));
    else g.querySelectorAll('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
  }

  function applyLang() {
    const html = document.documentElement;
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('.stat b').forEach((b) => { b.textContent = num(b.dataset.count); });
    document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    document.title = lang === 'ar' ? 'شبّاك — قهوة من قلب وسط البلد | Shubbak Coffee' : 'Shubbak — Coffee from the heart of Downtown Cairo';
    renderMenu(); renderBeans();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ---------- film captions ---------- */
  const caps = [...document.querySelectorAll('.cap')].map((el) => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
  const bar = document.getElementById('filmBar');
  const hint = document.querySelector('.scroll-hint');
  function renderCaps(p) {
    const fade = 0.018;
    caps.forEach(({ el, a, b }) => {
      let o = Math.min((p - a) / fade, (b - p) / fade);
      o = Math.max(0, Math.min(1, o));
      const y = p < a + fade ? (1 - o) * 30 : -(1 - o) * 30;
      el.style.opacity = o;
      el.style.transform = `translateY(${y}px)`;
      el.classList.toggle('is-live', o > 0.5);
    });
    bar.style.transform = `scaleX(${p})`;
    hint.style.opacity = Math.max(0, 1 - p / 0.02);
  }

  /* ---------- reveals ---------- */
  function revealEl(el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  }

  /* ---------- boot ---------- */
  function boot() {
    Film.init();
    applyLang();

    document.getElementById('langBtn').addEventListener('click', () => {
      lang = lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('shubbak-lang', lang);
      applyLang();
    });
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('is-on', x === b));
      tab = b.dataset.tab; renderMenu();
    }));
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-add]')) toast(t('added'));
      if (e.target.closest('[data-demo]')) { e.preventDefault(); toast(t('demo')); }
    });

    const header = document.getElementById('top');
    const film = document.getElementById('film');
    const state = { p: 0 };
    const draw = () => { Film.render(state.p); renderCaps(state.p); };

    if (!window.gsap || !window.ScrollTrigger) {
      // graceful fallback: plain scroll math
      const onScroll = () => {
        const r = film.getBoundingClientRect();
        state.p = Math.min(1, Math.max(0, -r.top / (film.offsetHeight - innerHeight)));
        draw();
        header.classList.toggle('is-solid', r.bottom < 80);
      };
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
      document.querySelectorAll('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    if (REC) window.__setRate = (r) => gsap.globalTimeline.timeScale(r);
    if (window.Lenis && !reduced && !REC) {
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: id === '#film' ? 0 : -60, duration: 1.6 }); }
      }));
    }

    gsap.to(state, {
      p: 1, ease: 'none',
      scrollTrigger: { trigger: film, start: 'top top', end: 'bottom bottom', scrub: reduced || REC ? true : 0.7 },
      onUpdate: draw,
    });
    draw();

    ScrollTrigger.create({
      trigger: film, start: 'bottom top+=80', end: 'max',
      onToggle: (self) => header.classList.toggle('is-solid', self.isActive),
    });

    if (reduced) document.documentElement.classList.add('reduced');
    else document.querySelectorAll('.reveal').forEach(revealEl);

    // count-up stats
    document.querySelectorAll('.stat b').forEach((b) => {
      const end = +b.dataset.count, o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true }, onUpdate: () => { b.textContent = num(Math.round(o.v)); } });
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else addEventListener('load', boot);
})();
